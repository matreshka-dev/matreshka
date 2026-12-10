import type { AppBackMessage } from "./app/app-back-message";
import type { AppNavigateMessage } from "./app/app-navigate-message";
import type { AppPageMessage } from "./app/app-page-message";
import type { AppReconnectInfoMessage } from "./app/app-reconnect-info-message";
import type { AppReloadMessage } from "./app/app-reload-message";
import type { AppStorageValueMessage } from "./app/app-storage-value-message";
import type { HandshakeMessage } from "./app/handshake-message";
import type { BoardSetCenterMessage } from "./components/board/board-set-center-message";
import type { BoardSetZoomMessage } from "./components/board/board-set-zoom-message";
import type { BoardZoomInMessage } from "./components/board/board-zoom-in-message";
import type { BoardZoomOutMessage } from "./components/board/board-zoom-out-message";
import type { CameraSwitchMessage } from "./components/camera/camera-switch-message";
import type { ComponentScrollToMessage } from "./components/component-scroll-to-message";
import type { DialogCloseMessage } from "./components/dialog/dialog-close-message";
import type { DialogShowMessage } from "./components/dialog/dialog-show-message";
import type { ForEachSyncComponentsMessage } from "./components/for-each/for-each-sync-components-message";
import type { MapSetCenterMessage } from "./components/map/map-set-center-message";
import type { MapSetZoomMessage } from "./components/map/map-set-zoom-message";
import type { MapZoomInMessage } from "./components/map/map-zoom-in-message";
import type { MapZoomOutMessage } from "./components/map/map-zoom-out-message";
import type { NestedItemsSyncMessage } from "./components/nested-items/nested-items-sync-message";
import type { PopoverCloseMessage } from "./components/popover/popover-close-message";
import type { PopoverShowMessage } from "./components/popover/popover-show-message";
import type { TextEditorFormatBlockMessage } from "./components/text-editor/text-editor-format-block-message";
import type { TextEditorInsertHtmlMessage } from "./components/text-editor/text-editor-insert-html-message";
import type { TextEditorInsertOrderedListMessage } from "./components/text-editor/text-editor-insert-ordered-list-message";
import type { TextEditorInsertUnorderedListMessage } from "./components/text-editor/text-editor-insert-unordered-list-message";
import type { TextEditorJustifyCenterMessage } from "./components/text-editor/text-editor-justify-center-message";
import type { TextEditorJustifyFullMessage } from "./components/text-editor/text-editor-justify-full-message";
import type { TextEditorJustifyLeftMessage } from "./components/text-editor/text-editor-justify-left-message";
import type { TextEditorJustifyRightMessage } from "./components/text-editor/text-editor-justify-right-message";
import type { TextEditorRedoMessage } from "./components/text-editor/text-editor-redo-message";
import type { TextEditorSuperscriptMessage } from "./components/text-editor/text-editor-superscript-message";
import type { TextEditorToggleBoldMessage } from "./components/text-editor/text-editor-toggle-bold-message";
import type { TextEditorToggleItalicMessage } from "./components/text-editor/text-editor-toggle-italic-message";
import type { TextEditorToggleUnderlineMessage } from "./components/text-editor/text-editor-toggle-underline-message";
import type { TextEditorUndoMessage } from "./components/text-editor/text-editor-undo-message";
import type { ContextDestroyMessage } from "./context/context-destroy-message";
import type { ContextInitMessage } from "./context/context-init-message";
import type { ContextValuesMessage } from "./context/context-values-message";
import type { BffToClientMessageReceivedMessage } from "./message-received-message";
import type { BrowserAddEventToCalendarMessage } from "./platforms/browser/browser-add-event-to-calendar-message";
import type { BrowserDownloadCsvContentMessage } from "./platforms/browser/browser-download-csv-content-message";
import type { BrowserDownloadFileMessage } from "./platforms/browser/browser-download-file-message";
import type { BrowserGetGeolocationMessage } from "./platforms/browser/browser-get-geolocation-message";
import type { BrowserOpenFileMessage } from "./platforms/browser/browser-open-file-message";
import type { BrowserRequestPushNotificationsMessage } from "./platforms/browser/browser-request-push-notifications-message";
import type { BrowserShareMessage } from "./platforms/browser/browser-share-message";
import type { DisablePrivacyModeMessage } from "./platforms/disable-privacy-mode-message";
import type { EnablePrivacyModeMessage } from "./platforms/enable-privacy-mode-message";
import type { LocalFileDestroyMessage } from "./platforms/local-file-destroy-message";
import type { LocalFileUploadAbortMessage } from "./platforms/local-file-upload-abort-message";
import type { LocalFileUploadMessage } from "./platforms/local-file-upload-message";
import type { MaxMiniAppRequestContactMessage } from "./platforms/max-mini-app/max-mini-app-request-contact-message";
import type { MediaCreateMessage } from "./platforms/media-create-message";
import type { MediaDestroyMessage } from "./platforms/media-destroy-message";
import type { MediaExitPictureInPictureMessage } from "./platforms/media-exit-picture-in-picture-message";
import type { MediaLoadMessage } from "./platforms/media-load-message";
import type { MediaPauseMessage } from "./platforms/media-pause-message";
import type { MediaPlayMessage } from "./platforms/media-play-message";
import type { MediaRequestPictureInPictureMessage } from "./platforms/media-request-picture-in-picture-message";
import type { MediaSeekMessage } from "./platforms/media-seek-message";
import type { MediaSetLoopMessage } from "./platforms/media-set-loop-message";
import type { MediaSetMutedMessage } from "./platforms/media-set-muted-message";
import type { MediaSetPlaybackRateMessage } from "./platforms/media-set-playback-rate-message";
import type { MediaSetPreloadMessage } from "./platforms/media-set-preload-message";
import type { MediaSetSrcMessage } from "./platforms/media-set-src-message";
import type { MediaSetVolumeMessage } from "./platforms/media-set-volume-message";
import type { MobileAddEventToCalendarMessage } from "./platforms/mobile/mobile-add-event-to-calendar-message";
import type { MobileConnectToBleDeviceMessage } from "./platforms/mobile/mobile-connect-to-ble-device-message";
import type { MobileDisconnectMessage } from "./platforms/mobile/mobile-disconnect-message";
import type { MobileDiscoverBleServicesMessage } from "./platforms/mobile/mobile-discover-ble-services-message";
import type { MobileDownloadCsvContentMessage } from "./platforms/mobile/mobile-download-csv-content-message";
import type { MobileDownloadFileMessage } from "./platforms/mobile/mobile-download-file-message";
import type { MobileGetBleServicesMessage } from "./platforms/mobile/mobile-get-ble-services-message";
import type { MobileGetGeolocationMessage } from "./platforms/mobile/mobile-get-geolocation-message";
import type { MobileReadBleCharacteristicMessage } from "./platforms/mobile/mobile-read-ble-characteristic-message";
import type { MobileRequestBleScanMessage } from "./platforms/mobile/mobile-request-ble-scan-message";
import type { MobileRequestPushNotificationsMessage } from "./platforms/mobile/mobile-request-push-notifications-message";
import type { MobileShareMessage } from "./platforms/mobile/mobile-share-message";
import type { MobileStopMessage } from "./platforms/mobile/mobile-stop-message";
import type { PlatformEnumerateDevicesMessage } from "./platforms/platform-enumerate-devices-message";
import type { PlatformGetDisplayMediaMessage } from "./platforms/platform-get-display-media-message";
import type { PlatformGetUserMediaMessage } from "./platforms/platform-get-user-media-message";
import type { PlatformMediaStreamStopMessage } from "./platforms/platform-media-stream-stop-message";
import type { PlatformSetColorSchemeMessage } from "./platforms/platform-set-color-scheme-message";
import type { PlatformSetOverlaysMessage } from "./platforms/platform-set-overlays-message";
import type { PlatformSetToolsMessage } from "./platforms/platform-set-tools-message";
import type { PlatformShowNativePickerMessage } from "./platforms/platform-show-native-picker-message";
import type { PlatformWebAuthnCreateCredentialMessage } from "./platforms/platform-webauthn-create-credential-message";
import type { PlatformWebAuthnGetCredentialMessage } from "./platforms/platform-webauthn-get-credential-message";
import type { RecordingCreateMessage } from "./platforms/recording-create-message";
import type { RecordingDestroyMessage } from "./platforms/recording-destroy-message";
import type { RecordingPauseMessage } from "./platforms/recording-pause-message";
import type { RecordingResumeMessage } from "./platforms/recording-resume-message";
import type { RecordingStartMessage } from "./platforms/recording-start-message";
import type { RecordingStopMessage } from "./platforms/recording-stop-message";
import type { TelegramMiniAppDownloadFileMessage } from "./platforms/telegram-mini-app/telegram-mini-app-download-file-message";
import type { TelegramMiniAppGetGeolocationMessage } from "./platforms/telegram-mini-app/telegram-mini-app-get-geolocation-message";
import type { TelegramMiniAppRequestContactMessage } from "./platforms/telegram-mini-app/telegram-mini-app-request-contact-message";
import type { TelegramMiniAppShareMessage } from "./platforms/telegram-mini-app/telegram-mini-app-share-message";
import type { WebMcpToolErrorMessage } from "./webmcp/web-mcp-tool-error-message";
import type { WebMcpToolResultMessage } from "./webmcp/web-mcp-tool-result-message";

