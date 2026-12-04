import { animate } from "../actions/animate-component";
import { writeTextToClipboard } from "../actions/write-text-to-clipboard";

export type { ActionConfig } from "../actions/action";

export { DimensionalUnit } from "@matreshka/client-bff-protocol/enums/dimensional-unit";
export type { DimensionalValue } from "@matreshka/client-bff-protocol/types/dimensional-value";
export {
  animate,
  AnimationDirection,
  AnimationIterations,
  ComponentAnimationEffect,
  TimingFunction,
} from "../actions/animate-component";
export type {
  AnimateComponentConfig,
  ComponentAnimationEffects,
  DimensionalKeyframeStops,
  OpacityKeyframeStops,
  RotateKeyframeStops,
} from "../actions/animate-component";

/**
 * Глобальные локальные (client-only) действия Matreshka BFF.
 */
export const local = {
  animate,
  writeTextToClipboard,
} as const;
