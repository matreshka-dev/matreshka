/** Тип события, которое нативный код присылает в JS во время обновления. */
export var ClientUpdateEventType;
(function (ClientUpdateEventType) {
    /** В npm нашлась новая версия клиента, начинаем скачивать. */
    ClientUpdateEventType["VersionDetected"] = "VERSION_DETECTED";
    /** Новая версия скачана, проверена и распакована — её можно применять. */
    ClientUpdateEventType["VersionReady"] = "VERSION_READY";
    /** В npm под нужной версией протокола лежит тот же клиент, что уже запущен. */
    ClientUpdateEventType["NoUpdate"] = "NO_UPDATE";
    /** Попытка обновления не удалась (подробности в `errorCode`). */
    ClientUpdateEventType["VersionInstallationFailed"] = "VERSION_INSTALLATION_FAILED";
})(ClientUpdateEventType || (ClientUpdateEventType = {}));
/** Причина ошибки обновления. Одинаковые строки в TS, Swift и Java. */
export var ClientUpdateErrorCode;
(function (ClientUpdateErrorCode) {
    /** Нет сети, таймаут, DNS. */
    ClientUpdateErrorCode["Network"] = "NETWORK";
    /** Реестр npm ответил ошибкой 5xx или неожиданным статусом. */
    ClientUpdateErrorCode["RegistryHttp"] = "REGISTRY_HTTP";
    /** В npm нет dist-tag для этой версии протокола (404). */
    ClientUpdateErrorCode["TagNotFound"] = "TAG_NOT_FOUND";
    /** В ответе npm нет `version`, `dist.tarball` или `dist.integrity`. */
    ClientUpdateErrorCode["InvalidMetadata"] = "INVALID_METADATA";
    /** Ошибка HTTP при скачивании архива. */
    ClientUpdateErrorCode["DownloadHttp"] = "DOWNLOAD_HTTP";
    /** Хэш скачанного архива не совпал с `dist.integrity`. */
    ClientUpdateErrorCode["IntegrityMismatch"] = "INTEGRITY_MISMATCH";
    /** Архив повреждён: битый gzip/tar, неизвестный тип записи, не сошёлся размер. */
    ClientUpdateErrorCode["CorruptArchive"] = "CORRUPT_ARCHIVE";
    /** Путь внутри архива ведёт за пределы папки снимка. */
    ClientUpdateErrorCode["UnsafePath"] = "UNSAFE_PATH";
    /** Не удалось записать, переименовать или удалить файлы (например, нет места). */
    ClientUpdateErrorCode["Storage"] = "STORAGE";
    /** Не найден текущий `assets/config.json`, который нужно перенести в новый бандл. */
    ClientUpdateErrorCode["ConfigMissing"] = "CONFIG_MISSING";
    /** Не удалось переключить WebView на новый бандл. */
    ClientUpdateErrorCode["ApplyFailed"] = "APPLY_FAILED";
    /** Нет скачанного бандла, который можно применить. */
    ClientUpdateErrorCode["NothingToApply"] = "NOTHING_TO_APPLY";
    /** Неверные аргументы вызова. */
    ClientUpdateErrorCode["InvalidArgument"] = "INVALID_ARGUMENT";
    /** Любая другая ошибка. */
    ClientUpdateErrorCode["Unknown"] = "UNKNOWN";
})(ClientUpdateErrorCode || (ClientUpdateErrorCode = {}));
/** Итог скачивания. */
export var DownloadStatus;
(function (DownloadStatus) {
    /** Новая версия готова к применению. */
    DownloadStatus["Ready"] = "READY";
    /** Обновлять нечего. */
    DownloadStatus["NoUpdate"] = "NO_UPDATE";
})(DownloadStatus || (DownloadStatus = {}));
