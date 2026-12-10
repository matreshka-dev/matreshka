import { z } from "zod";

/** Поле correlation ack для pingable component commands (в wire — внутри `payload`). */
export const componentCommandActionPayloadSchema = z.object({
  actionScope: z.string(),
});
