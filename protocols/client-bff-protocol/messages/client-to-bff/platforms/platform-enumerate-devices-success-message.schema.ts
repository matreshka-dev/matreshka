import { z } from "zod";
import { reliableShape, targetedShape } from "../../message.schema";
import { ClientToBffType } from "../client-to-bff-type";

export const platformEnumeratedDeviceKindSchema = z.enum([
  "audioinput",
  "audiooutput",
  "videoinput",
]);

/**
 * Нормализованное представление устройства, чтобы не дублировать MediaDeviceInfo / InputDeviceInfo.
 * - `kind` уже однозначно показывает input/output (`audiooutput` = output).
 * - `capabilities/settings` заполняются только если доступны (обычно для input устройств).
 */
export const platformEnumeratedDeviceSchema = z.object({
  kind: platformEnumeratedDeviceKindSchema,
  deviceId: z.string(),
  groupId: z.string(),
  label: z.string().optional(),
  capabilities: z.record(z.string(), z.unknown()).optional(),
  settings: z.record(z.string(), z.unknown()).optional(),
});

export const platformEnumerateDevicesSuccessMessageSchema = z.object({
  type: z.literal(ClientToBffType.PlatformEnumerateDevicesSuccess),
  payload: z.object({ devices: z.array(platformEnumeratedDeviceSchema) }),
  ...targetedShape,
  ...reliableShape,
});
