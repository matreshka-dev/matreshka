import type { VideoInputDevice } from "../../../platforms/base/platform";
import type { Componentable } from "../../types/componentable";
import type { ActionConfig } from "../action";
import { ComponentLocalAction } from "./base";

export class CameraSwitchLocalAction extends ComponentLocalAction {
  constructor(
    component: Componentable,
    private readonly device: VideoInputDevice,
    config?: ActionConfig,
  ) {
    super(component, config);
  }

  class(): string {
    return "component-local-camera-switch";
  }

  payload(): object {
    return {
      ...this.targetPayload(),
      deviceId: this.device.deviceId,
    };
  }
}

export function cameraSwitchLocal(
  component: Componentable,
  device: VideoInputDevice,
  config?: ActionConfig,
): CameraSwitchLocalAction {
  return new CameraSwitchLocalAction(component, device, config);
}
