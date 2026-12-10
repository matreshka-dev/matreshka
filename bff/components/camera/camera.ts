import { ServerComponentClass } from "@matreshka/client-bff-protocol/enums/server-component-class";
import { type CameraSwitchMessage, createCameraSwitchMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/components/camera/camera-switch-message';
import type { CameraConfig } from "@matreshka/client-bff-protocol/types/camera-config";
import {
  calculateComponents,
  Componentable,
  ComponentInstance,
  ComponentTreeNode,
  serializeComponentList,
  StandaloneComponent,
} from "../../core";
import type { ActionConfig } from "../../core/actions/action";
import { cameraSwitchLocal } from "../../core/actions/component-local-actions";
import { VideoInputDevice } from "../../platforms/base/platform";
import { Component, ServerComponentAction } from "../base/component";
import type {
  CameraInitConfig,
  CameraProperties,
  DefaultInitConfigType,
} from "./camera.types";

export { VideoFacingMode } from "@matreshka/client-bff-protocol/enums/video-facing-mode";

export function camera<
  ContentType extends ComponentTreeNode = ComponentTreeNode,
>(content: DefaultInitConfigType<ContentType>["content"]): Camera<ContentType>;

export function camera<
  ContentType extends ComponentTreeNode = ComponentTreeNode,
>(
  options: Omit<DefaultInitConfigType<ContentType>, "content">,
  content: DefaultInitConfigType<ContentType>["content"],
): Camera<ContentType>;

export function camera<
  ContentType extends ComponentTreeNode = ComponentTreeNode,
>(config: DefaultInitConfigType<ContentType>): Camera<ContentType>;

export function camera<
  ContentType extends ComponentTreeNode = ComponentTreeNode,
>(
  arg0:
    | DefaultInitConfigType<ContentType>["content"]
    | Omit<DefaultInitConfigType<ContentType>, "content">
    | DefaultInitConfigType<ContentType>,
  arg1?: DefaultInitConfigType<ContentType>["content"],
): Camera<ContentType> {
  if (arg1 !== undefined) {
    return new Camera<ContentType>({
      ...(arg0 as Omit<DefaultInitConfigType<ContentType>, "content">),
      content: arg1,
    });
  }
  const single = arg0;
  if (
    typeof single === "object" &&
    single !== null &&
    !Array.isArray(single) &&
    "content" in single
  ) {
    return new Camera<ContentType>(single);
  }
  return new Camera<ContentType>({
    content: single as DefaultInitConfigType<ContentType>["content"],
  });
}

/**
 * Компонент камеры (контейнер), на клиенте отображает видео с веб-камеры устройства.
 */
export class Camera<
    ContentType extends ComponentTreeNode = ComponentTreeNode,
    InitConfigType extends CameraInitConfig<
      ContentType,
      any
    > = DefaultInitConfigType<ContentType>,
    PropertiesType extends CameraProperties = CameraProperties,
  >
  extends Component<InitConfigType, PropertiesType>
  implements StandaloneComponent
{
  readonly local = {
    switchCamera: (device: VideoInputDevice, config?: ActionConfig) =>
      cameraSwitchLocal(this, device, config),
  };

  constructor(config: InitConfigType) {
    super(config);
    if (config.onQrCode) {
      // bindActions в базовом Component типизирован под payload=unknown.
      // Здесь payload всегда строка QR-кода, поэтому безопасно расширяем тип.
      const actions = config.onQrCode as unknown as
        | ServerComponentAction<Componentable, unknown>
        | ServerComponentAction<Componentable, unknown>[];
      this.bindActions("qr-code", actions);
    }
    if (config.onDeviceChange) {
      const actions = config.onDeviceChange as unknown as
        | ServerComponentAction<Componentable, unknown>
        | ServerComponentAction<Componentable, unknown>[];
      this.bindActions("device-change", actions);
    }
    if (config.onError) {
      const actions = config.onError as unknown as
        | ServerComponentAction<Componentable, unknown>
        | ServerComponentAction<Componentable, unknown>[];
      this.bindActions("error", actions);
    }
  }

  /**
   * Возвращает уникальный идентификатор класса компонента.
   * @returns Строка `"camera"`.
   */
  protected class(): ServerComponentClass {
    return ServerComponentClass.Camera;
  }

  /**
   * Возвращает флаг, указывающий, что компонент является самостоятельным.
   * @returns Всегда true.
   */
  standalone(): true {
    return true;
  }

  protected initProperties(initValues: InitConfigType): PropertiesType {
    return {
      ...super.initProperties(initValues),
      content: calculateComponents(initValues.content),
      facingMode: initValues.facingMode,
    };
  }

  /**
   * Отправляет на клиент команду переключения активной камеры устройства на указанную.
   */
  switchCamera(device: VideoInputDevice, instances?: ComponentInstance[]) {
    const payload = { deviceId: device.deviceId };
    return this.dispatchComponentCommand(
      instances,
      (target, actionScope) =>
        createCameraSwitchMessage(target, { ...payload, actionScope }),
    );
  }

  protected serializeRuleOverrides(
    overrides: Partial<PropertiesType>,
  ): Record<string, unknown> {
    const out = super.serializeRuleOverrides(overrides);
    if (overrides.content !== undefined) {
      out.content = serializeComponentList(overrides.content);
    }
    return out;
  }

  serialize(): CameraConfig {
    const result = super.serialize();
    return {
      ...result,
      class: ServerComponentClass.Camera,
      properties: this.buildPropertiesForClient({
        content: serializeComponentList(this.properties.content),
      }),
    };
  }
}

export type { CameraInitConfig, CameraProperties } from "./camera.types";
