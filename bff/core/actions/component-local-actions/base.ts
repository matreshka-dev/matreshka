import type { Componentable } from "../../types/componentable";
import type { ActionConfig } from "../action";
import { LocalAction } from "../local-action";

export abstract class ComponentLocalAction extends LocalAction {
  constructor(
    protected readonly component: Componentable,
    config: ActionConfig = {},
  ) {
    super(config.conditions);
  }

  protected targetPayload(): { target: string } {
    return { target: this.component.id };
  }
}
