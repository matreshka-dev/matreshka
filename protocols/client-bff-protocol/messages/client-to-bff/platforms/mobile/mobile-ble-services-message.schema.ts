import { z } from "zod";
import { reliableShape, targetedShape } from "../../../message.schema";
import { ClientToBffType } from "../../client-to-bff-type";

const mobileBleCharacteristicSchema = z
  .object({
    uuid: z.string(),
    properties: z
      .object({
        broadcast: z.boolean().optional(),
        read: z.boolean().optional(),
        writeWithoutResponse: z.boolean().optional(),
        write: z.boolean().optional(),
        notify: z.boolean().optional(),
        indicate: z.boolean().optional(),
        authenticatedSignedWrites: z.boolean().optional(),
        reliableWrite: z.boolean().optional(),
        writableAuxiliaries: z.boolean().optional(),
        extendedProperties: z.boolean().optional(),
        notifyEncryptionRequired: z.boolean().optional(),
        indicateEncryptionRequired: z.boolean().optional(),
      })
      .passthrough(),
    descriptors: z.array(z.object({ uuid: z.string() })),
  })
  .passthrough();

export const mobileBleServicesSchema = z.array(
  z
    .object({
      uuid: z.string(),
      characteristics: z.array(mobileBleCharacteristicSchema),
    })
    .passthrough(),
);

export const mobileBleServicesMessageSchema = z.object({
  type: z.literal(ClientToBffType.MobileBleServices),
  payload: z.strictObject({ services: mobileBleServicesSchema }),
  ...targetedShape,
  ...reliableShape,
});
