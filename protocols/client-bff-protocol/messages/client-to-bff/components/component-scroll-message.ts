import type { z } from "zod";
import { pingable } from "../../message";
import { ClientToBffType } from "../client-to-bff-type";
import type { componentScrollMessageSchema } from "./component-scroll-message.schema";

/**
 * Событие от клиента к BFF: изменилось положение скролла у прокручиваемого `Stack`.
 * Скролл по главной оси `Stack`: для колонки - вертикаль, для строки - горизонталь.
 * Расстояние до конца: `contentSize - offset - viewportSize`.
 * Проверка на BFF: `needsMore` из `@matreshka/shared`.
 */
export type ComponentScrollMessage = z.infer<
  typeof componentScrollMessageSchema
>;
export type ComponentScrollPayload = ComponentScrollMessage["payload"];

export function createComponentScrollMessage(
  target: string,
  payload: ComponentScrollPayload,
): ComponentScrollMessage {
  return pingable<ComponentScrollMessage>({
    type: ClientToBffType.ComponentScroll,
    target,
    payload,
    handlers: [],
  });
}
