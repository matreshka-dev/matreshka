import { z } from "zod";
import { reliableShape, targetedShape } from "../../../message.schema";
import { ClientToBffType } from "../../client-to-bff-type";

export const telegramMiniAppRequestContactActionSuccessMessageSchema = z.object(
  {
    type: z.literal(ClientToBffType.TelegramMiniAppRequestContactActionSuccess),
    payload: z.unknown(),
    ...targetedShape,
    ...reliableShape,
  },
);
