import { Action, ActionConfig } from "../../../core/actions/action";
import type { Componentable } from "../../../core/types/componentable";
import { isPromise, reportServerActionError } from "./server-action.helpers";
import type {
  ServerActionHandler,
  ServerActionProperties,
} from "./server-action.types";

/**
 * Серверное действие, выполняемое BFF при взаимодействии клиента с компонентом.
 */
export class ServerAction<
  ComponentType extends Componentable,
  PayloadType = undefined,
> extends Action {
  constructor(
    private readonly handler: ServerActionHandler<ComponentType, PayloadType>,
    config: ActionConfig = {},
  ) {
    super(config.conditions);
  }

  class(): string {
    return "server-interaction";
  }

  payload(): object {
    return {};
  }

  execute(
    properties: ServerActionProperties<ComponentType, PayloadType>,
  ): void {
    let result: void | Promise<void>;
    try {
      result = this.handler(properties);
    } catch (error) {
      reportServerActionError(error, properties.instance);
      return;
    }

    if (isPromise(result)) {
      void result.catch((error) =>
        reportServerActionError(error, properties.instance),
      );
    }
  }
}

export type {
  ServerActionHandler,
  ServerActionProperties,
} from "./server-action.types";
