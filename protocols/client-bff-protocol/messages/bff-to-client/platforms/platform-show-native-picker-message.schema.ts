import { z } from "zod";
import { reliableShape, targetedShape } from "../../message.schema";
import { BffToClientType } from "../bff-to-client-type";

export const platformShowNativePickerMessageSchema = z.object({
  type: z.literal(BffToClientType.PlatformShowNativePicker),
  payload: z.object({
    component_id: z.string(),
    inputType: z.enum(["color", "date", "time", "datetime-local"]),
    ref: z.string(),
  }),
  ...targetedShape,
  ...reliableShape,
});