/** Любое сообщение направления BFF → клиент. */
export type BffToClientMessage =
  | AppBackMessage
  | AppNavigateMessage
  | AppPageMessage
  | AppReconnectInfoMessage
  | AppReloadMessage
  | AppStorageValueMessage
  | HandshakeMessage
  | BoardSetCenterMessage
  | BoardSetZoomMessage
  | BoardZoomInMessage
  | BoardZoomOutMessage
  | CameraSwitchMessage
  | ComponentScrollToMessage
  | DialogCloseMessage
  | DialogShowMessage
  | ForEachSyncComponentsMessage
  | MapSetCenterMessage
  | MapSetZoomMessage
  | MapZoomInMessage
  | MapZoomOutMessage
  | NestedItemsSyncMessage
  | PopoverCloseMessage
  | PopoverShowMessage
  | TextEditorFormatBlockMessage
  | TextEditorInsertHtmlMessage
  | TextEditorInsertOrderedListMessage
  | TextEditorInsertUnorderedListMessage
  | TextEditorJustifyCenterMessage
  | TextEditorJustifyFullMessage
  | TextEditorJustifyLeftMessage
  | TextEditorJustifyRightMessage
  | TextEditorRedoMessage
  | TextEditorSuperscriptMessage
  | TextEditorToggleBoldMessage
  | TextEditorToggleItalicMessage
  | TextEditorToggleUnderlineMessage
  | TextEditorUndoMessage
  | ContextDestroyMessage
  | ContextInitMessage
  | ContextValuesMessage
  | BffToClientMessageReceivedMessage
  | BrowserAddEventToCalendarMessage
  | BrowserDownloadCsvContentMessage
  | BrowserDownloadFileMessage
  | BrowserGetGeolocationMessage
  | BrowserOpenFileMessage
  | BrowserRequestPushNotificationsMessage
  | BrowserShareMessage
  | DisablePrivacyModeMessage
  | EnablePrivacyModeMessage
  | LocalFileDestroyMessage
  | LocalFileUploadAbortMessage
  | LocalFileUploadMessage
  | MaxMiniAppRequestContactMessage
  | MediaCreateMessage
  | MediaDestroyMessage
  | MediaExitPictureInPictureMessage
  | MediaLoadMessage
  | MediaPauseMessage
  | MediaPlayMessage
  | MediaRequestPictureInPictureMessage
  | MediaSeekMessage
  | MediaSetLoopMessage
  | MediaSetMutedMessage
  | MediaSetPlaybackRateMessage
  | MediaSetPreloadMessage
  | MediaSetSrcMessage
  | MediaSetVolumeMessage
  | MobileAddEventToCalendarMessage
  | MobileConnectToBleDeviceMessage
  | MobileDisconnectMessage
  | MobileDiscoverBleServicesMessage
  | MobileDownloadCsvContentMessage
  | MobileDownloadFileMessage
  | MobileGetBleServicesMessage
  | MobileGetGeolocationMessage
  | MobileReadBleCharacteristicMessage
  | MobileRequestBleScanMessage
  | MobileRequestPushNotificationsMessage
  | MobileShareMessage
  | MobileStopMessage
  | PlatformEnumerateDevicesMessage
  | PlatformGetDisplayMediaMessage
  | PlatformGetUserMediaMessage
  | PlatformMediaStreamStopMessage
  | PlatformSetColorSchemeMessage
  | PlatformSetOverlaysMessage
  | PlatformSetToolsMessage
  | PlatformShowNativePickerMessage
  | PlatformWebAuthnCreateCredentialMessage
  | PlatformWebAuthnGetCredentialMessage
  | RecordingCreateMessage
  | RecordingDestroyMessage
  | RecordingPauseMessage
  | RecordingResumeMessage
  | RecordingStartMessage
  | RecordingStopMessage
  | TelegramMiniAppDownloadFileMessage
  | TelegramMiniAppGetGeolocationMessage
  | TelegramMiniAppRequestContactMessage
  | TelegramMiniAppShareMessage
  | WebMcpToolErrorMessage
  | WebMcpToolResultMessage;

export type AnyBffToClientMessage = BffToClientMessage;
