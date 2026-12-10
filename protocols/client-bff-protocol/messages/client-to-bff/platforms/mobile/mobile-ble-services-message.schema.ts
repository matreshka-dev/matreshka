import { z } from "zod";
import type { MobileBleService } from "../../../../types/mobile-ble-services";
import { reliableShape, targetedShape, typed } from "../../../message.schema";
import { ClientToBffType } from "../../client-to-bff-type";

export const mobileBleServicesMessageSchema = z.object({
  type: z.literal(ClientToBffType.MobileBleServices),
  payload: z.object({ services: typed<MobileBleService[]>() }),
  ...targetedShape,
  ...reliableShape,
});
