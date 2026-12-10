import type { ActionCompletedMessage } from "./action-completed-message";
import type { AppClientStateMessage } from "./app/app-client-state-message";
import type { HandshakeMessage } from "./app/handshake-message";
import type { BoardCenterChangeMessage } from "./components/board/board-center-change-message";
import type { BoardZoomChangeMessage } from "./components/board/board-zoom-change-message";
import type { CameraDeviceChangeMessage } from "./components/camera/camera-device-change-message";
import type { CameraQrCodeMessage } from "./components/camera/camera-qr-code-message";
import type { ComponentClickMessage } from "./components/component-click-message";
import type { ComponentEnterMessage } from "./components/component-enter-message";
import type { ComponentHideMessage } from "./components/component-hide-message";
import type { ComponentKeyDownMessage } from "./components/component-keydown-message";
import type { ComponentLeaveMessage } from "./components/component-leave-message";
import type { ComponentMouseEnterMessage } from "./components/component-mouseenter-message";
import type { ComponentMouseLeaveMessage } from "./components/component-mouseleave-message";
import type { ComponentResizeMessage } from "./components/component-resize-message";
import type { ComponentScrollMessage } from "./components/component-scroll-message";
import type { ComponentShowMessage } from "./components/component-show-message";
import type { FilePickerSelectMessage } from "./components/file-picker/file-picker-select-message";
import type { FormSubmitMessage } from "./components/form/form-submit-message";
import type { MapCenterChangeMessage } from "./components/map/map-center-change-message";
import type { MapZoomChangeMessage } from "./components/map/map-zoom-change-message";
import type { TextEditorSelectionChangeMessage } from "./components/text-editor/text-editor-selection-change-message";
import type { ContextInitMessage } from "./context/context-init-message";
import type { ContextValuesMessage } from "./context/context-values-message";
import type { ErrorMessage } from "./error-message";
import type { ClientToBffMessageReceivedMessage } from "./message-received-message";
import type { BrowserGetGeolocationSuccessMessage } from "./platforms/browser/browser-get-geolocation-success-message";
import type { BrowserRequestPushNotificationsActionGrantedMessage } from "./platforms/browser/browser-request-push-notifications-action-granted-message";
import type { LocalFileUploadProgressMessage } from "./platforms/local-file-upload-progress-message";
import type { LocalFileUploadSuccessMessage } from "./platforms/local-file-upload-success-message";
import type { MaxMiniAppRequestContactActionSuccessMessage } from "./platforms/max-mini-app/max-mini-app-request-contact-action-success-message";
import type {
  MediaEndedEventMessage,
  MediaEnterPictureInPictureEventMessage,
  MediaErrorEventMessage,
  MediaLeavePictureInPictureEventMessage,
  MediaLoadedMetadataEventMessage,
  MediaPauseEventMessage,
  MediaPlayEventMessage,
  MediaPlayingEventMessage,
  MediaRateChangeEventMessage,
  MediaSeekedEventMessage,
  MediaSeekingEventMessage,
  MediaTimeUpdateEventMessage,
  MediaVolumeChangeEventMessage,
  MediaWaitingEventMessage,
} from "./platforms/media-event-messages";
import type { MobileBleConnectMessage } from "./platforms/mobile/mobile-ble-connect-message";
import type { MobileBleDisconnectMessage } from "./platforms/mobile/mobile-ble-disconnect-message";
import type { MobileBleReceiveMessage } from "./platforms/mobile/mobile-ble-receive-message";
import type { MobileBleServicesMessage } from "./platforms/mobile/mobile-ble-services-message";
import type { MobileBleValueMessage } from "./platforms/mobile/mobile-ble-value-message";
import type { MobileGetGeolocationSuccessMessage } from "./platforms/mobile/mobile-get-geolocation-success-message";
import type { MobileRequestPushNotificationsActionGrantedMessage } from "./platforms/mobile/mobile-request-push-notifications-action-granted-message";
import type { PlatformEnumerateDevicesSuccessMessage } from "./platforms/platform-enumerate-devices-success-message";
import type { PlatformMediaStreamSuccessMessage } from "./platforms/platform-media-stream-success-message";
import type { PlatformWebAuthnCreateCredentialSuccessMessage } from "./platforms/platform-webauthn-create-credential-success-message";
import type { PlatformWebAuthnGetCredentialSuccessMessage } from "./platforms/platform-webauthn-get-credential-success-message";
import type {
  RecordingErrorEventMessage,
  RecordingPauseEventMessage,
  RecordingResumeEventMessage,
  RecordingStartEventMessage,
  RecordingStopEventMessage,
  RecordingTimeUpdateEventMessage,
} from "./platforms/recording-event-messages";
import type { RecordingStopSuccessMessage } from "./platforms/recording-stop-success-message";
import type { TelegramMiniAppGetGeolocationSuccessMessage } from "./platforms/telegram-mini-app/telegram-mini-app-get-geolocation-success-message";
import type { TelegramMiniAppRequestContactActionCancelMessage } from "./platforms/telegram-mini-app/telegram-mini-app-request-contact-action-cancel-message";
import type { TelegramMiniAppRequestContactActionSuccessMessage } from "./platforms/telegram-mini-app/telegram-mini-app-request-contact-action-success-message";
import type { WebMcpToolCallMessage } from "./webmcp/web-mcp-tool-call-message";

