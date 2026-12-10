import { ServerComponentClass } from "@matreshka/client-bff-protocol/enums/server-component-class";
import { type BoardSetCenterMessage, createBoardSetCenterMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/components/board/board-set-center-message';
import { type BoardSetZoomMessage, createBoardSetZoomMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/components/board/board-set-zoom-message';
import { type BoardZoomInMessage, createBoardZoomInMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/components/board/board-zoom-in-message';
import { type BoardZoomOutMessage, createBoardZoomOutMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/components/board/board-zoom-out-message';
import type {
  BoardConfig,
  BoardPoint,
} from "@matreshka/client-bff-protocol/types/board-config";
import { normalizeFlexItem } from "@matreshka/client-bff-protocol/types/flex-item";
import type { NestedItemBase } from "@matreshka/client-bff-protocol/types/nested-item-base";
import {
  Componentable,
  ComponentInstance,
  StandaloneComponent,
} from "../../../core";
import type { ActionConfig } from "../../../core/actions/action";
import {
  boardSetCenterLocal,
  boardSetZoomLocal,
  boardZoomInLocal,
  boardZoomOutLocal,
} from "../../../core/actions/component-local-actions";
import { Component, ServerComponentAction } from "../../base/component";
import {
  attachItemListsToHost,
  createItemListHostAdapter,
  createNestedItemsSlotState,
  wireNestedItemsHostLifecycle,
  type ItemListHostAdapter,
} from "../item-list";
import { flattenNestedItems } from "../item-list/flatten-nested-items";
import type { ItemList } from "../item-list/item-list";
import type { ItemListHost } from "../item-list/item-list-host";
import {
  DEFAULT_MAX_ZOOM,
  DEFAULT_MIN_ZOOM,
  DEFAULT_ZOOM,
  DEFAULT_ZOOM_STEP,
} from "./board.helpers";
import type {
  BoardInitConfig,
  BoardItem,
  BoardItemEntry,
  BoardProperties,
  DefaultInitConfigType,
} from "./board.types";

export const board = (config: BoardInitConfig<Board>): Board =>
  new Board(config);

export class Board<
    InitConfigType extends BoardInitConfig<any> = DefaultInitConfigType,
    PropertiesType extends BoardProperties = BoardProperties,
  >
  extends Component<InitConfigType, PropertiesType>
  implements StandaloneComponent, ItemListHost
{
  private readonly itemsSlot = {
    slot: "",
    source: [] as BoardItemEntry[],
    itemLists: [] as ItemList<any, BoardItem>[],
  };
  private readonly itemListHostAdapter!: ItemListHostAdapter<BoardItem>;

  readonly local = {
    setCenter: (center: BoardPoint, config?: ActionConfig) =>
      boardSetCenterLocal(this, center, config),
    setZoom: (zoom: number, config?: ActionConfig) =>
      boardSetZoomLocal(this, zoom, config),
    zoomIn: (config?: ActionConfig) => boardZoomInLocal(this, config),
    zoomOut: (config?: ActionConfig) => boardZoomOutLocal(this, config),
  };

  setCenter(center: BoardPoint, instances?: ComponentInstance[]) {
    return this.dispatchComponentCommand(
      instances,
      (target, actionScope) =>
        createBoardSetCenterMessage(target, { ...center, actionScope }),
    );
  }

  setZoom(zoom: number, instances?: ComponentInstance[]) {
    return this.dispatchComponentCommand(
      instances,
      (target, actionScope) =>
        createBoardSetZoomMessage(target, { zoom, actionScope }),
    );
  }

  zoomIn(instances?: ComponentInstance[]) {
    return this.dispatchComponentCommand(
      instances,
      (target, actionScope) => createBoardZoomInMessage(target, { actionScope }),
    );
  }

  zoomOut(instances?: ComponentInstance[]) {
    return this.dispatchComponentCommand(
      instances,
      (target, actionScope) => createBoardZoomOutMessage(target, { actionScope }),
    );
  }

  constructor(config: InitConfigType) {
    const itemsSlot = createNestedItemsSlotState<BoardItem>(config.items);
    wireNestedItemsHostLifecycle(config, itemsSlot.itemLists);
    super(config);
    this.itemsSlot.source = itemsSlot.source;
    this.itemsSlot.itemLists = itemsSlot.itemLists;
    attachItemListsToHost(this, "items", this.itemsSlot);
    this.itemListHostAdapter = createItemListHostAdapter(
      () => this.instances,
      (slot) => (slot === "items" ? this.itemsSlot : undefined),
      "items",
    );
    this.destroyInstance$.subscribe((released) => {
      this.itemListHostAdapter.releaseHostInstance(released);
    });
    if (config.onCenterChange) {
      const actions = config.onCenterChange as unknown as
        | ServerComponentAction<Componentable, unknown>
        | ServerComponentAction<Componentable, unknown>[];
      this.bindActions("center-change", actions);
    }
    if (config.onZoomChange) {
      const actions = config.onZoomChange as unknown as
        | ServerComponentAction<Componentable, unknown>
        | ServerComponentAction<Componentable, unknown>[];
      this.bindActions("zoom-change", actions);
    }
  }

  get hostInstances(): readonly ComponentInstance[] {
    return this.instances;
  }

  syncNestedItems(slot: string, items: NestedItemBase[]): void {
    this.itemListHostAdapter.syncNestedItems(slot, items);
  }

  resyncNestedSlot(slot: string): void {
    this.itemListHostAdapter.resyncNestedSlot(slot);
  }

  protected class(): ServerComponentClass {
    return ServerComponentClass.Board;
  }

  standalone(): true {
    return true;
  }

  protected initProperties(initValues: InitConfigType): PropertiesType {
    return {
      ...super.initProperties(initValues),
      center: initValues.center ?? { x: 0, y: 0 },
      zoom: initValues.zoom ?? DEFAULT_ZOOM,
      minZoom: initValues.minZoom ?? DEFAULT_MIN_ZOOM,
      maxZoom: initValues.maxZoom ?? DEFAULT_MAX_ZOOM,
      zoomStep: initValues.zoomStep ?? DEFAULT_ZOOM_STEP,
      flexItem: normalizeFlexItem(initValues.flexItem),
    };
  }

  protected serializeRuleOverrides(
    overrides: Partial<PropertiesType & { items?: BoardItemEntry[] }>,
  ): Record<string, unknown> {
    const out = super.serializeRuleOverrides(overrides);
    if (overrides.items !== undefined) {
      const instance = this.createInstance();
      out.items = flattenNestedItems(overrides.items, instance);
    }
    if (overrides.flexItem !== undefined) {
      out.flexItem = normalizeFlexItem(overrides.flexItem);
    }
    return out;
  }

  serialize(instance?: ComponentInstance<this>): BoardConfig {
    if (!instance) {
      instance = this.createInstance();
    }
    const result = super.serialize(instance);
    const items = this.itemListHostAdapter.serializeSlot(instance);
    return {
      ...result,
      class: ServerComponentClass.Board,
      properties: this.buildPropertiesForClient({
        items: items ?? [],
      }),
    };
  }
}

export { itemList } from "../item-list";

export type {
  BoardInitConfig,
  BoardItem,
  BoardItemEntry,
  BoardProperties,
} from "./board.types";
