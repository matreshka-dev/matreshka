/** Сообщение - plain-объект, он же wire-формат (JSON). */
export type Message<
  TYPE extends string,
  PAYLOAD = undefined,
> = PAYLOAD extends undefined
  ? { readonly type: TYPE }
  : { readonly type: TYPE; readonly payload: PAYLOAD };

/** Сообщение, адресованное конкретному получателю. */
export type Targeted<M> = M & { readonly target: string };

/** Сообщение с подтверждением доставки. */
export type Reliable<M> = M & { id: string; attempt: number };

/** Любое сообщение (общий родитель всех типов). */
export type AnyMessage = { readonly type: string; readonly payload?: unknown };

/** Аналог `instanceof` для конкретных типов сообщений. */
export function isType<TYPE extends string>(...types: TYPE[]) {
  return <M extends { readonly type: string }>(
    message: M,
  ): message is Extract<M, { readonly type: TYPE }> =>
    (types as string[]).includes(message.type);
}

/** Аналог `instanceof Targeted`. */
export function isTargeted<M extends object>(
  message: M,
): message is Extract<M, { readonly target: string }> {
  return "target" in message;
}

/** Аналог `instanceof Reliable`. */
export function isReliable<M extends object>(
  message: M,
): message is Extract<M, { id: string; attempt: number }> {
  return "id" in message && "attempt" in message;
}
