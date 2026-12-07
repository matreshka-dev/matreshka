import type { DialogBackdropConfig } from "@matreshka/client-bff-protocol/types/dialog-backdrop-config";
import type { ServerComponentInteraction } from "@matreshka/client-bff-protocol/types/server-component-interaction";
import type { AnimateComponent } from "../../../core/actions/animate-component";
import type { DialogBackdropInitConfig } from "./dialog.types";

export function serializeLocalActions(
  actions: AnimateComponent | AnimateComponent[] | undefined,
): ServerComponentInteraction[] | undefined {
  if (!actions) {
    return undefined;
  }
  const list = Array.isArray(actions) ? actions : [actions];
  if (list.length === 0) {
    return undefined;
  }
  return list.map((action) => action.toJSON());
}

export function serializeDialogBackdrop(
  backdrop: DialogBackdropInitConfig | undefined,
): DialogBackdropConfig | undefined {
  if (!backdrop) {
    return undefined;
  }
  const onEnter = serializeLocalActions(backdrop.onEnter);
  const onLeave = serializeLocalActions(backdrop.onLeave);
  if (!onEnter && !onLeave) {
    return undefined;
  }
  return {
    ...(onEnter ? { onEnter } : {}),
    ...(onLeave ? { onLeave } : {}),
  };
}
