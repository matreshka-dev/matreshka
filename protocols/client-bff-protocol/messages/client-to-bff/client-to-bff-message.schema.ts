import { z } from "zod";
import { actionCompletedMessageSchema } from "./action-completed-message.schema";
import { appClientStateMessageSchema } from "./app/app-client-state-message.schema";
import { handshakeMessageSchema } from "./app/handshake-message.schema";
import type { ClientToBffMessage } from "./client-to-bff-message";
import { boardCenterChangeMessageSchema } from "./components/board/board-center-change-message.schema";
import { boardZoomChangeMessageSchema } from "./components/board/board-zoom-change-message.schema";
import { cameraDeviceChangeMessageSchema } from "./components/camera/camera-device-change-message.schema";
import { cameraQrCodeMessageSchema } from "./components/camera/camera-qr-code-message.schema";
import { componentClickMessageSchema } from "./components/component-click-message.schema";
import { componentEnterMessageSchema } from "./components/component-enter-message.schema";
import { componentHideMessageSchema } from "./components/component-hide-message.schema";
import { componentKeyDownMessageSchema } from "./components/component-keydown-message.schema";
import { componentLeaveMessageSchema } from "./components/component-leave-message.schema";
import { componentMouseEnterMessageSchema } from "./components/component-mouseenter-message.schema";
import { componentMouseLeaveMessageSchema } from "./components/component-mouseleave-message.schema";
import { componentResizeMessageSchema } from "./components/component-resize-message.schema";
import { componentScrollMessageSchema } from "./components/component-scroll-message.schema";
import { componentShowMessageSchema } from "./components/component-show-message.schema";
import { filePickerSelectMessageSchema } from "./components/file-picker/file-picker-select-message.schema";
import { formSubmitMessageSchema } from "./components/form/form-submit-message.schema";
import { mapCenterChangeMessageSchema } from "./components/map/map-center-change-message.schema";
import { mapZoomChangeMessageSchema } from "./components/map/map-zoom-change-message.schema";
import { textEditorSelectionChangeMessageSchema } from "./components/text-editor/text-editor-selection-change-message.schema";
import { contextInitMessageSchema } from "./context/context-init-message.schema";
import { contextValuesMessageSchema } from "./context/context-values-message.schema";
import { errorMessageSchema } from "./error-message.schema";
import { clientToBffMessageReceivedMessageSchema } from "./message-received-message.schema";
import { browserGetGeolocationSuccessMessageSchema } from "./platforms/browser/browser-get-geolocation-success-message.schema";
import { browserRequestPushNotificationsActionGrantedMessageSchema } from "./platforms/browser/browser-request-push-notifications-action-granted-message.schema";
import { localFileUploadProgressMessageSchema } from "./platforms/local-file-upload-progress-message.schema";
import { localFileUploadSuccessMessageSchema } from "./platforms/local-file-upload-success-message.schema";
import { maxMiniAppRequestContactActionSuccessMessageSchema } from "./platforms/max-mini-app/max-mini-app-request-contact-action-success-message.schema";
import {
  mediaEndedEventMessageSchema,
  mediaEnterPictureInPictureEventMessageSchema,
  mediaErrorEventMessageSchema,
  mediaLeavePictureInPictureEventMessageSchema,
  mediaLoadedMetadataEventMessageSchema,
  mediaPauseEventMessageSchema,
  mediaPlayEventMessageSchema,
  mediaPlayingEventMessageSchema,
  mediaRateChangeEventMessageSchema,
  mediaSeekedEventMessageSchema,
  mediaSeekingEventMessageSchema,
  mediaTimeUpdateEventMessageSchema,
  mediaVolumeChangeEventMessageSchema,
  mediaWaitingEventMessageSchema,
} from "./platforms/media-event-messages.schema";
import { mobileBleConnectMessageSchema } from "./platforms/mobile/mobile-ble-connect-message.schema";
import { mobileBleDisconnectMessageSchema } from "./platforms/mobile/mobile-ble-disconnect-message.schema";
import { mobileBleReceiveMessageSchema } from "./platforms/mobile/mobile-ble-receive-message.schema";
import { mobileBleServicesMessageSchema } from "./platforms/mobile/mobile-ble-services-message.schema";
import { mobileBleValueMessageSchema } from "./platforms/mobile/mobile-ble-value-message.schema";
import { mobileGetGeolocationSuccessMessageSchema } from "./platforms/mobile/mobile-get-geolocation-success-message.schema";
import { mobileRequestPushNotificationsActionGrantedMessageSchema } from "./platforms/mobile/mobile-request-push-notifications-action-granted-message.schema";
import { platformEnumerateDevicesSuccessMessageSchema } from "./platforms/platform-enumerate-devices-success-message.schema";
import { platformMediaStreamSuccessMessageSchema } from "./platforms/platform-media-stream-success-message.schema";
import { platformWebAuthnCreateCredentialSuccessMessageSchema } from "./platforms/platform-webauthn-create-credential-success-message.schema";
import { platformWebAuthnGetCredentialSuccessMessageSchema } from "./platforms/platform-webauthn-get-credential-success-message.schema";
import {
  recordingErrorEventMessageSchema,
  recordingPauseEventMessageSchema,
  recordingResumeEventMessageSchema,
  recordingStartEventMessageSchema,
  recordingStopEventMessageSchema,
  recordingTimeUpdateEventMessageSchema,
} from "./platforms/recording-event-messages.schema";
import { recordingStopSuccessMessageSchema } from "./platforms/recording-stop-success-message.schema";
import { telegramMiniAppGetGeolocationSuccessMessageSchema } from "./platforms/telegram-mini-app/telegram-mini-app-get-geolocation-success-message.schema";
import { telegramMiniAppRequestContactActionCancelMessageSchema } from "./platforms/telegram-mini-app/telegram-mini-app-request-contact-action-cancel-message.schema";
import { telegramMiniAppRequestContactActionSuccessMessageSchema } from "./platforms/telegram-mini-app/telegram-mini-app-request-contact-action-success-message.schema";
import { webMcpToolCallMessageSchema } from "./webmcp/web-mcp-tool-call-message.schema";

