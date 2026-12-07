import type {
  ContextDiffBranch,
  ContextDiffNode,
} from "@matreshka/client-bff-protocol/messages/bff-to-client/context/context-values-message";
import type { Json } from "@matreshka/client-bff-protocol/types/json";
import { createArrayCandidates } from "./array-diff";
import { selectBestCandidate, toCandidate, verifyDiff } from "./candidates";
import {
  deepEqual,
  isJsonPrimitive,
  isPlainObject,
  toJsonData,
} from "./json-utils";
import { createObjectCandidate } from "./object-diff";
import type { ContextDiffIdentity, DiffCandidate } from "./types";

/**
 * Partial tree между двумя JSON-значениями.
 *
 * undefined — изменений нет.
 *
 * Входные значения не мутируются.
 */
export function createContextDiff(
  previous: Json,
  next: Json,
  identity?: ContextDiffIdentity,
): ContextDiffNode | undefined {
  return createNodeDiff(toJsonData(previous), toJsonData(next), identity);
}

/**
 * Создаёт diff для одного узла.
 *
 * Генерирует несколько допустимых вариантов и выбирает
 * наиболее компактный по размеру JSON.
 */
export function createNodeDiff(
  previous: Json,
  next: Json,
  identity: ContextDiffIdentity | undefined,
): ContextDiffNode | undefined {
  if (deepEqual(previous, next)) {
    return undefined;
  }

  const candidates: DiffCandidate[] = [toCandidate(createSetNode(next), 2)];

  if (isPlainObject(previous) && isPlainObject(next)) {
    const partial = createObjectCandidate(previous, next, identity);

    if (partial && verifyDiff(previous, next, partial)) {
      candidates.push(toCandidate(partial, 0));
    }
  }

  if (Array.isArray(previous) && Array.isArray(next)) {
    for (const partial of createArrayCandidates(previous, next, identity)) {
      if (verifyDiff(previous, next, partial)) {
        candidates.push(toCandidate(partial, 0));
      }
    }
  }

  return selectBestCandidate(candidates).diff;
}

/**
 * Создаёт представление полной замены узла.
 *
 * Примитивы передаются непосредственно.
 * Массивы и полная замена объекта требуют явного $set:
 * массив в partial tree обновляет элементы по позиции.
 */
export function createSetNode(next: Json): ContextDiffNode {
  if (isJsonPrimitive(next)) {
    return next;
  }

  return { $set: structuredClone(next) };
}

/**
 * Запись нового значения.
 *
 * Новый объект — частичное дерево свойств от пустого объекта,
 * если оно короче $set. Пустой объект и массив остаются $set.
 */
export function createAssignment(
  next: Json,
  identity: ContextDiffIdentity | undefined,
): ContextDiffNode {
  if (!isPlainObject(next)) {
    return createSetNode(next);
  }

  return createNodeDiff({}, next, identity) ?? createSetNode(next);
}

export function isContextDiffBranch(
  diff: ContextDiffNode,
): diff is ContextDiffBranch {
  return isPlainObject(diff);
}

export function isEmptyContextDiff(diff: ContextDiffNode | undefined): boolean {
  if (diff === undefined) {
    return true;
  }

  if (Array.isArray(diff)) {
    return diff.length === 0;
  }

  if (isPlainObject(diff)) {
    return Object.keys(diff).length === 0;
  }

  return false;
}
