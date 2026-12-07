import type { PlatformEnumeratedDevice } from "@matreshka/client-bff-protocol/messages/client-to-bff/platforms/platform-enumerate-devices-success-message";
import { z } from "zod";

export const enumeratedDeviceSchema = z.strictObject({
  kind: z.enum(["audioinput", "audiooutput", "videoinput"]),
  deviceId: z.string(),
  groupId: z.string(),
  label: z.string().optional(),
  capabilities: z.record(z.string(), z.unknown()).optional(),
  settings: z.record(z.string(), z.unknown()).optional(),
});

/**
 * Инстансы устройств после валидации. Это удобнее сырых объектов:
 * - можно делать проверки через `instanceof`
 * - при необходимости добавить методы/геттеры без изменения протокола
 */
export type EnumeratedDeviceInstance =
  | AudioInputDevice
  | VideoInputDevice
  | AudioOutputDevice;

abstract class PlatformDeviceBase {
  constructor(protected readonly raw: PlatformEnumeratedDevice) {}
  get deviceId() {
    return this.raw.deviceId;
  }
  get groupId() {
    return this.raw.groupId;
  }
  get label() {
    return this.raw.label;
  }
  get capabilities() {
    return this.raw.capabilities;
  }
  get settings() {
    return this.raw.settings;
  }
  toJSON() {
    return this.raw;
  }
}

export class AudioInputDevice extends PlatformDeviceBase {}

export class VideoInputDevice extends PlatformDeviceBase {}

export class AudioOutputDevice extends PlatformDeviceBase {}

export function toDeviceInstance(
  d: PlatformEnumeratedDevice,
): EnumeratedDeviceInstance {
  switch (d.kind) {
    case "audioinput":
      return new AudioInputDevice(d);
    case "videoinput":
      return new VideoInputDevice(d);
    case "audiooutput":
      return new AudioOutputDevice(d);
  }
}
