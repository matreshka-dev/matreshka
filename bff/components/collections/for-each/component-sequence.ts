import type { ComponentTreeNode, ContextArrayValueRef } from "../../../core";
import { ForEach } from "./index";

export type ComponentSequence<
  DataType,
  T extends ComponentTreeNode = ComponentTreeNode,
> = (T | ForEach<ContextArrayValueRef<DataType>, T>)[];
