import type { ContextDiffNode } from "@matreshka/client-bff-protocol/messages/bff-to-client/context/context-values-message";
import type { Json } from "@matreshka/client-bff-protocol/types/json";
import { applyContextDiff } from "@matreshka/shared/utils/objects-diff";
import { deepEqual, isJsonPrimitive } from "./json-utils";
import type { DiffCandidate } from "./types";

export function toCandidate(
  diff: ContextDiffNode,
  order: number,
): DiffCandidate {
  return {
    diff,
    size: serializedSize(diff),
    priority: priorityOf(diff),
    order,
  };
}

export function selectBestCandidate(
  candidates: DiffCandidate[],
): DiffCandidate {
  return candidates.sort((left, right) => {
    if (left.size !== right.size) {
      return left.size - right.size;
    }

    if (left.priority !== right.priority) {
      return left.priority - right.priority;
    }

    return left.order - right.order;
  })[0];
}

export function priorityOf(diff: ContextDiffNode): number {
  if (isJsonPrimitive(diff)) {
    return 3;
  }

  if (Array.isArray(diff)) {
    return 1;
  }

  if (Object.prototype.hasOwnProperty.call(diff, "$set")) {
    return 3;
  }

  if (
    diff.$remove !== undefined ||
    diff.$move !== undefined ||
    diff.$insert !== undefined
  ) {
    return 2;
  }

  return 1;
}

export function serializedSize(value: ContextDiffNode): number {
  return Buffer.byteLength(JSON.stringify(value), "utf8");
}

export function verifyDiff(
  previous: Json,
  next: Json,
  diff: ContextDiffNode,
): boolean {
  return deepEqual(applyContextDiff(previous, diff), next);
}
