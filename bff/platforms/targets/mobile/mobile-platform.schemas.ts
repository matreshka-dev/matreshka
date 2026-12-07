import { z } from "zod";

/**
 * Входящее сообщение, содержащее успешно полученный push-токен.
 */
export const pushTokenGrantedMessageSchema = z.strictObject({
  token: z.strictObject({
    value: z.string(),
  }),
});

/**
 * Входящее сообщение с найденным устройством BLE
 */
export const bleScanResultSchema = z.object({
  // Не strictObject, потому что на андройде еще прилетает rawAdvertisement
  // https://github.com/capacitor-community/bluetooth-le?tab=readme-ov-file#scanresult
  device: z.strictObject({
    name: z.string().optional(),
    deviceId: z.string(),
  }),
  localName: z.string().optional(),
  txPower: z.number(),
  rssi: z.number(),
  manufacturerData: z.record(z.string(), z.unknown()).optional(),
  serviceData: z.record(z.string(), z.unknown()).optional(),
  uuids: z.array(z.string()),
});

export type BleScanResult = z.infer<typeof bleScanResultSchema>;
