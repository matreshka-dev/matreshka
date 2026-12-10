import type { z } from "zod";
import { pingable } from "../../message";
import { ClientToBffType } from "../client-to-bff-type";
import type { componentResizeMessageSchema } from "./component-resize-message.schema";

/**
 * Событие от клиента к BFF: изменился размер прокручиваемого контейнера или корня страницы.
 * Поля те же, что у `ComponentScrollPayload`.
 */
export type ComponentResizeMessage = z.infer<
  typeof componentResizeMessageSchema
>;
export type ComponentResizePayload = ComponentResizeMessage["payload"];

export function createComponentResizeMessage(
  target: string,
  payload: ComponentResizePayload,
): ComponentResizeMessage {
  return pingable<ComponentResizeMessage>({
    type: ClientToBffType.ComponentResize,
    target,
    payload,
    handlers: [],
  });
}
