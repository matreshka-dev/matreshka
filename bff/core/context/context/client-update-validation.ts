import { z } from "zod";
import { assertNonOverlappingContextPaths } from "../../utils/assert-non-overlapping-context-paths";
import { assertSafeDottedPath } from "../../utils/assert-safe-dotted-path";
import { zodDeepPick } from "../../utils/deep-pick";

export type ClientValueChange = { key: string; value: unknown };

const payloadSchema = z.array(
  z.strictObject({ key: z.string(), value: z.unknown() }),
);

/** Разбирает payload клиентского `context-values` и проверяет непересечение путей. */
export function parseClientValuesPayload(
  payload: unknown,
): ClientValueChange[] {
  const changes = payloadSchema.parse(payload) as ClientValueChange[];
  assertNonOverlappingContextPaths(changes.map((change) => change.key));
  return changes;
}

/**
 * Клиентское `context-values` разрешено только по ключам схемы.
 * Нет схемы или ключ вне неё — `Error`, patch не применяется.
 * Валидация через {@link zodDeepPick}: output **конечного** поля (leaf transform/refine).
 * Transform/refine родительского object при dotted-patch не поддерживаются.
 */
export async function parseClientChange(
  contextId: string,
  schema: z.ZodObject | undefined,
  key: string,
  value: unknown,
): Promise<unknown> {
  assertSafeDottedPath(key);

  if (!schema) {
    throw new Error(
      `Context ${contextId} rejected client update for "${key}": validation schema is not set`,
    );
  }

  let keySchema;
  try {
    keySchema = zodDeepPick(schema, key);
  } catch (cause) {
    const reason = cause instanceof Error ? cause.message : String(cause);
    throw new Error(
      `Context ${contextId} rejected client update for "${key}": key is not described in the validation schema (${reason})`,
    );
  }

  return keySchema.parseAsync(value);
}
