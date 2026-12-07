import type { ComponentTreeNode } from "../../../../core/types/component-tree-node";
import type { MixedWithCallbacksArray } from "../../../../core/types/mixed-with-callbacks-array";
import { StackInitConfig } from "../../stack";
import type { Button } from "./button";

/** Один элемент или массив — как раньше у поля `label` у кнопки. */
export type ButtonContentInput =
  | ComponentTreeNode
  | MixedWithCallbacksArray<ComponentTreeNode>;

export type ButtonInitConfig = Omit<
  StackInitConfig<Button>,
  "surface" | "direction" | "content"
> & {
  content: ButtonContentInput;
};
