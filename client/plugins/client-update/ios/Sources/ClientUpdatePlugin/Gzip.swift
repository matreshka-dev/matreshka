import Compression
import Foundation

enum GzipError: Error {
  case invalidHeader
  case inflateFailed
}

enum Gzip {
  /// Распаковка gzip (npm .tgz) через Compression framework.
  static func gunzip(_ data: Data) throws -> Data {
    guard data.count >= 10,
          data[0] == 0x1f,
          data[1] == 0x8b,
          data[2] == 0x08
    else {
      throw GzipError.invalidHeader
    }

    var offset = 10
    let flags = data[3]
    if flags & 0x04 != 0 {
      guard offset + 2 <= data.count else { throw GzipError.invalidHeader }
      let xlen = Int(data[offset]) | (Int(data[offset + 1]) << 8)
      offset += 2 + xlen
    }
    if flags & 0x08 != 0 {
      while offset < data.count, data[offset] != 0 {
        offset += 1
      }
      offset += 1
    }
    if flags & 0x10 != 0 {
      while offset < data.count, data[offset] != 0 {
        offset += 1
      }
      offset += 1
    }
    if flags & 0x02 != 0 {
      offset += 2
    }
    guard offset + 8 <= data.count else { throw GzipError.invalidHeader }

    // ISIZE — uncompressed size mod 2^32 (little-endian), last 4 bytes of trailer
    let isize =
      Int(data[data.count - 4])
      | (Int(data[data.count - 3]) << 8)
      | (Int(data[data.count - 2]) << 16)
      | (Int(data[data.count - 1]) << 24)

    let deflate = data.subdata(in: offset..<(data.count - 8))
    return try inflateRawDeflate(deflate, estimatedSize: max(isize, deflate.count * 4))
  }

  private static func inflateRawDeflate(_ deflate: Data, estimatedSize: Int) throws -> Data {
    var dstSize = max(estimatedSize, 64 * 1024)
    for _ in 0..<4 {
      var destination = Data(count: dstSize)
      let decoded: Int = try destination.withUnsafeMutableBytes { dstRaw in
        try deflate.withUnsafeBytes { srcRaw in
          guard let dst = dstRaw.bindMemory(to: UInt8.self).baseAddress,
                let src = srcRaw.bindMemory(to: UInt8.self).baseAddress
          else {
            throw GzipError.inflateFailed
          }
          return compression_decode_buffer(
            dst,
            dstSize,
            src,
            deflate.count,
            nil,
            COMPRESSION_ZLIB
          )
        }
      }
      if decoded > 0 {
        destination.removeSubrange(decoded..<destination.count)
        return destination
      }
      dstSize *= 2
    }
    throw GzipError.inflateFailed
  }
}
