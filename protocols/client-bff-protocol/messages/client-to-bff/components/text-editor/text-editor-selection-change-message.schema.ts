import { z } from "zod";
import {
  handlersShape,
  reliableShape,
  targetedShape,
} from "../../../message.schema";
import { ClientToBffType } from "../../client-to-bff-type";

export const textEditorSelectionChangeMessageSchema = z.object({
  type: z.literal(ClientToBffType.TextEditorSelectionChange),
  payload: z.string(),
  ...targetedShape,
  ...reliableShape,
  ...handlersShape,
});
