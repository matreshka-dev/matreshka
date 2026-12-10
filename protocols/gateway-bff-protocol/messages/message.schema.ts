import { z } from "zod";

/** Поля targeted-сообщения (через `.extend(targetedShape)`). */
export const targetedShape = { target: z.string() };

/** Поля reliable-сообщения. */
export const reliableShape = {
  id: z.string(),
  attempt: z.number().int().positive(),
};
