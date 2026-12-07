import { VideoFacingMode } from "@matreshka/client-bff-protocol/enums/video-facing-mode";
import { ErrorMessagePayload } from "@matreshka/client-bff-protocol/messages/client-to-bff/error-message";
import {
  Componentable,
  ComponentTreeNode,
  MixedWithCallbacksArray,
} from "../../core";
import {
  ComponentInitConfig,
  ComponentProperties,
  ServerComponentAction,
} from "../base/component";
import type { Camera } from "./camera";

export type CameraProperties = {
  content: ComponentTreeNode[];
  facingMode?: VideoFacingMode;
} & ComponentProperties;

/**
 * Конфигурация инициализации для компонента Camera.
 *
 * @template T Тип вложенных компонентов.
 * @property content Массив вложенных компонентов.
 */
export type CameraInitConfig<
  ContentType extends ComponentTreeNode = ComponentTreeNode,
  ComponentType extends Componentable = Camera,
  PropertiesType extends CameraProperties = CameraProperties,
> = {
  /**
   * Предпочитаемая камера устройства.
   * Пробрасывается в клиентский `getUserMedia` как `video.facingMode`.
   *
   * Полезно для кейсов вроде сканирования QR (обычно нужна задняя камера: `"environment"`).
   */
  facingMode?: VideoFacingMode;
  content: MixedWithCallbacksArray<ContentType>;
  /**
   * Обработчики события распознавания QR-кода на клиенте.
   * В payload приходит строковое значение распознанного QR-кода.
   */
  onQrCode?:
    | ServerComponentAction<ComponentType, string>
    | ServerComponentAction<ComponentType, string>[];
  /**
   * Событие: на клиенте сменился активный девайс камеры.
   * В payload приходит объект `{ deviceId: string }`.
   */
  onDeviceChange?:
    | ServerComponentAction<ComponentType, { deviceId: string }>
    | ServerComponentAction<ComponentType, { deviceId: string }>[];
  /**
   * Событие: ошибка работы камеры.
   * В payload приходит объект `ErrorMessagePayload` (code, message?).
   */
  onError?:
    | ServerComponentAction<ComponentType, ErrorMessagePayload>
    | ServerComponentAction<ComponentType, ErrorMessagePayload>[];
} & ComponentInitConfig<ComponentType, PropertiesType>;

export type DefaultInitConfigType<
  ContentType extends ComponentTreeNode = ComponentTreeNode,
> = CameraInitConfig<ContentType, Camera>;
