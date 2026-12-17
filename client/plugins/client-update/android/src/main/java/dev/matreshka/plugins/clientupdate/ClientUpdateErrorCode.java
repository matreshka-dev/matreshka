package dev.matreshka.plugins.clientupdate;

/** Причина ошибки обновления. Строки совпадают с `ClientUpdateErrorCode` в TS и Swift. */
enum ClientUpdateErrorCode {
    NETWORK("NETWORK"),
    REGISTRY_HTTP("REGISTRY_HTTP"),
    TAG_NOT_FOUND("TAG_NOT_FOUND"),
    INVALID_METADATA("INVALID_METADATA"),
    DOWNLOAD_HTTP("DOWNLOAD_HTTP"),
    INTEGRITY_MISMATCH("INTEGRITY_MISMATCH"),
    CORRUPT_ARCHIVE("CORRUPT_ARCHIVE"),
    UNSAFE_PATH("UNSAFE_PATH"),
    STORAGE("STORAGE"),
    CONFIG_MISSING("CONFIG_MISSING"),
    APPLY_FAILED("APPLY_FAILED"),
    NOTHING_TO_APPLY("NOTHING_TO_APPLY"),
    INVALID_ARGUMENT("INVALID_ARGUMENT"),
    UNKNOWN("UNKNOWN");

    final String code;

    ClientUpdateErrorCode(String code) {
        this.code = code;
    }
}
