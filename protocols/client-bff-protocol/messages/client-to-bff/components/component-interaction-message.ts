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
