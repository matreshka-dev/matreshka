import { currentClient } from "../../../core/session/client-context";
import type { ComponentInstance } from "../../../core/types/component-instance";
import type { Componentable } from "../../../core/types/componentable";

export function isPromise(value: unknown): value is Promise<void> {
  return (
    value !== null &&
    typeof value === "object" &&
    "then" in value &&
    typeof (value as Promise<void>).then === "function"
  );
}

export function reportServerActionError(
  error: unknown,
  instance: ComponentInstance<Componentable>,
): void {
  const client = instance.client ?? currentClient();
  client?.error$.next(error);
}
