import { z } from "zod";

/**
 * Входящее сообщение с данными пользователя после успешного запроса контакта.
 */
export const requestContactSuccessMessageSchema = z.strictObject({
  phone_number: z.string(),
  first_name: z.string(),
  last_name: z.string().optional(),
  user_id: z.number(),
});

export const telegramGeolocationSuccessSchema = z.strictObject({
  latitude: z.number(),
  longitude: z.number(),
  altitude: z.number().nullable(),
  course: z.number().nullable(),
  speed: z.number().nullable(),
  horizontal_accuracy: z.number().nullable(),
  vertical_accuracy: z.number().nullable(),
  course_accuracy: z.number().nullable(),
  speed_accuracy: z.number().nullable(),
});
