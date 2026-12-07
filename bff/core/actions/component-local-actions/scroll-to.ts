import { ScrollToPosition } from "@matreshka/client-bff-protocol/enums/scroll-to-position";
import type { Componentable } from "../../types/componentable";
import type { ActionConfig } from "../action";
import { ComponentLocalAction } from "./base";

export class ScrollToLocalAction extends ComponentLocalAction {
  constructor(
    component: Componentable,
    private readonly value: number | ScrollToPosition,
    private readonly smooth: boolean,
    config?: ActionConfig,
  ) {
    super(component, config);
  }

  class(): string {
    return "component-local-stack-scroll-to";
  }

  payload(): object {
    return {
      ...this.targetPayload(),
      value: this.value,
      smooth: this.smooth,
    };
  }
}

export function scrollToLocal(
  component: Componentable,
  value: number | ScrollToPosition,
  smooth = false,
  config?: ActionConfig,
): ScrollToLocalAction {
  return new ScrollToLocalAction(component, value, smooth, config);
}
