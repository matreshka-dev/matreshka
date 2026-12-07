import type {
  ContextDiffBranch,
  ContextDiffNode,
  InsertOperation,
  MoveOperation,
} from "@matreshka/client-bff-protocol/messages/bff-to-client/context/context-values-message";
import type { Json } from "@matreshka/client-bff-protocol/types/json";
import { detectRemovals, matchArrayElements } from "./array-matching";
import { detectMoves } from "./array-moves";
import { createAssignment, createNodeDiff } from "./index";
import type { ContextDiffIdentity, Pair } from "./types";

/**
 * Создаёт кандидаты частичного обновления массива.
 *
 * Поддерживаются:
 * - удаление;
 * - перемещение;
 * - вставка последовательности;
 * - обновление существующих элементов;
 * - добавление элементов в конец.
 *
 * Если преобразование невозможно представить корректно,
 * возвращается пустой список кандидатов.
 */
export function createArrayCandidates(
  previous: Json[],
  next: Json[],
  identity: ContextDiffIdentity | undefined,
): ContextDiffNode[] {
  const pairs = matchArrayElements(previous, next, identity);

  if (!pairs) {
    return [];
  }

  const removed = detectRemovals(previous.length, pairs);
  const moves = detectMoves(pairs);

  if (!moves) {
    return [];
  }

  const updates = createIndexedUpdates(previous, next, pairs, identity);
  const inserts = detectInserts(next, pairs);

  const candidates: ContextDiffNode[] = [];
  const branch = createArrayBranch(removed, moves, inserts, updates);

  if (branch) {
    candidates.push(branch);
  }

  if (isPureSuffix(inserts, pairs, next.length)) {
    const suffix = createArrayBranch(
      removed,
      moves,
      [],
      [...updates, ...suffixUpdates(inserts, identity)],
    );

    if (suffix) {
      candidates.push(suffix);
    }
  }

  if (
    removed.length === 0 &&
    moves.length === 0 &&
    next.length === previous.length
  ) {
    const positional = createPositionalArray(updates);

    if (positional) {
      candidates.push(positional);
    }
  }

  return candidates;
}

/**
 * Плотный префикс до последнего изменённого элемента.
 *
 * {} сохраняет элемент. Хвост без изменений в diff не входит.
 * Используется только для обновления на тех же позициях:
 * удаления и перемещения представляются отдельной веткой.
 */
export function createPositionalArray(
  updates: Array<{
    index: number;
    diff: ContextDiffNode;
  }>,
): ContextDiffNode[] | undefined {
  if (updates.length === 0) {
    return undefined;
  }

  const lastIndex = updates[updates.length - 1].index;
  const slots: ContextDiffNode[] = [];

  for (let index = 0; index <= lastIndex; index++) {
    slots.push({});
  }

  for (const update of updates) {
    slots[update.index] = update.diff;
  }

  return slots;
}

/**
 * Создаёт обновления элементов массива.
 *
 * Существующие элементы адресуются по итоговым индексам.
 * Новые элементы передаются отдельно через $insert.
 */
export function createIndexedUpdates(
  previous: Json[],
  next: Json[],
  pairs: Pair[],
  identity: ContextDiffIdentity | undefined,
): Array<{ index: number; diff: ContextDiffNode }> {
  const updates: Array<{
    index: number;
    diff: ContextDiffNode;
  }> = [];

  for (const pair of pairs) {
    const child = createNodeDiff(
      previous[pair.oldIndex],
      next[pair.newIndex],
      identity,
    );

    if (child !== undefined) {
      updates.push({
        index: pair.newIndex,
        diff: child,
      });
    }
  }

  updates.sort((left, right) => left.index - right.index);

  return updates;
}

/**
 * Группирует соседние несопоставленные элементы.
 *
 * Индекс — позиция в итоговом массиве. При последовательном применении
 * снизу вверх он совпадает с позицией после предыдущих вставок.
 */
export function detectInserts(next: Json[], pairs: Pair[]): InsertOperation {
  const matched = new Set(pairs.map((pair) => pair.newIndex));
  const inserts: InsertOperation = [];

  let index = 0;

  while (index < next.length) {
    if (matched.has(index)) {
      index += 1;
      continue;
    }

    const start = index;
    const elements: Json[] = [];

    while (index < next.length && !matched.has(index)) {
      elements.push(structuredClone(next[index]));
      index += 1;
    }

    inserts.push([start, elements]);
  }

  return inserts;
}

export function isPureSuffix(
  inserts: InsertOperation,
  pairs: Pair[],
  nextLength: number,
): boolean {
  if (inserts.length !== 1) {
    return false;
  }

  const [index, elements] = inserts[0];

  return index === pairs.length && index + elements.length === nextLength;
}

export function suffixUpdates(
  inserts: InsertOperation,
  identity: ContextDiffIdentity | undefined,
): Array<{ index: number; diff: ContextDiffNode }> {
  const [start, elements] = inserts[0];

  return elements.map((element, offset) => ({
    index: start + offset,
    diff: createAssignment(element, identity),
  }));
}

export function createArrayBranch(
  removed: number[],
  moves: MoveOperation,
  inserts: InsertOperation,
  updates: Array<{
    index: number;
    diff: ContextDiffNode;
  }>,
): ContextDiffBranch | undefined {
  if (
    removed.length === 0 &&
    moves.length === 0 &&
    inserts.length === 0 &&
    updates.length === 0
  ) {
    return undefined;
  }

  const node: ContextDiffBranch = {};

  if (removed.length > 0) {
    node.$remove = removed;
  }

  if (moves.length > 0) {
    node.$move = moves;
  }

  if (inserts.length > 0) {
    node.$insert = inserts;
  }

  for (const update of updates) {
    node[String(update.index)] = update.diff;
  }

  return node;
}
