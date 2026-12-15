import Foundation

struct TarEntry {
  let path: String
  let data: Data
  let isDirectory: Bool
}

enum Tar {
  /// Минимальный ustar reader (npm pack tarball).
  static func untar(_ tar: Data) -> [TarEntry] {
    var entries: [TarEntry] = []
    var offset = 0

    while offset + 512 <= tar.count {
      let header = tar.subdata(in: offset..<(offset + 512))
      offset += 512

      if header.allSatisfy({ $0 == 0 }) {
        break
      }

      let name = readString(header, start: 0, length: 100)
      let prefix = readString(header, start: 345, length: 155)
      let size = readOctal(header, start: 124, length: 12)
      let typeFlag = header[156]
      let fullName = prefix.isEmpty ? name : "\(prefix)/\(name)"

      let dataEnd = offset + size
      let fileData =
        dataEnd <= tar.count
          ? tar.subdata(in: offset..<dataEnd) : Data()
      offset += ((size + 511) / 512) * 512

      if typeFlag == 53 {  // '5' directory
        entries.append(TarEntry(path: fullName, data: Data(), isDirectory: true))
      } else if typeFlag == 0 || typeFlag == 48 {  // NUL or '0'
        entries.append(TarEntry(path: fullName, data: fileData, isDirectory: false))
      }
    }

    return entries
  }

  private static func readString(_ data: Data, start: Int, length: Int) -> String {
    let end = min(start + length, data.count)
    var sliceEnd = start
    while sliceEnd < end, data[sliceEnd] != 0 {
      sliceEnd += 1
    }
    return String(data: data.subdata(in: start..<sliceEnd), encoding: .utf8) ?? ""
  }

  private static func readOctal(_ data: Data, start: Int, length: Int) -> Int {
    let text = readString(data, start: start, length: length)
      .trimmingCharacters(in: .whitespaces)
    guard !text.isEmpty else { return 0 }
    return Int(text, radix: 8) ?? 0
  }
}
