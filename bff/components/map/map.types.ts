import { MapMarkerHorizontalAnchor } from "@matreshka/client-bff-protocol/enums/map-marker-horizontal-anchor";
import { MapMarkerVerticalAnchor } from "@matreshka/client-bff-protocol/enums/map-marker-vertical-anchor";
import { type FlexItemSpec } from "@matreshka/client-bff-protocol/types/flex-item";
import { Componentable, ComponentTreeNode } from "../../core";
import {
  ComponentInitConfig,
  ComponentProperties,
  ServerComponentAction,
} from "../base/component";
import type { ItemList } from "../collections/item-list/item-list";
import type { Map } from "./map";

export type MapMarker = {
  coordinates: {
    latitude: number;
    longitude: number;
  };
  width: number;
  anchor?: {
    vertical?: MapMarkerVerticalAnchor;
    horizontal?: MapMarkerHorizontalAnchor;
  };
  component: ComponentTreeNode;
};

export type MapMarkerEntry = MapMarker | ItemList<any, MapMarker>;

export type MapProperties = {
  apiKey: string;
  center: {
    latitude: number;
    longitude: number;
    altitude?: number;
  };
  zoom: number;
  flexItem?: FlexItemSpec;
} & ComponentProperties;

export type MapInitConfig<
  ComponentType extends Componentable = Map,
  PropertiesType extends MapProperties = MapProperties,
> = {
  center: {
    latitude: number;
    longitude: number;
    altitude?: number;
  };
  apiKey: string;
  zoom?: number;
  flexItem?: FlexItemSpec;
  markers?: MapMarkerEntry[];
  onCenterChange?:
    | ServerComponentAction<
        ComponentType,
        { latitude: number; longitude: number; altitude?: number }
      >
    | ServerComponentAction<
        ComponentType,
        { latitude: number; longitude: number; altitude?: number }
      >[];
  onZoomChange?:
    | ServerComponentAction<ComponentType, number>
    | ServerComponentAction<ComponentType, number>[];
} & ComponentInitConfig<ComponentType, PropertiesType>;

export type DefaultInitConfigType = MapInitConfig<Map>;
