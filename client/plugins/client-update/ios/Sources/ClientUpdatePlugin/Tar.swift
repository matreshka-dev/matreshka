import Foundation

/// Распаковка tar-архива, который создаёт `npm pack`.
///
/// Формат простой: архив — это цепочка блоков по 512 байт. Перед каждым файлом
/// идёт блок-заголовок (имя, размер, тип), за ним — содержимое файла, дополненное
/// нулями до кратности 512. Конец архива — блок из одних нулей.
///
/// Чтение строгое: всё непонятное (неизвестный тип записи, неверная контрольная
/// сумма заголовка, обрезанный архив) — ошибка, а не тихий пропуск, чтобы
/// не получить бандл с недостающими файлами.
enum Tar {
  private static let block = 512

  /// Вызывает `handler` для каждой записи. Для папок `data == nil`.
  static func read(_ tar: Data, handler: (_ path: String, _ data: Data?) throws -> Void) throws {
    let bytes = [UInt8](tar)
    var offset = 0
    // Расширенный заголовок pax может задать длинное имя для следующего файла.
    var paxPath: String?

    while true {
      guard offset + block <= bytes.count else {
        throw corrupt("archive ended without end-of-archive marker")
      }
      let header = bytes[offset..<(offset + block)]
      if header.allSatisfy({ $0 == 0 }) {
        return
      }
      try verifyChecksum(bytes, offset)

      let name = readString(bytes, offset, 100)
      let prefix = readString(bytes, offset + 345, 155)
      let size = try readOctal(bytes, offset + 124, 12)
      let type = bytes[offset + 156]
      let path = paxPath ?? (prefix.isEmpty ? name : "\(prefix)/\(name)")
      paxPath = nil

      let dataStart = offset + block
      guard size >= 0, dataStart + size <= bytes.count else {
        throw corrupt("entry \(path) is truncated")
      }
      offset = dataStart + (size + block - 1) / block * block

      switch type {
      case UInt8(ascii: "0"), 0:
        try handler(path, Data(bytes[dataStart..<(dataStart + size)]))
      case UInt8(ascii: "5"):
        try handler(path, nil)
      case UInt8(ascii: "x"):
        paxPath = readPaxPath(bytes[dataStart..<(dataStart + size)])
      case UInt8(ascii: "g"):
        // Глобальные pax-заголовки не влияют на имена файлов.
        break
      default:
        throw corrupt("unsupported entry type '\(Character(UnicodeScalar(type)))' for \(path)")
      }
    }
  }

  /// Превращает путь из архива в URL внутри `root`. Путь не должен
  /// выводить за пределы `root` (защита от `../` в чужом архиве).
  static func safeTarget(root: URL, relative: String) throws -> URL {
    guard !relative.isEmpty, !relative.hasPrefix("/"), !relative.contains("\0") else {
      throw ClientUpdateError(.unsafePath, "unsafe path in archive: \(relative)")
    }
    let rootPath = root.standardizedFileURL.path + "/"
    let target = root.appendingPathComponent(relative).standardizedFileURL
    guard target.path.hasPrefix(rootPath) else {
      throw ClientUpdateError(.unsafePath, "path escapes snapshot: \(relative)")
    }
    return target
  }

  /// Контрольная сумма заголовка: сумма всех байт, где поле самой суммы считается пробелами.
  private static func verifyChecksum(_ bytes: [UInt8], _ offset: Int) throws {
    let expected = try readOctal(bytes, offset + 148, 8)
    var actual = 0
    for i in 0..<block {
      actual += (148..<156).contains(i) ? Int(UInt8(ascii: " ")) : Int(bytes[offset + i])
    }
    guard expected == actual else { throw corrupt("header checksum mismatch") }
  }

  private static func readString(_ bytes: [UInt8], _ start: Int, _ length: Int) -> String {
    var end = start
    while end < start + length, bytes[end] != 0 { end += 1 }
    return String(decoding: bytes[start..<end], as: UTF8.self)
  }

  private static func readOctal(_ bytes: [UInt8], _ start: Int, _ length: Int) throws -> Int {
    guard bytes[start] & 0x80 == 0 else {
      throw corrupt("binary-encoded numbers are not supported")
    }
    let text = readString(bytes, start, length).trimmingCharacters(in: .whitespaces)
    if text.isEmpty { return 0 }
    guard let value = Int(text, radix: 8) else {
      throw corrupt("invalid octal number '\(text)'")
    }
    return value
  }

  /// Ищет запись `path=...` в pax-заголовке. Формат записи: `<длина> <ключ>=<значение>\n`.
  private static func readPaxPath(_ data: ArraySlice<UInt8>) -> String? {
    let text = String(decoding: data, as: UTF8.self)
    for line in text.split(separator: "\n") {
      guard let space = line.firstIndex(of: " ") else { continue }
      let record = line[line.index(after: space)...]
      if record.hasPrefix("path=") {
        return String(record.dropFirst("path=".count))
      }
    }
    return nil
  }

  private static func corrupt(_ message: String) -> ClientUpdateError {
    ClientUpdateError(.corruptArchive, "tar: \(message)")
  }
}
