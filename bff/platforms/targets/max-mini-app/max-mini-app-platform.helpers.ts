import { z } from "zod";

/**
 * Входящее сообщение с данными пользователя после успешного запроса контакта.
 */
export const requestContactSuccessMessageSchema = z.strictObject({
  phone: z.string(),
});
