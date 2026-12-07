import type { Json } from "@matreshka/client-bff-protocol/types/json";
import { deepEqual, isPlainObject } from "./json-utils";
import type { ContextDiffIdentity, Pair } from "./types";

/**
 * Сопоставляет элементы старого и нового массивов.
 *
 * Приоритет:
 * 1. Пользовательская identity-функция.
 * 2. Уникальный id.
 * 3. Глубокое равенство.
 * 4. Позиционное сопоставление оставшихся элементов.
 *
 * Несопоставленные элементы нового массива становятся вставками.
 * Соседние вставки схлопываются в одну последовательность.
 */
export function matchArrayElements(
  previous: Json[],
  next: Json[],
  identity: ContextDiffIdentity | undefined,
): Pair[] | undefined {
  const used = new Set<number>();
  const pairs: Pair[] = [];
  const unmatched: number[] = [];

  const ids = identity ? undefined : uniqueIds(previous, next);

  for (let newIndex = 0; newIndex < next.length; newIndex++) {
    const oldIndex = findIdentityMatch(
      previous,
      next[newIndex],
      used,
      identity,
      ids,
    );

    if (oldIndex === undefined) {
      unmatched.push(newIndex);
      continue;
    }

    used.add(oldIndex);

    pairs.push({
      oldIndex,
      newIndex,
    });
  }

  const leftovers: number[] = [];

  for (const newIndex of unmatched) {
    const oldIndex = findEqualMatch(previous, next[newIndex], used);

    if (oldIndex === undefined) {
      leftovers.push(newIndex);
      continue;
    }

    used.add(oldIndex);

    pairs.push({
      oldIndex,
      newIndex,
    });
  }

  for (const newIndex of leftovers) {
    const oldIndex = findUnused(previous.length, used);

    if (oldIndex === undefined) {
      continue;
    }

    used.add(oldIndex);

    pairs.push({
      oldIndex,
      newIndex,
    });
  }

  return pairs;
}

export function findIdentityMatch(
  previous: Json[],
  nextItem: Json,
  used: Set<number>,
  identity: ContextDiffIdentity | undefined,
  ids: Map<string, number> | undefined,
): number | undefined {
  if (identity) {
    for (let oldIndex = 0; oldIndex < previous.length; oldIndex++) {
      if (used.has(oldIndex)) {
        continue;
      }

      if (identity(previous[oldIndex], nextItem)) {
        return oldIndex;
      }
    }

    return undefined;
  }

  const id = readId(nextItem);

  if (id === undefined || !ids) {
    return undefined;
  }

  const oldIndex = ids.get(idKey(id));

  if (oldIndex === undefined || used.has(oldIndex)) {
    return undefined;
  }

  return oldIndex;
}

export function findEqualMatch(
  previous: Json[],
  nextItem: Json,
  used: Set<number>,
): number | undefined {
  for (let oldIndex = 0; oldIndex < previous.length; oldIndex++) {
    if (used.has(oldIndex)) {
      continue;
    }

    if (deepEqual(previous[oldIndex], nextItem)) {
      return oldIndex;
    }
  }

  return undefined;
}

export function findUnused(
  length: number,
  used: Set<number>,
): number | undefined {
  for (let oldIndex = 0; oldIndex < length; oldIndex++) {
    if (!used.has(oldIndex)) {
      return oldIndex;
    }
  }

  return undefined;
}

export function uniqueIds(previous: Json[], next: Json[]): Map<string, number> {
  const previousCounts = countIds(previous);
  const nextCounts = countIds(next);

  const matches = new Map<string, number>();

  previous.forEach((item, index) => {
    const id = readId(item);

    if (id === undefined) {
      return;
    }

    const key = idKey(id);

    if (previousCounts.get(key) !== 1 || nextCounts.get(key) !== 1) {
      return;
    }

    matches.set(key, index);
  });

  return matches;
}

export function countIds(items: Json[]): Map<string, number> {
  const counts = new Map<string, number>();

  for (const item of items) {
    const id = readId(item);

    if (id === undefined) {
      continue;
    }

    const key = idKey(id);

    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  return counts;
}

export function readId(value: Json): string | number | undefined {
  if (!isPlainObject(value)) {
    return undefined;
  }

  const id = value.id;

  if (typeof id === "string") {
    return id;
  }

  if (typeof id === "number" && Number.isFinite(id)) {
    return id;
  }

  return undefined;
}

export function idKey(id: string | number): string {
  return typeof id === "number" ? `n:${id}` : `s:${id}`;
}

export function detectRemovals(length: number, pairs: Pair[]): number[] {
  const used = new Set(pairs.map((pair) => pair.oldIndex));

  const removed: number[] = [];

  for (let index = 0; index < length; index++) {
    if (!used.has(index)) {
      removed.push(index);
    }
  }

  return removed;
}