export type ClientToBffMessage =
  | ActionCompletedMessage
  | AppClientStateMessage
  | HandshakeMessage
  | ClientToBffMessageReceivedMessage
  | ErrorMessage
  | BoardCenterChangeMessage
  | BoardZoomChangeMessage
  | CameraDeviceChangeMessage
  | CameraQrCodeMessage
  | ComponentClickMessage
  | ComponentEnterMessage
  | ComponentHideMessage
  | ComponentLeaveMessage
  | ComponentMouseEnterMessage
  | ComponentMouseLeaveMessage
  | ComponentShowMessage
  | ComponentKeyDownMessage
  | ComponentScrollMessage
  | ComponentResizeMessage
  | FilePickerSelectMessage
  | FormSubmitMessage
  | MapCenterChangeMessage
  | MapZoomChangeMessage
  | TextEditorSelectionChangeMessage
  | ContextInitMessage
  | ContextValuesMessage
  | BrowserGetGeolocationSuccessMessage
  | BrowserRequestPushNotificationsActionGrantedMessage
  | LocalFileUploadProgressMessage
  | LocalFileUploadSuccessMessage
  | MaxMiniAppRequestContactActionSuccessMessage
  | MediaPlayEventMessage
  | MediaPauseEventMessage
  | MediaPlayingEventMessage
  | MediaWaitingEventMessage
  | MediaEndedEventMessage
  | MediaLoadedMetadataEventMessage
  | MediaSeekingEventMessage
  | MediaSeekedEventMessage
  | MediaTimeUpdateEventMessage
  | MediaVolumeChangeEventMessage
  | MediaRateChangeEventMessage
  | MediaErrorEventMessage
  | MediaEnterPictureInPictureEventMessage
  | MediaLeavePictureInPictureEventMessage
  | RecordingStartEventMessage
  | RecordingPauseEventMessage
  | RecordingResumeEventMessage
  | RecordingStopEventMessage
  | RecordingTimeUpdateEventMessage
  | RecordingErrorEventMessage
  | MobileBleConnectMessage
  | MobileBleDisconnectMessage
  | MobileBleReceiveMessage
  | MobileBleServicesMessage
  | MobileBleValueMessage
  | MobileGetGeolocationSuccessMessage
  | MobileRequestPushNotificationsActionGrantedMessage
  | PlatformEnumerateDevicesSuccessMessage
  | PlatformMediaStreamSuccessMessage
  | PlatformWebAuthnCreateCredentialSuccessMessage
  | PlatformWebAuthnGetCredentialSuccessMessage
  | RecordingStopSuccessMessage
  | TelegramMiniAppGetGeolocationSuccessMessage
  | TelegramMiniAppRequestContactActionCancelMessage
  | TelegramMiniAppRequestContactActionSuccessMessage
  | WebMcpToolCallMessage;

export type AnyClientToBffMessage = ClientToBffMessage;

/** Сообщения client → BFF с адресатом (`target`). */
export type TargetedClientToBffMessage = Extract<
  ClientToBffMessage,
  { readonly target: string }
>;
