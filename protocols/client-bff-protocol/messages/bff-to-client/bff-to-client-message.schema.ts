import { z } from "zod";
import { appBackMessageSchema } from "./app/app-back-message.schema";
import { appNavigateMessageSchema } from "./app/app-navigate-message.schema";
import { appPageMessageSchema } from "./app/app-page-message.schema";
import { appReconnectInfoMessageSchema } from "./app/app-reconnect-info-message.schema";
import { appReloadMessageSchema } from "./app/app-reload-message.schema";
import { appStorageValueMessageSchema } from "./app/app-storage-value-message.schema";
import { handshakeMessageSchema } from "./app/handshake-message.schema";
import type { BffToClientMessage } from "./bff-to-client-message";
import { boardSetCenterMessageSchema } from "./components/board/board-set-center-message.schema";
import { boardSetZoomMessageSchema } from "./components/board/board-set-zoom-message.schema";
import { boardZoomInMessageSchema } from "./components/board/board-zoom-in-message.schema";
import { boardZoomOutMessageSchema } from "./components/board/board-zoom-out-message.schema";
import { cameraSwitchMessageSchema } from "./components/camera/camera-switch-message.schema";
import { componentScrollToMessageSchema } from "./components/component-scroll-to-message.schema";
import { dialogCloseMessageSchema } from "./components/dialog/dialog-close-message.schema";
import { dialogShowMessageSchema } from "./components/dialog/dialog-show-message.schema";
import { forEachSyncComponentsMessageSchema } from "./components/for-each/for-each-sync-components-message.schema";
import { mapSetCenterMessageSchema } from "./components/map/map-set-center-message.schema";
import { mapSetZoomMessageSchema } from "./components/map/map-set-zoom-message.schema";
import { mapZoomInMessageSchema } from "./components/map/map-zoom-in-message.schema";
import { mapZoomOutMessageSchema } from "./components/map/map-zoom-out-message.schema";
import { nestedItemsSyncMessageSchema } from "./components/nested-items/nested-items-sync-message.schema";
import { popoverCloseMessageSchema } from "./components/popover/popover-close-message.schema";
import { popoverShowMessageSchema } from "./components/popover/popover-show-message.schema";
import { textEditorFormatBlockMessageSchema } from "./components/text-editor/text-editor-format-block-message.schema";
import { textEditorInsertHtmlMessageSchema } from "./components/text-editor/text-editor-insert-html-message.schema";
import { textEditorInsertOrderedListMessageSchema } from "./components/text-editor/text-editor-insert-ordered-list-message.schema";
import { textEditorInsertUnorderedListMessageSchema } from "./components/text-editor/text-editor-insert-unordered-list-message.schema";
import { textEditorJustifyCenterMessageSchema } from "./components/text-editor/text-editor-justify-center-message.schema";
import { textEditorJustifyFullMessageSchema } from "./components/text-editor/text-editor-justify-full-message.schema";
import { textEditorJustifyLeftMessageSchema } from "./components/text-editor/text-editor-justify-left-message.schema";
import { textEditorJustifyRightMessageSchema } from "./components/text-editor/text-editor-justify-right-message.schema";
import { textEditorRedoMessageSchema } from "./components/text-editor/text-editor-redo-message.schema";
import { textEditorSuperscriptMessageSchema } from "./components/text-editor/text-editor-superscript-message.schema";
import { textEditorToggleBoldMessageSchema } from "./components/text-editor/text-editor-toggle-bold-message.schema";
import { textEditorToggleItalicMessageSchema } from "./components/text-editor/text-editor-toggle-italic-message.schema";
import { textEditorToggleUnderlineMessageSchema } from "./components/text-editor/text-editor-toggle-underline-message.schema";
import { textEditorUndoMessageSchema } from "./components/text-editor/text-editor-undo-message.schema";
import { contextDestroyMessageSchema } from "./context/context-destroy-message.schema";
import { contextInitMessageSchema } from "./context/context-init-message.schema";
import { contextValuesMessageSchema } from "./context/context-values-message.schema";
import { bffToClientMessageReceivedMessageSchema } from "./message-received-message.schema";
import { browserAddEventToCalendarMessageSchema } from "./platforms/browser/browser-add-event-to-calendar-message.schema";
import { browserDownloadCsvContentMessageSchema } from "./platforms/browser/browser-download-csv-content-message.schema";
import { browserDownloadFileMessageSchema } from "./platforms/browser/browser-download-file-message.schema";
import { browserGetGeolocationMessageSchema } from "./platforms/browser/browser-get-geolocation-message.schema";
import { browserOpenFileMessageSchema } from "./platforms/browser/browser-open-file-message.schema";
import { browserRequestPushNotificationsMessageSchema } from "./platforms/browser/browser-request-push-notifications-message.schema";
import { browserShareMessageSchema } from "./platforms/browser/browser-share-message.schema";
import { disablePrivacyModeMessageSchema } from "./platforms/disable-privacy-mode-message.schema";
import { enablePrivacyModeMessageSchema } from "./platforms/enable-privacy-mode-message.schema";
import { localFileDestroyMessageSchema } from "./platforms/local-file-destroy-message.schema";
import { localFileUploadAbortMessageSchema } from "./platforms/local-file-upload-abort-message.schema";
import { localFileUploadMessageSchema } from "./platforms/local-file-upload-message.schema";
import { maxMiniAppRequestContactMessageSchema } from "./platforms/max-mini-app/max-mini-app-request-contact-message.schema";
import { mediaCreateMessageSchema } from "./platforms/media-create-message.schema";
import { mediaDestroyMessageSchema } from "./platforms/media-destroy-message.schema";
import { mediaExitPictureInPictureMessageSchema } from "./platforms/media-exit-picture-in-picture-message.schema";
import { mediaLoadMessageSchema } from "./platforms/media-load-message.schema";
import { mediaPauseMessageSchema } from "./platforms/media-pause-message.schema";
import { mediaPlayMessageSchema } from "./platforms/media-play-message.schema";
import { mediaRequestPictureInPictureMessageSchema } from "./platforms/media-request-picture-in-picture-message.schema";
import { mediaSeekMessageSchema } from "./platforms/media-seek-message.schema";
import { mediaSetLoopMessageSchema } from "./platforms/media-set-loop-message.schema";
import { mediaSetMutedMessageSchema } from "./platforms/media-set-muted-message.schema";
import { mediaSetPlaybackRateMessageSchema } from "./platforms/media-set-playback-rate-message.schema";
import { mediaSetPreloadMessageSchema } from "./platforms/media-set-preload-message.schema";
import { mediaSetSrcMessageSchema } from "./platforms/media-set-src-message.schema";
import { mediaSetVolumeMessageSchema } from "./platforms/media-set-volume-message.schema";
import { mobileAddEventToCalendarMessageSchema } from "./platforms/mobile/mobile-add-event-to-calendar-message.schema";
import { mobileConnectToBleDeviceMessageSchema } from "./platforms/mobile/mobile-connect-to-ble-device-message.schema";
import { mobileDisconnectMessageSchema } from "./platforms/mobile/mobile-disconnect-message.schema";
import { mobileDiscoverBleServicesMessageSchema } from "./platforms/mobile/mobile-discover-ble-services-message.schema";
import { mobileDownloadCsvContentMessageSchema } from "./platforms/mobile/mobile-download-csv-content-message.schema";
import { mobileDownloadFileMessageSchema } from "./platforms/mobile/mobile-download-file-message.schema";
import { mobileGetBleServicesMessageSchema } from "./platforms/mobile/mobile-get-ble-services-message.schema";
import { mobileGetGeolocationMessageSchema } from "./platforms/mobile/mobile-get-geolocation-message.schema";
import { mobileReadBleCharacteristicMessageSchema } from "./platforms/mobile/mobile-read-ble-characteristic-message.schema";
import { mobileRequestBleScanMessageSchema } from "./platforms/mobile/mobile-request-ble-scan-message.schema";
import { mobileRequestPushNotificationsMessageSchema } from "./platforms/mobile/mobile-request-push-notifications-message.schema";
import { mobileShareMessageSchema } from "./platforms/mobile/mobile-share-message.schema";
import { mobileStopMessageSchema } from "./platforms/mobile/mobile-stop-message.schema";
import { platformEnumerateDevicesMessageSchema } from "./platforms/platform-enumerate-devices-message.schema";
import { platformGetDisplayMediaMessageSchema } from "./platforms/platform-get-display-media-message.schema";
import { platformGetUserMediaMessageSchema } from "./platforms/platform-get-user-media-message.schema";
import { platformMediaStreamStopMessageSchema } from "./platforms/platform-media-stream-stop-message.schema";
import { platformSetColorSchemeMessageSchema } from "./platforms/platform-set-color-scheme-message.schema";
import { platformSetOverlaysMessageSchema } from "./platforms/platform-set-overlays-message.schema";
import { platformSetToolsMessageSchema } from "./platforms/platform-set-tools-message.schema";
import { platformShowNativePickerMessageSchema } from "./platforms/platform-show-native-picker-message.schema";
import { platformWebAuthnCreateCredentialMessageSchema } from "./platforms/platform-webauthn-create-credential-message.schema";
import { platformWebAuthnGetCredentialMessageSchema } from "./platforms/platform-webauthn-get-credential-message.schema";
import { recordingCreateMessageSchema } from "./platforms/recording-create-message.schema";
import { recordingDestroyMessageSchema } from "./platforms/recording-destroy-message.schema";
import { recordingPauseMessageSchema } from "./platforms/recording-pause-message.schema";
import { recordingResumeMessageSchema } from "./platforms/recording-resume-message.schema";
import { recordingStartMessageSchema } from "./platforms/recording-start-message.schema";
import { recordingStopMessageSchema } from "./platforms/recording-stop-message.schema";
import { telegramMiniAppDownloadFileMessageSchema } from "./platforms/telegram-mini-app/telegram-mini-app-download-file-message.schema";
import { telegramMiniAppGetGeolocationMessageSchema } from "./platforms/telegram-mini-app/telegram-mini-app-get-geolocation-message.schema";
import { telegramMiniAppRequestContactMessageSchema } from "./platforms/telegram-mini-app/telegram-mini-app-request-contact-message.schema";
import { telegramMiniAppShareMessageSchema } from "./platforms/telegram-mini-app/telegram-mini-app-share-message.schema";
import { webMcpToolErrorMessageSchema } from "./webmcp/web-mcp-tool-error-message.schema";
import { webMcpToolResultMessageSchema } from "./webmcp/web-mcp-tool-result-message.schema";

