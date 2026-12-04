import { ColorRole } from "../enums/color-role";
import type { Condition } from "./condition";
import type { ServerComponentInteraction } from "./server-component-interaction";

export enum OverlayAnchor {
  // vertical
  Top = "top",
  Middle = "middle",
  Bottom = "bottom",
  // horizontal
  Start = "start",
  Center = "center",
  End = "end",
}

/** Default порядок overlay в before/after bucket, если `priority` не задан. */
export const OVERLAY_DEFAULT_PRIORITY = 500;

export type Overlay<TComponent> = {
  /** Instance id слоя (track, view-transition, target local animate на host). */
  id: string;
  /**
   * Якоря позиционирования оверлея внутри контейнера.
   *
   * Правила:
   * - Можно задать несколько якорей.
   * - Должен быть задан хотя бы один якорь.
   * - Если заданы оба краевых якоря по оси (top+bottom или start+end), middle/center по этой оси теряют смысл.
   */
  anchors: [OverlayAnchor, ...OverlayAnchor[]];
  component: TComponent;
  /**
   * Порядок внутри before/after bucket (см. overlay-dom-order) и CSS `z-index` на клиенте.
   * Меньше — раньше в DOM и ниже по слою. Default {@link OVERLAY_DEFAULT_PRIORITY}.
   * Не переносит overlay в другой bucket.
   */
  priority?: number;
  /**
   * Класс `.surface` на host: рисует `background` / `mask-image` из CSS vars ролей.
   * Для frosted chrome с `BackdropBlur` на host нужен вместе с {@link colors} Background.
   */
  surface?: boolean;
  /**
   * Color token id по ролям на host (как у Component.properties.colors).
   * Без `surface: true` фон host не рисуется — vars только наследуются детям.
   */
  colors?: Partial<Record<ColorRole, string>>;
  /** Условия показа слоя (host), не вложенного component. */
  conditions?: Condition[];
  /**
   * Lifecycle слоя: сейчас только `show` / `hide`
   * (local animate и пр. на host `div.overlay`).
   */
  interactions?: Partial<Record<"show" | "hide", ServerComponentInteraction[]>>;
};
