import Foundation

/// Причина ошибки обновления. Строки совпадают с `ClientUpdateErrorCode` в TS и Java.
enum ClientUpdateErrorCode: String {
  case network = "NETWORK"
  case registryHttp = "REGISTRY_HTTP"
  case tagNotFound = "TAG_NOT_FOUND"
  case invalidMetadata = "INVALID_METADATA"
  case downloadHttp = "DOWNLOAD_HTTP"
  case integrityMismatch = "INTEGRITY_MISMATCH"
  case corruptArchive = "CORRUPT_ARCHIVE"
  case unsafePath = "UNSAFE_PATH"
  case storage = "STORAGE"
  case configMissing = "CONFIG_MISSING"
  case applyFailed = "APPLY_FAILED"
  case nothingToApply = "NOTHING_TO_APPLY"
  case invalidArgument = "INVALID_ARGUMENT"
  case unknown = "UNKNOWN"
}

/// Ошибка обновления с кодом, который уходит в JS.
struct ClientUpdateError: Error, LocalizedError {
  let code: ClientUpdateErrorCode
  let message: String

  init(_ code: ClientUpdateErrorCode, _ message: String) {
    self.code = code
    self.message = message
  }

  var errorDescription: String? { message }
}
