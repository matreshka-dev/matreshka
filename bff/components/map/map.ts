import { ServerComponentClass } from "@matreshka/client-bff-protocol/enums/server-component-class";
import { type MapSetCenterMessage, createMapSetCenterMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/components/map/map-set-center-message';
import { type MapSetZoomMessage, createMapSetZoomMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/components/map/map-set-zoom-message';
import { type MapZoomInMessage, createMapZoomInMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/components/map/map-zoom-in-message';
import { type MapZoomOutMessage, createMapZoomOutMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/components/map/map-zoom-out-message';
import { normalizeFlexItem } from "@matreshka/client-bff-protocol/types/flex-item";
import type { MapConfig } from "@matreshka/client-bff-protocol/types/map-config";
import type { NestedItemBase } from "@matreshka/client-bff-protocol/types/nested-item-base";
import {
  Componentable,
  ComponentInstance,
  StandaloneComponent,
} from "../../core";
import type { ActionConfig } from "../../core/actions/action";
import {
  mapSetCenterLocal,
  mapSetZoomLocal,
  mapZoomInLocal,
  mapZoomOutLocal,
} from "../../core/actions/component-local-actions";
import { Component, ServerComponentAction } from "../base/component";
import {
  attachItemListsToHost,
  createItemListHostAdapter,
  createNestedItemsSlotState,
  wireNestedItemsHostLifecycle,
  type ItemListHostAdapter,
} from "../collections/item-list";
import { flattenNestedItems } from "../collections/item-list/flatten-nested-items";
import type { ItemList } from "../collections/item-list/item-list";
import type { ItemListHost } from "../collections/item-list/item-list-host";
import type {
  DefaultInitConfigType,
  MapInitConfig,
  MapMarker,
  MapMarkerEntry,
  MapProperties,
} from "./map.types";

export const map = (config: MapInitConfig<Map>): Map => new Map(config);

export class Map<
    InitConfigType extends MapInitConfig<any> = DefaultInitConfigType,
    PropertiesType extends MapProperties = MapProperties,
  >
  extends Component<InitConfigType, PropertiesType>
  implements StandaloneComponent, ItemListHost
{
  private readonly markersSlot = {
    slot: "",
    source: [] as MapMarkerEntry[],
    itemLists: [] as ItemList<any, MapMarker>[],
  };
  private readonly itemListHostAdapter!: ItemListHostAdapter<MapMarker>;

  readonly local = {
    setCenter: (
      center: {
        latitude: number;
        longitude: number;
        altitude?: number;
      },
      config?: ActionConfig,
    ) => mapSetCenterLocal(this, center, config),
    setZoom: (zoom: number, config?: ActionConfig) =>
      mapSetZoomLocal(this, zoom, config),
    zoomIn: (config?: ActionConfig) => mapZoomInLocal(this, config),
    zoomOut: (config?: ActionConfig) => mapZoomOutLocal(this, config),
  };

  setCenter(
    center: {
      latitude: number;
      longitude: number;
      altitude?: number;
    },
    instances?: ComponentInstance[],
  ) {
    return this.dispatchComponentCommand(
      instances,
      (target, actionScope) =>
        createMapSetCenterMessage(target, { ...center, actionScope }),
    );
  }

  setZoom(zoom: number, instances?: ComponentInstance[]) {
    return this.dispatchComponentCommand(
      instances,
      (target, actionScope) =>
        createMapSetZoomMessage(target, { zoom, actionScope }),
    );
  }

  zoomIn(instances?: ComponentInstance[]) {
    return this.dispatchComponentCommand(
      instances,
      (target, actionScope) => createMapZoomInMessage(target, { actionScope }),
    );
  }

  zoomOut(instances?: ComponentInstance[]) {
    return this.dispatchComponentCommand(
      instances,
      (target, actionScope) => createMapZoomOutMessage(target, { actionScope }),
    );
  }

  constructor(config: InitConfigType) {
    const markersSlot = createNestedItemsSlotState<MapMarker>(config.markers);
    wireNestedItemsHostLifecycle(config, markersSlot.itemLists);
    super(config);
    this.markersSlot.source = markersSlot.source;
    this.markersSlot.itemLists = markersSlot.itemLists;
    attachItemListsToHost(this, "markers", this.markersSlot);
    this.itemListHostAdapter = createItemListHostAdapter(
      () => this.instances,
      (slot) => (slot === "markers" ? this.markersSlot : undefined),
      "markers",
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
    return ServerComponentClass.Map;
  }

  standalone(): true {
    return true;
  }

  protected initProperties(initValues: InitConfigType): PropertiesType {
    return {
      ...super.initProperties(initValues),
      apiKey: initValues.apiKey,
      center: initValues.center,
      zoom: initValues.zoom ?? 17,
      flexItem: normalizeFlexItem(initValues.flexItem),
    };
  }

  protected serializeRuleOverrides(
    overrides: Partial<PropertiesType & { markers?: MapMarkerEntry[] }>,
  ): Record<string, unknown> {
    const out = super.serializeRuleOverrides(overrides);
    if (overrides.markers !== undefined) {
      const instance = this.createInstance();
      out.markers = flattenNestedItems(overrides.markers, instance);
    }
    if (overrides.flexItem !== undefined) {
      out.flexItem = normalizeFlexItem(overrides.flexItem);
    }
    return out;
  }

  serialize(instance?: ComponentInstance<this>): MapConfig {
    if (!instance) {
      instance = this.createInstance();
    }
    const result = super.serialize(instance);
    const markers = this.itemListHostAdapter.serializeSlot(instance);
    return {
      ...result,
      class: ServerComponentClass.Map,
      properties: this.buildPropertiesForClient({ markers }),
    };
  }
}

export { itemList } from "../collections/item-list";

export type {
  MapInitConfig,
  MapMarker,
  MapMarkerEntry,
  MapProperties,
} from "./map.types";
