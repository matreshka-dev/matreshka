import type { BoardPoint } from "@matreshka/client-bff-protocol/types/board-config";
import type { Componentable } from "../../types/componentable";
import type { ActionConfig } from "../action";
import { ComponentLocalAction } from "./base";

export class BoardSetCenterLocalAction extends ComponentLocalAction {
  constructor(
    component: Componentable,
    private readonly center: BoardPoint,
    config?: ActionConfig,
  ) {
    super(component, config);
  }

  class(): string {
    return "component-local-board-set-center";
  }

  payload(): object {
    return { ...this.targetPayload(), ...this.center };
  }
}

export function boardSetCenterLocal(
  component: Componentable,
  center: BoardPoint,
  config?: ActionConfig,
): BoardSetCenterLocalAction {
  return new BoardSetCenterLocalAction(component, center, config);
}

export class BoardSetZoomLocalAction extends ComponentLocalAction {
  constructor(
    component: Componentable,
    private readonly zoom: number,
    config?: ActionConfig,
  ) {
    super(component, config);
  }

  class(): string {
    return "component-local-board-set-zoom";
  }

  payload(): object {
    return { ...this.targetPayload(), zoom: this.zoom };
  }
}

export function boardSetZoomLocal(
  component: Componentable,
  zoom: number,
  config?: ActionConfig,
): BoardSetZoomLocalAction {
  return new BoardSetZoomLocalAction(component, zoom, config);
}

export class BoardZoomInLocalAction extends ComponentLocalAction {
  class(): string {
    return "component-local-board-zoom-in";
  }

  payload(): object {
    return this.targetPayload();
  }
}

export function boardZoomInLocal(
  component: Componentable,
  config?: ActionConfig,
): BoardZoomInLocalAction {
  return new BoardZoomInLocalAction(component, config);
}

export class BoardZoomOutLocalAction extends ComponentLocalAction {
  class(): string {
    return "component-local-board-zoom-out";
  }

  payload(): object {
    return this.targetPayload();
  }
}

export function boardZoomOutLocal(
  component: Componentable,
  config?: ActionConfig,
): BoardZoomOutLocalAction {
  return new BoardZoomOutLocalAction(component, config);
}
