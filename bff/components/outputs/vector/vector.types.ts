import { RatioMode } from "@matreshka/client-bff-protocol/enums/ratio-mode";
import { VectorMode } from "@matreshka/client-bff-protocol/enums/vector-mode";
import { type FlexItemSpec } from "@matreshka/client-bff-protocol/types/flex-item";
import { Componentable } from "../../../core";
import {
  CompatibleOutputRef,
  OutputInitConfig,
  OutputProperties,
  StringOutputContextRef,
} from "../output-component";
import type { Vector } from "./vector";

export type VectorValue = string;

/**
 * Свойства компонента вывода векторной графики.
 */
export type VectorProperties = {
  mode: VectorMode;
  flexItem?: FlexItemSpec;
  ratio?: {
    value: number;
    mode: RatioMode;
  };
} & OutputProperties;

/**
 * Конфигурация инициализации компонента вывода векторной графики.
 */
export type VectorInitConfig<
  ComponentType extends Componentable = Vector,
  RefType extends StringOutputContextRef = StringOutputContextRef,
  PropertiesType extends VectorProperties = VectorProperties,
> = {
  mode?: VectorMode;
  flexItem?: FlexItemSpec;
  ratio?: {
    value: number;
    mode: RatioMode;
  };
} & OutputInitConfig<VectorValue, ComponentType, RefType, PropertiesType>;

export type DefaultInitConfigType<RefType extends StringOutputContextRef> =
  VectorInitConfig<Vector, RefType>;

export type VectorValueOrRef<RefType extends StringOutputContextRef> =
  | VectorValue
  | CompatibleOutputRef<VectorValue, RefType>;
