export {
  componentInteractionEventType,
  getEventType,
  isComponentInteractionMessage,
  type ComponentInteractionMessage,
} from "./component-interaction-event-type";

/** Устанавливает индексы server-handlers (`interactions[eventType][]`), прошедших conditions на клиенте. */
export function withHandlers<M extends { handlers: number[] }>(
  message: M,
  handlers: number[],
): M {
  message.handlers = handlers;
  return message;
}

export function parseHandlers(value: unknown): number[] {
  if (value === undefined) {
    return [];
  }
  if (
    !Array.isArray(value) ||
    !value.every(
      (item) => typeof item === "number" && Number.isInteger(item) && item >= 0,
    )
  ) {
    throw new Error("handlers must be an array of non-negative integers");
  }
  return value;
}