export const bffToClientMessageSchema = z.discriminatedUnion("type", [
  appBackMessageSchema,
  appNavigateMessageSchema,
  appPageMessageSchema,
  appReconnectInfoMessageSchema,
  appReloadMessageSchema,
  appStorageValueMessageSchema,
  handshakeMessageSchema,
  boardSetCenterMessageSchema,
  boardSetZoomMessageSchema,
  boardZoomInMessageSchema,
  boardZoomOutMessageSchema,
  cameraSwitchMessageSchema,
  componentScrollToMessageSchema,
  dialogCloseMessageSchema,
  dialogShowMessageSchema,
  forEachSyncComponentsMessageSchema,
  mapSetCenterMessageSchema,
  mapSetZoomMessageSchema,
  mapZoomInMessageSchema,
  mapZoomOutMessageSchema,
  nestedItemsSyncMessageSchema,
  popoverCloseMessageSchema,
  popoverShowMessageSchema,
  textEditorFormatBlockMessageSchema,
  textEditorInsertHtmlMessageSchema,
  textEditorInsertOrderedListMessageSchema,
  textEditorInsertUnorderedListMessageSchema,
  textEditorJustifyCenterMessageSchema,
  textEditorJustifyFullMessageSchema,
  textEditorJustifyLeftMessageSchema,
  textEditorJustifyRightMessageSchema,
  textEditorRedoMessageSchema,
  textEditorSuperscriptMessageSchema,
  textEditorToggleBoldMessageSchema,
  textEditorToggleItalicMessageSchema,
  textEditorToggleUnderlineMessageSchema,
  textEditorUndoMessageSchema,
  contextDestroyMessageSchema,
  contextInitMessageSchema,
  contextValuesMessageSchema,
  bffToClientMessageReceivedMessageSchema,
  browserAddEventToCalendarMessageSchema,
  browserDownloadCsvContentMessageSchema,
  browserDownloadFileMessageSchema,
  browserGetGeolocationMessageSchema,
  browserOpenFileMessageSchema,
  browserRequestPushNotificationsMessageSchema,
  browserShareMessageSchema,
  disablePrivacyModeMessageSchema,
  enablePrivacyModeMessageSchema,
  localFileDestroyMessageSchema,
  localFileUploadAbortMessageSchema,
  localFileUploadMessageSchema,
  maxMiniAppRequestContactMessageSchema,
  mediaCreateMessageSchema,
  mediaDestroyMessageSchema,
  mediaExitPictureInPictureMessageSchema,
  mediaLoadMessageSchema,
  mediaPauseMessageSchema,
  mediaPlayMessageSchema,
  mediaRequestPictureInPictureMessageSchema,
  mediaSeekMessageSchema,
  mediaSetLoopMessageSchema,
  mediaSetMutedMessageSchema,
  mediaSetPlaybackRateMessageSchema,
  mediaSetPreloadMessageSchema,
  mediaSetSrcMessageSchema,
  mediaSetVolumeMessageSchema,
  mobileAddEventToCalendarMessageSchema,
  mobileConnectToBleDeviceMessageSchema,
  mobileDisconnectMessageSchema,
  mobileDiscoverBleServicesMessageSchema,
  mobileDownloadCsvContentMessageSchema,
  mobileDownloadFileMessageSchema,
  mobileGetBleServicesMessageSchema,
  mobileGetGeolocationMessageSchema,
  mobileReadBleCharacteristicMessageSchema,
  mobileRequestBleScanMessageSchema,
  mobileRequestPushNotificationsMessageSchema,
  mobileShareMessageSchema,
  mobileStopMessageSchema,
  platformEnumerateDevicesMessageSchema,
  platformGetDisplayMediaMessageSchema,
  platformGetUserMediaMessageSchema,
  platformMediaStreamStopMessageSchema,
  platformSetColorSchemeMessageSchema,
  platformSetOverlaysMessageSchema,
  platformSetToolsMessageSchema,
  platformShowNativePickerMessageSchema,
  platformWebAuthnCreateCredentialMessageSchema,
  platformWebAuthnGetCredentialMessageSchema,
  recordingCreateMessageSchema,
  recordingDestroyMessageSchema,
  recordingPauseMessageSchema,
  recordingResumeMessageSchema,
  recordingStartMessageSchema,
  recordingStopMessageSchema,
  telegramMiniAppDownloadFileMessageSchema,
  telegramMiniAppGetGeolocationMessageSchema,
  telegramMiniAppRequestContactMessageSchema,
  telegramMiniAppShareMessageSchema,
  webMcpToolErrorMessageSchema,
  webMcpToolResultMessageSchema,
]) satisfies z.ZodType<BffToClientMessage>;
