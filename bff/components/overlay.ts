import { ColorRole } from "@matreshka/client-bff-protocol/enums/color-role";
import type { Overlay as WireOverlay } from "@matreshka/client-bff-protocol/types/overlay";
import { OverlayAnchor } from "@matreshka/client-bff-protocol/types/overlay";
import type { ColorToken } from "@matreshka/client-bff-protocol/types/color-token";
import type { ServerComponentConfig } from "@matreshka/client-bff-protocol/types/server-component-config";
import type { ServerComponentInteraction } from "@matreshka/client-bff-protocol/types/server-component-interaction";
import * as crypto from "node:crypto";
import type { ComponentTreeNode } from "../core";
import { LocalAction } from "../core/actions/local-action";
import { Condition } from "../core/conditions";
import { isComponentInstance } from "../core/types/component-tree-node";
import { resolvePartialColorsToIds } from "../core/utils/color-roles-to-ids";

export { OverlayAnchor };

/** Конфиг конструктора / фабрики {@link overlay}. */
export type OverlayInitConfig = {
  anchors: [OverlayAnchor, ...OverlayAnchor[]];
  component: ComponentTreeNode;
  priority?: number;
  /**
   * Класс `.surface` на host: рисует background/mask из CSS vars.
   * Для frosted chrome с BackdropBlur на host — вместе с {@link colors} Background.
   */
  surface?: boolean;
  /**
   * Color tokens на host (как у Component). Без `surface: true` фон host не рисуется.
   */
  colors?: Partial<Record<ColorRole, ColorToken>>;
  conditions?: Condition[] | (() => Condition[]);
  /**
   * Lifecycle слоя (host): local actions, в т.ч. `local.animate` с BackdropBlur/Opacity.
   * Полную событийную модель Component (onClick и т.п.) сюда не переносим.
   */
  onShow?: LocalAction | LocalAction[];
  onHide?: LocalAction | LocalAction[];
};

/**
 * Слой наложения: anchors + вложенный component, опционально conditions и show/hide на host.
 * Не наследник Component — отдельный дескриптор с собственным instance id.
 * В массивах `overlays` только экземпляры этого класса (`overlay(...)` / `new Overlay(...)`).
 */
export class Overlay {
  readonly id: string;
  readonly anchors: [OverlayAnchor, ...OverlayAnchor[]];
  readonly component: ComponentTreeNode;
  readonly priority: number | undefined;
  readonly surface: boolean | undefined;
  readonly colors: Partial<Record<ColorRole, ColorToken>> | undefined;

  private readonly conditionsConfig:
    | Condition[]
    | (() => Condition[])
    | undefined;
  private readonly showActions: LocalAction[];
  private readonly hideActions: LocalAction[];
  private instancePrefix = 0;

  constructor(config: OverlayInitConfig) {
    this.id = crypto.randomUUID();
    this.anchors = config.anchors;
    this.component = config.component;
    this.priority = config.priority;
    this.surface = config.surface;
    this.colors = config.colors;
    this.conditionsConfig = config.conditions;
    this.showActions = normalizeActions(config.onShow);
    this.hideActions = normalizeActions(config.onHide);
  }

  serialize(): WireOverlay<ServerComponentConfig> {
    const instanceId = `${this.id}-${this.instancePrefix}`;
    this.instancePrefix++;

    const component = isComponentInstance(this.component)
      ? this.component.serialize()
      : this.component.serialize();

    const result: WireOverlay<ServerComponentConfig> = {
      id: instanceId,
      anchors: this.anchors,
      component,
    };

    if (this.priority !== undefined) {
      result.priority = this.priority;
    }

    if (this.surface === true) {
      result.surface = true;
    }

    if (this.colors !== undefined) {
      const colors = resolvePartialColorsToIds(this.colors);
      if (Object.keys(colors).length > 0) {
        result.colors = colors;
      }
    }

    const conditions = this.resolveConditions();
    if (conditions.length > 0) {
      result.conditions = conditions.map((condition) => condition.toJSON());
    }

    const interactions = this.serializeInteractions();
    if (interactions) {
      result.interactions = interactions;
    }

    return result;
  }

  private resolveConditions(): Condition[] {
    if (!this.conditionsConfig) {
      return [];
    }
    return Array.isArray(this.conditionsConfig)
      ? this.conditionsConfig
      : this.conditionsConfig();
  }

  private serializeInteractions():
    | WireOverlay<ServerComponentConfig>["interactions"]
    | undefined {
    const show = this.showActions.map((action) => action.toJSON());
    const hide = this.hideActions.map((action) => action.toJSON());
    if (show.length === 0 && hide.length === 0) {
      return undefined;
    }
    const interactions: NonNullable<
      WireOverlay<ServerComponentConfig>["interactions"]
    > = {};
    if (show.length > 0) {
      interactions.show = show as ServerComponentInteraction[];
    }
    if (hide.length > 0) {
      interactions.hide = hide as ServerComponentInteraction[];
    }
    return interactions;
  }
}

/** Функциональная форма {@link Overlay}. */
export function overlay(config: OverlayInitConfig): Overlay {
  return new Overlay(config);
}

function normalizeActions(
  actions: LocalAction | LocalAction[] | undefined,
): LocalAction[] {
  if (!actions) {
    return [];
  }
  return Array.isArray(actions) ? actions : [actions];
}
