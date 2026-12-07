import type { MoveOperation } from "@matreshka/client-bff-protocol/messages/bff-to-client/context/context-values-message";
import type { Pair } from "./types";

/**
 * Вычисляет минимальный набор перемещений.
 *
 * Индексы операций относятся к массиву после удаления
 * и применяются последовательно.
 */
export function detectMoves(pairs: Pair[]): MoveOperation | undefined {
  const afterRemove = pairs
    .slice()
    .sort((left, right) => left.oldIndex - right.oldIndex)
    .map((pair) => pair.oldIndex);

  const target = pairs
    .slice()
    .sort((left, right) => left.newIndex - right.newIndex)
    .map((pair) => pair.oldIndex);

  const lisMoves = movesByLis(afterRemove, target);
  const greedyMoves = movesByGreedy(afterRemove, target);

  const workable = [lisMoves, greedyMoves].filter((moves) =>
    sameOrder(simulateMoves(afterRemove, moves), target),
  );

  if (workable.length === 0) {
    return undefined;
  }

  workable.sort((left, right) => left.length - right.length);

  return workable[0];
}

export function movesByLis(source: number[], target: number[]): MoveOperation {
  if (source.length === 0) {
    return [];
  }

  const targetPos = new Map<number, number>();

  target.forEach((id, index) => {
    targetPos.set(id, index);
  });

  const ranks = source.map((id) => targetPos.get(id) ?? 0);

  const frozen = new Set(lisIndices(ranks).map((index) => source[index]));

  const items = source.slice();
  const moves: MoveOperation = [];

  for (const item of target) {
    if (frozen.has(item)) {
      continue;
    }

    const from = items.indexOf(item);
    const to = targetPos.get(item) ?? 0;

    if (from === to) {
      continue;
    }

    items.splice(from, 1);
    items.splice(to, 0, item);

    moves.push([from, to]);
  }

  return moves;
}

export function movesByGreedy(
  source: number[],
  target: number[],
): MoveOperation {
  const items = source.slice();
  const moves: MoveOperation = [];

  for (let index = 0; index < target.length; index++) {
    if (items[index] === target[index]) {
      continue;
    }

    const from = items.indexOf(target[index]);

    const [item] = items.splice(from, 1);

    items.splice(index, 0, item);

    moves.push([from, index]);
  }

  return moves;
}

export function simulateMoves(
  source: number[],
  moves: MoveOperation,
): number[] {
  const items = source.slice();

  for (const [from, to] of moves) {
    if (from < 0 || from >= items.length || to < 0 || to >= items.length) {
      return [];
    }

    const [item] = items.splice(from, 1);

    items.splice(to, 0, item);
  }

  return items;
}

export function sameOrder(left: number[], right: number[]): boolean {
  if (left.length !== right.length) {
    return false;
  }

  return left.every((item, index) => item === right[index]);
}

export function lisIndices(values: number[]): number[] {
  const tails: number[] = [];

  const previous = new Array<number>(values.length).fill(-1);

  for (let index = 0; index < values.length; index++) {
    let low = 0;
    let high = tails.length;

    while (low < high) {
      const mid = (low + high) >> 1;

      if (values[tails[mid]] < values[index]) {
        low = mid + 1;
      } else {
        high = mid;
      }
    }

    if (low > 0) {
      previous[index] = tails[low - 1];
    }

    if (low === tails.length) {
      tails.push(index);
    } else {
      tails[low] = index;
    }
  }

  const result: number[] = [];

  if (tails.length === 0) {
    return result;
  }

  for (
    let index = tails[tails.length - 1];
    index !== -1;
    index = previous[index]
  ) {
    result.push(index);
  }

  result.reverse();

  return result;
}