export const clientToBffMessageSchema = z.discriminatedUnion("type", [
  actionCompletedMessageSchema,
  appClientStateMessageSchema,
  handshakeMessageSchema,
  clientToBffMessageReceivedMessageSchema,
  errorMessageSchema,
  boardCenterChangeMessageSchema,
  boardZoomChangeMessageSchema,
  cameraDeviceChangeMessageSchema,
  cameraQrCodeMessageSchema,
  componentClickMessageSchema,
  componentEnterMessageSchema,
  componentHideMessageSchema,
  componentLeaveMessageSchema,
  componentMouseEnterMessageSchema,
  componentMouseLeaveMessageSchema,
  componentShowMessageSchema,
  componentKeyDownMessageSchema,
  componentScrollMessageSchema,
  componentResizeMessageSchema,
  filePickerSelectMessageSchema,
  formSubmitMessageSchema,
  mapCenterChangeMessageSchema,
  mapZoomChangeMessageSchema,
  textEditorSelectionChangeMessageSchema,
  contextInitMessageSchema,
  contextValuesMessageSchema,
  browserGetGeolocationSuccessMessageSchema,
  browserRequestPushNotificationsActionGrantedMessageSchema,
  localFileUploadProgressMessageSchema,
  localFileUploadSuccessMessageSchema,
  maxMiniAppRequestContactActionSuccessMessageSchema,
  mediaPlayEventMessageSchema,
  mediaPauseEventMessageSchema,
  mediaPlayingEventMessageSchema,
  mediaWaitingEventMessageSchema,
  mediaEndedEventMessageSchema,
  mediaLoadedMetadataEventMessageSchema,
  mediaSeekingEventMessageSchema,
  mediaSeekedEventMessageSchema,
  mediaTimeUpdateEventMessageSchema,
  mediaVolumeChangeEventMessageSchema,
  mediaRateChangeEventMessageSchema,
  mediaErrorEventMessageSchema,
  mediaEnterPictureInPictureEventMessageSchema,
  mediaLeavePictureInPictureEventMessageSchema,
  recordingStartEventMessageSchema,
  recordingPauseEventMessageSchema,
  recordingResumeEventMessageSchema,
  recordingStopEventMessageSchema,
  recordingTimeUpdateEventMessageSchema,
  recordingErrorEventMessageSchema,
  mobileBleConnectMessageSchema,
  mobileBleDisconnectMessageSchema,
  mobileBleReceiveMessageSchema,
  mobileBleServicesMessageSchema,
  mobileBleValueMessageSchema,
  mobileGetGeolocationSuccessMessageSchema,
  mobileRequestPushNotificationsActionGrantedMessageSchema,
  platformEnumerateDevicesSuccessMessageSchema,
  platformMediaStreamSuccessMessageSchema,
  platformWebAuthnCreateCredentialSuccessMessageSchema,
  platformWebAuthnGetCredentialSuccessMessageSchema,
  recordingStopSuccessMessageSchema,
  telegramMiniAppGetGeolocationSuccessMessageSchema,
  telegramMiniAppRequestContactActionCancelMessageSchema,
  telegramMiniAppRequestContactActionSuccessMessageSchema,
  webMcpToolCallMessageSchema,
]) satisfies z.ZodType<ClientToBffMessage>;
