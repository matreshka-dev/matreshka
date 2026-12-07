import type { BoardPoint } from "@matreshka/client-bff-protocol/types/board-config";
import { type FlexItemSpec } from "@matreshka/client-bff-protocol/types/flex-item";
import { Componentable, ComponentTreeNode } from "../../../core";
import {
  ComponentInitConfig,
  ComponentProperties,
  ServerComponentAction,
} from "../../base/component";
import type { ItemList } from "../item-list/item-list";
import type { Board } from "./board";

export type BoardItem = {
  position: BoardPoint;
  component: ComponentTreeNode;
};

export type BoardItemEntry = BoardItem | ItemList<any, BoardItem>;

export type BoardProperties = {
  center: BoardPoint;
  zoom: number;
  minZoom: number;
  maxZoom: number;
  zoomStep: number;
  flexItem?: FlexItemSpec;
} & ComponentProperties;

export type BoardInitConfig<
  ComponentType extends Componentable = Board,
  PropertiesType extends BoardProperties = BoardProperties,
> = {
  center?: BoardPoint;
  zoom?: number;
  minZoom?: number;
  maxZoom?: number;
  /** Шаг зума для колёсика, pinch и zoomIn/zoomOut (@panzoom/panzoom `step`). */
  zoomStep?: number;
  flexItem?: FlexItemSpec;
  items?: BoardItemEntry[];
  onCenterChange?:
    | ServerComponentAction<ComponentType, BoardPoint>
    | ServerComponentAction<ComponentType, BoardPoint>[];
  onZoomChange?:
    | ServerComponentAction<ComponentType, number>
    | ServerComponentAction<ComponentType, number>[];
} & ComponentInitConfig<ComponentType, PropertiesType>;

export type DefaultInitConfigType = BoardInitConfig<Board>;
