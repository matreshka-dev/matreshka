import type { ContextDiffNode } from "@matreshka/client-bff-protocol/messages/bff-to-client/context/context-values-message";
import type { Json } from "@matreshka/client-bff-protocol/types/json";

/** Сравнение элементов массива. По умолчанию — уникальный id, затем глубокое равенство. */
export type ContextDiffIdentity = (previous: Json, next: Json) => boolean;

export type Pair = {
  oldIndex: number;
  newIndex: number;
};

export type DiffCandidate = {
  diff: ContextDiffNode;
  size: number;
  priority: number;
  order: number;
};
