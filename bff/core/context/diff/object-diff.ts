import type {
  ContextDiffBranch,
  ContextDiffNode,
} from "@matreshka/client-bff-protocol/messages/bff-to-client/context/context-values-message";
import type { Json } from "@matreshka/client-bff-protocol/types/json";
import { createAssignment, createNodeDiff } from "./index";
import { deepEqual, isReservedKey, uniqueKeys } from "./json-utils";
import type { ContextDiffIdentity } from "./types";

/**
 * Создаёт частичное обновление объекта.
 *
 * $remove содержит имена непосредственно удаляемых свойств.
 * Остальные свойства содержат дочерние diff.
 */
export function createObjectCandidate(
  previous: Record<string, Json>,
  next: Record<string, Json>,
  identity: ContextDiffIdentity | undefined,
): ContextDiffBranch | undefined {
  const remove: string[] = [];
  const children = new Map<string, ContextDiffNode>();

  for (const key of uniqueKeys(previous, next).sort()) {
    const inPrevious = Object.prototype.hasOwnProperty.call(previous, key);
    const inNext = Object.prototype.hasOwnProperty.call(next, key);

    if (inPrevious && !inNext) {
      remove.push(key);
      continue;
    }

    if (!inPrevious && inNext) {
      if (isReservedKey(key)) {
        return undefined;
      }

      children.set(key, createAssignment(next[key], identity));
      continue;
    }

    if (deepEqual(previous[key], next[key])) {
      continue;
    }

    if (isReservedKey(key)) {
      return undefined;
    }

    const child = createNodeDiff(previous[key], next[key], identity);

    if (child !== undefined) {
      children.set(key, child);
    }
  }

  if (remove.length === 0 && children.size === 0) {
    return undefined;
  }

  const node: ContextDiffBranch = {};

  if (remove.length > 0) {
    node.$remove = remove;
  }

  for (const key of [...children.keys()].sort()) {
    node[key] = children.get(key);
  }

  return node;
}
