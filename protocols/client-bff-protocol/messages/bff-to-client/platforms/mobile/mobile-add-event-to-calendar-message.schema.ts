import { z } from "zod";
import { reliableShape, targetedShape } from "../../../message.schema";
import { BffToClientType } from "../../bff-to-client-type";

export const mobileAddEventToCalendarMessageSchema = z.object({
  type: z.literal(BffToClientType.MobileAddEventToCalendar),
  payload: z.object({
    start: z.union([z.string(), z.number()]),
    end: z.union([z.string(), z.number()]).optional(),
    summary: z.string(),
    location: z.string().optional(),
    description: z.string().optional(),
  }),
  ...targetedShape,
  ...reliableShape,
});
