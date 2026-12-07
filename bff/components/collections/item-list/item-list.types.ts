import type { ServerComponentConfig } from "@matreshka/client-bff-protocol/types/server-component-config";
import { ComponentInstance } from "../../../core";
import { type NestedItemTreeNode } from "./types";

export type SerializedItemListItem<ItemType extends NestedItemTreeNode> = Omit<
  ItemType,
  "component"
> & {
  id: string;
  component: ServerComponentConfig;
};

/** Уже отданный клиенту элемент: повторная сериализация создала бы новый instance id. */
export type SerializedItemSlot<ItemType extends NestedItemTreeNode> = {
  item: SerializedItemListItem<ItemType>;
  instances: ComponentInstance[];
};

/** Per-instance кэш сгенерированных элементов и уже отданных конфигов. */
export type ItemListInstanceState<ItemType extends NestedItemTreeNode> = {
  itemsCache: Map<string, NestedItemTreeNode>;
  serializedById: Map<string, SerializedItemSlot<ItemType>>;
};
