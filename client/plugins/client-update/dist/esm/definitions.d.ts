import type { PluginListenerHandle } from '@capacitor/core';
/** Тип события, которое нативный код присылает в JS во время обновления. */
export declare enum ClientUpdateEventType {
    /** В npm нашлась новая версия клиента, начинаем скачивать. */
    VersionDetected = "VERSION_DETECTED",
    /** Новая версия скачана, проверена и распакована — её можно применять. */
    VersionReady = "VERSION_READY",
    /** В npm под нужной версией протокола лежит тот же клиент, что уже запущен. */
    NoUpdate = "NO_UPDATE",
    /** Попытка обновления не удалась (подробности в `errorCode`). */
    VersionInstallationFailed = "VERSION_INSTALLATION_FAILED"
}
/** Причина ошибки обновления. Одинаковые строки в TS, Swift и Java. */
export declare enum ClientUpdateErrorCode {
    /** Нет сети, таймаут, DNS. */
    Network = "NETWORK",
    /** Реестр npm ответил ошибкой 5xx или неожиданным статусом. */
    RegistryHttp = "REGISTRY_HTTP",
    /** В npm нет dist-tag для этой версии протокола (404). */
    TagNotFound = "TAG_NOT_FOUND",
    /** В ответе npm нет `version`, `dist.tarball` или `dist.integrity`. */
    InvalidMetadata = "INVALID_METADATA",
    /** Ошибка HTTP при скачивании архива. */
    DownloadHttp = "DOWNLOAD_HTTP",
    /** Хэш скачанного архива не совпал с `dist.integrity`. */
    IntegrityMismatch = "INTEGRITY_MISMATCH",
    /** Архив повреждён: битый gzip/tar, неизвестный тип записи, не сошёлся размер. */
    CorruptArchive = "CORRUPT_ARCHIVE",
    /** Путь внутри архива ведёт за пределы папки снимка. */
    UnsafePath = "UNSAFE_PATH",
    /** Не удалось записать, переименовать или удалить файлы (например, нет места). */
    Storage = "STORAGE",
    /** Не найден текущий `assets/config.json`, который нужно перенести в новый бандл. */
    ConfigMissing = "CONFIG_MISSING",
    /** Не удалось переключить WebView на новый бандл. */
    ApplyFailed = "APPLY_FAILED",
    /** Нет скачанного бандла, который можно применить. */
    NothingToApply = "NOTHING_TO_APPLY",
    /** Неверные аргументы вызова. */
    InvalidArgument = "INVALID_ARGUMENT",
    /** Любая другая ошибка. */
    Unknown = "UNKNOWN"
}
/** Событие `updateEvent`. */
export interface ClientUpdateEvent {
    type: ClientUpdateEventType;
    /** Версия пакета `@matreshka/client-*`, о которой идёт речь. */
    version?: string;
    errorCode?: ClientUpdateErrorCode;
    errorMessage?: string;
    /** `true` — в этом запуске попыток больше не будет; `false` — натив сам повторит. */
    fatal?: boolean;
    /** Номер попытки, начиная с 1. */
    attempt?: number;
}
export interface DownloadOptions {
    /** Версия протокола BFF: по ней выбирается dist-tag `client-bff-protocol-<версия>`. */
    protocolVersion: string;
    /** Версия запущенного сейчас клиента: если в npm та же — качать нечего. */
    currentClientVersion: string;
    /**
     * `true` — без обновления приложение не работает: повторять до успеха,
     * сразу пробуя снова при смене сети. `false` — одна попытка.
     */
    critical: boolean;
}
/** Итог скачивания. */
export declare enum DownloadStatus {
    /** Новая версия готова к применению. */
    Ready = "READY",
    /** Обновлять нечего. */
    NoUpdate = "NO_UPDATE"
}
export interface DownloadResult {
    status: DownloadStatus;
    /** Версия, которая готова к применению (или текущая при `NoUpdate`). */
    version: string;
}
export interface ClientUpdatePlugin {
    /**
     * Находит в npm клиент под версию протокола, скачивает, проверяет и распаковывает его.
     * Сам бандл не включает — для этого `applyNow` или `applyOnNextLaunch`.
     * Повторный вызов во время скачивания присоединяется к уже идущему.
     * Ошибка promise содержит `code` из `ClientUpdateErrorCode`.
     */
    download(options: DownloadOptions): Promise<DownloadResult>;
    /**
     * Сразу переключает WebView на скачанный бандл и перезагружает страницу.
     * Бандл временный: если до `markReady` приложение закроется, следующий
     * запуск будет со старым бандлом.
     */
    applyNow(): Promise<void>;
    /**
     * Запоминает скачанный бандл, чтобы включить его (тоже временно)
     * при следующем холодном старте приложения.
     */
    applyOnNextLaunch(): Promise<void>;
    /**
     * Сообщает, что запущенный бандл рабочий (получил settings от BFF).
     * Натив делает его основным и удаляет остальные скачанные версии.
     */
    markReady(): Promise<void>;
    addListener(eventName: 'updateEvent', listener: (event: ClientUpdateEvent) => void): Promise<PluginListenerHandle>;
}
