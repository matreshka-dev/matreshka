import { z } from "zod";
import { reliableShape, targetedShape } from "../../../message.schema";
import { ClientToBffType } from "../../client-to-bff-type";

export const maxMiniAppRequestContactActionSuccessMessageSchema = z.object({
  type: z.literal(ClientToBffType.MaxMiniAppRequestContactActionSuccess),
  payload: z.strictObject({ phone: z.string() }),
  ...targetedShape,
  ...reliableShape,
});
