import Compression
import Foundation

/// Распаковка gzip (`.tgz` из npm).
///
/// Встроенный Compression framework умеет только «сырой» deflate, поэтому
/// gzip-заголовок (10+ байт в начале) и хвост (8 байт в конце) разбираем сами.
/// В хвосте записан размер распакованных данных — выделяем буфер ровно под него
/// и проверяем, что распаковалось ровно столько: так обрезанный или битый архив
/// не пройдёт незамеченным.
enum Gzip {
  /// Бандл весит около мегабайта; больше — явно что-то не то.
  private static let maxUnpackedSize = 256 * 1024 * 1024

  static func gunzip(_ data: Data) throws -> Data {
    let bytes = [UInt8](data)
    guard bytes.count >= 18, bytes[0] == 0x1f, bytes[1] == 0x8b, bytes[2] == 0x08 else {
      throw corrupt("not a gzip file")
    }

    // Пропускаем необязательные поля заголовка, отмеченные флагами.
    let flags = bytes[3]
    var offset = 10
    if flags & 0x04 != 0 {  // FEXTRA: 2 байта длины + данные
      guard offset + 2 <= bytes.count else { throw corrupt("truncated header") }
      offset += 2 + (Int(bytes[offset]) | Int(bytes[offset + 1]) << 8)
    }
    if flags & 0x08 != 0 { offset = try skipZeroTerminated(bytes, from: offset) }  // FNAME
    if flags & 0x10 != 0 { offset = try skipZeroTerminated(bytes, from: offset) }  // FCOMMENT
    if flags & 0x02 != 0 { offset += 2 }  // FHCRC
    guard offset + 8 <= bytes.count else { throw corrupt("truncated header") }

    // ISIZE — размер распакованных данных (последние 4 байта, little-endian).
    let n = bytes.count
    let expectedSize =
      Int(bytes[n - 4]) | Int(bytes[n - 3]) << 8 | Int(bytes[n - 2]) << 16 | Int(bytes[n - 1]) << 24
    guard expectedSize > 0, expectedSize <= maxUnpackedSize else {
      throw corrupt("unexpected unpacked size \(expectedSize)")
    }

    let deflateRange = offset..<(n - 8)
    // +1 байт: если распакуется больше ожидаемого, мы это увидим.
    var output = [UInt8](repeating: 0, count: expectedSize + 1)
    let decoded = bytes[deflateRange].withUnsafeBufferPointer { src in
      output.withUnsafeMutableBufferPointer { dst in
        compression_decode_buffer(
          dst.baseAddress!, dst.count, src.baseAddress!, src.count, nil, COMPRESSION_ZLIB)
      }
    }
    guard decoded == expectedSize else {
      throw corrupt("unpacked \(decoded) bytes, expected \(expectedSize)")
    }
    return Data(output[0..<decoded])
  }

  private static func skipZeroTerminated(_ bytes: [UInt8], from start: Int) throws -> Int {
    var offset = start
    while offset < bytes.count, bytes[offset] != 0 { offset += 1 }
    guard offset < bytes.count else { throw corrupt("truncated header") }
    return offset + 1
  }

  private static func corrupt(_ message: String) -> ClientUpdateError {
    ClientUpdateError(.corruptArchive, "gzip: \(message)")
  }
}
