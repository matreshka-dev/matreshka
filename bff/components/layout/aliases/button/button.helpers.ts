import type { ComponentTreeNode } from "../../../../core/types/component-tree-node";
import type { MixedWithCallbacksArray } from "../../../../core/types/mixed-with-callbacks-array";
import { StackCrossAxisAlign, StackMainAxisAlign } from "../../stack";
import type { ButtonContentInput } from "./button.types";

export const defaultButtonAlign = {
  main: StackMainAxisAlign.Center,
  cross: StackCrossAxisAlign.Center,
};

export function normalizeButtonContent(
  content: ButtonContentInput,
): MixedWithCallbacksArray<ComponentTreeNode> {
  return Array.isArray(content)
    ? content
    : ([content] as MixedWithCallbacksArray<ComponentTreeNode>);
}
