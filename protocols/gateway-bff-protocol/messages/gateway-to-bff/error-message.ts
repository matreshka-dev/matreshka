import type { z } from "zod";
import type { errorMessageSchema } from "./error-message.schema";

export type ErrorMessage = z.infer<typeof errorMessageSchema>;
export type ErrorPayload = ErrorMessage["payload"];
