import type { ContextDiffNode } from "@matreshka/client-bff-protocol/messages/bff-to-client/context/context-values-message";
import type {
  Json,
  JsonPrimitive,
} from "@matreshka/client-bff-protocol/types/json";

/**
 * Убирает свойства со значением undefined.
 *
 * В JSON такого значения нет. Иначе diff получает {$set: undefined}
 * и applyContextDiff бросает ContextDiffError.
 * Дыра в массиве становится null, как при JSON.stringify.
 */
export function toJsonData(value: Json): Json {
  if (Array.isArray(value)) {
    let copy: Json[] | undefined;

    for (let index = 0; index < value.length; index++) {
      const item = value[index] as Json | undefined;
      const normalized = item === undefined ? null : toJsonData(item);

      if (copy) {
        copy.push(normalized);
        continue;
      }

      if (normalized !== item) {
        copy = value.slice(0, index);
        copy.push(normalized);
      }
    }

    return copy ?? value;
  }

  if (!isPlainObject(value)) {
    return value;
  }

  let copy: Record<string, Json> | undefined;

  for (const key of Object.keys(value)) {
    const item = value[key] as Json | undefined;

    if (item === undefined) {
      copy ??= { ...value };
      delete copy[key];
      continue;
    }

    const normalized = toJsonData(item);

    if (normalized !== item) {
      copy ??= { ...value };
      copy[key] = normalized;
    }
  }

  return copy ?? value;
}

export function deepEqual(left: Json, right: Json): boolean {
  if (Object.is(left, right)) {
    return true;
  }

  if (Array.isArray(left) && Array.isArray(right)) {
    if (left.length !== right.length) {
      return false;
    }

    return left.every((item, index) => deepEqual(item, right[index]));
  }

  if (isPlainObject(left) && isPlainObject(right)) {
    const leftKeys = Object.keys(left);
    const rightKeys = Object.keys(right);

    if (leftKeys.length !== rightKeys.length) {
      return false;
    }

    return leftKeys.every(
      (key) =>
        Object.prototype.hasOwnProperty.call(right, key) &&
        deepEqual(left[key], right[key]),
    );
  }

  return false;
}

export function isJsonPrimitive(
  value: ContextDiffNode,
): value is JsonPrimitive {
  if (value === null) {
    return true;
  }

  if (typeof value === "number") {
    return Number.isFinite(value);
  }

  return typeof value === "string" || typeof value === "boolean";
}

export function isPlainObject(value: unknown): value is Record<string, Json> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }

  const prototype: unknown = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

export function isReservedKey(key: string): boolean {
  return key.startsWith("$");
}

export function uniqueKeys(
  previous: Record<string, Json>,
  next: Record<string, Json>,
): string[] {
  return [...new Set([...Object.keys(previous), ...Object.keys(next)])];
}
