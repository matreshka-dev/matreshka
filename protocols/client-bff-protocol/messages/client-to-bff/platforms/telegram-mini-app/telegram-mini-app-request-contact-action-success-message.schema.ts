import { z } from "zod";
import { reliableShape, targetedShape } from "../../../message.schema";
import { ClientToBffType } from "../../client-to-bff-type";

export const telegramMiniAppRequestContactActionSuccessMessageSchema = z.object(
  {
    type: z.literal(ClientToBffType.TelegramMiniAppRequestContactActionSuccess),
    payload: z.strictObject({
      phone_number: z.string(),
      first_name: z.string(),
      last_name: z.string().optional(),
      user_id: z.number(),
    }),
    ...targetedShape,
    ...reliableShape,
  },
);
