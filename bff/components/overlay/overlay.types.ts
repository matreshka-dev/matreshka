import { ColorRole } from "@matreshka/client-bff-protocol/enums/color-role";
import type { ColorToken } from "@matreshka/client-bff-protocol/types/color-token";
import { OverlayAnchor } from "@matreshka/client-bff-protocol/types/overlay";
import type { ComponentTreeNode } from "../../core";
import { LocalAction } from "../../core/actions/local-action";
import { Condition } from "../../core/conditions";
import type { overlay } from "./overlay";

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
