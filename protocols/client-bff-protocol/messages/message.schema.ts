import { z } from "zod";

/** Поля targeted-сообщения (используются через `.extend(targetedShape)`). */
export const targetedShape = { target: z.string() };

/** Поля reliable-сообщения (id и номер попытки доставки). */
export const reliableShape = {
  id: z.string(),
  attempt: z.number().int().positive(),
};

/** Поле handlers у сообщений-взаимодействий с компонентом. */
export const handlersShape = {
  handlers: z.array(z.number().int().nonnegative()),
};

/** Payload подтверждения доставки. */
export const messageReceivedPayloadSchema = z.object({
  id: z.string(),
  attempt: z.number().int().positive(),
});
