import type { z } from "zod";
import { pingable } from "../../message";
import { BffToClientType } from "../bff-to-client-type";
import type { mediaCreateMessageSchema } from "./media-create-message.schema";

export type MediaCreateMessage = z.infer<typeof mediaCreateMessageSchema>;

export type MediaCreatePayload = MediaCreateMessage["payload"];

/** Начальные свойства `HTMLMediaElement`, без обработчиков. */
export type MediaElementConfig = MediaCreatePayload["config"];

export function createMediaCreateMessage(
  target: string,
  payload: MediaCreatePayload,
): MediaCreateMessage {
  return pingable<MediaCreateMessage>({
    type: BffToClientType.MediaCreate,
    target,
    payload,
  });
}
