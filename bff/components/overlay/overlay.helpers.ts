import { LocalAction } from "../../core/actions/local-action";

export function normalizeActions(
  actions: LocalAction | LocalAction[] | undefined,
): LocalAction[] {
  if (!actions) {
    return [];
  }
  return Array.isArray(actions) ? actions : [actions];
}
