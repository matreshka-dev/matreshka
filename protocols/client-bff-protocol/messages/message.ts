import { randomUuid } from "../utils/random-uuid";

/**
 * Сообщение - plain-объект, он же wire-формат (JSON).
 * Классов, реестров и (де)сериализации нет: `JSON.stringify` / `JSON.parse`.
 */
export type Message<
  TYPE extends string,
  PAYLOAD = undefined,
> = PAYLOAD extends undefined
  ? { readonly type: TYPE; readonly payload?: undefined }
  : { readonly type: TYPE; readonly payload: PAYLOAD };

/** Сообщение, адресованное конкретному получателю (id компонента, контекста и т.п.). */
export type Targeted<M> = M & { readonly target: string };

/** Сообщение с подтверждением доставки и повторами. */
export type Reliable<M> = M & { readonly id: string; attempt: number };

/** Reliable-сообщение, участвующее в расчёте RTT (маркируется только на стороне отправителя). */
export type Pingable<M> = Reliable<M>;

/** Любое сообщение (общий родитель). */
export type AnyMessage = {
  readonly type: string;
  readonly payload?: unknown;
  readonly target?: string;
};

/** Входящий JSON до проверки (handlers только у interaction-сообщений). */
export type IncomingMessageData = AnyMessage & {
  id?: string;
  attempt?: number;
  handlers?: number[];
};

/** @deprecated Алиас IncomingMessageData. */
export type MessageData = IncomingMessageData;

/** Payload подтверждения доставки. */
export type MessageReceivedPayload = {
  id: string;
  attempt: number;
};

type IsTypeGuard<TYPE extends string> = {
  <M extends { readonly type: string }>(
    message: M,
  ): message is Extract<M, { readonly type: TYPE }>;
  (message: unknown): message is { readonly type: TYPE };
};

/** Аналог `instanceof` для конкретных типов (сужает union по `type`). */
export function isType<TYPE extends string>(
  ...types: TYPE[]
): IsTypeGuard<TYPE> {
  return ((message: unknown): boolean => {
    if (
      typeof message !== "object" ||
      message === null ||
      !("type" in message)
    ) {
      return false;
    }
    return (types as readonly string[]).includes(
      (message as { type: string }).type,
    );
  }) as IsTypeGuard<TYPE>;
}

/** Аналог `instanceof Targeted`. */
export function isTargeted<M extends object>(
  message: M,
): message is Extract<M, { readonly target: string }> {
  return typeof (message as { target?: unknown }).target === "string";
}

/** Аналог `instanceof Reliable`. */
export function isReliable<M extends object>(
  message: M,
): message is Extract<M, { readonly id: string; attempt: number }> {
  const candidate = message as { id?: unknown; attempt?: unknown };
  return (
    typeof candidate.id === "string" && typeof candidate.attempt === "number"
  );
}

const pingableMessages = new WeakSet<object>();

type DeliveryFields = { id: string; attempt: number };

/** Делает сообщение reliable: добавляет `id` и `attempt: 1`. Тип `M` указывается явно. */
export function reliable<M extends DeliveryFields>(
  message: Omit<M, keyof DeliveryFields>,
): M {
  return { ...message, id: randomUuid(), attempt: 1 } as M;
}

/** Reliable-сообщение, для которого считается RTT. Пометка не попадает в JSON. */
export function pingable<M extends DeliveryFields>(
  message: Omit<M, keyof DeliveryFields>,
): M {
  const result = reliable<M>(message);
  pingableMessages.add(result);
  return result;
}

/** Помечено ли сообщение через `pingable()` (только объект отправителя). */
export function isPingable(message: object): boolean {
  return pingableMessages.has(message);
}

/** Новая попытка отправки того же reliable-сообщения. */
export function nextAttempt(message: { attempt: number }): number {
  message.attempt += 1;
  return message.attempt;
}
