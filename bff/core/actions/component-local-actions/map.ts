import type { Componentable } from "../../types/componentable";
import type { ActionConfig } from "../action";
import { ComponentLocalAction } from "./base";

export class MapSetCenterLocalAction extends ComponentLocalAction {
  constructor(
    component: Componentable,
    private readonly center: {
      latitude: number;
      longitude: number;
      altitude?: number;
    },
    config?: ActionConfig,
  ) {
    super(component, config);
  }

  class(): string {
    return "component-local-map-set-center";
  }

  payload(): object {
    return { ...this.targetPayload(), ...this.center };
  }
}

export function mapSetCenterLocal(
  component: Componentable,
  center: {
    latitude: number;
    longitude: number;
    altitude?: number;
  },
  config?: ActionConfig,
): MapSetCenterLocalAction {
  return new MapSetCenterLocalAction(component, center, config);
}

export class MapSetZoomLocalAction extends ComponentLocalAction {
  constructor(
    component: Componentable,
    private readonly zoom: number,
    config?: ActionConfig,
  ) {
    super(component, config);
  }

  class(): string {
    return "component-local-map-set-zoom";
  }

  payload(): object {
    return { ...this.targetPayload(), zoom: this.zoom };
  }
}

export function mapSetZoomLocal(
  component: Componentable,
  zoom: number,
  config?: ActionConfig,
): MapSetZoomLocalAction {
  return new MapSetZoomLocalAction(component, zoom, config);
}

export class MapZoomInLocalAction extends ComponentLocalAction {
  class(): string {
    return "component-local-map-zoom-in";
  }

  payload(): object {
    return this.targetPayload();
  }
}

export function mapZoomInLocal(
  component: Componentable,
  config?: ActionConfig,
): MapZoomInLocalAction {
  return new MapZoomInLocalAction(component, config);
}

export class MapZoomOutLocalAction extends ComponentLocalAction {
  class(): string {
    return "component-local-map-zoom-out";
  }

  payload(): object {
    return this.targetPayload();
  }
}

export function mapZoomOutLocal(
  component: Componentable,
  config?: ActionConfig,
): MapZoomOutLocalAction {
  return new MapZoomOutLocalAction(component, config);
}
