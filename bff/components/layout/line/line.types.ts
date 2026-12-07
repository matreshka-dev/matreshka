import { Componentable } from "../../../core";
import {
  ComponentInitConfig as BaseComponentInitConfig,
  ComponentProperties,
} from "../../base/component";
import type { Line } from "./line";

/**
 * Свойства компонента Line.
 */
export type LineProperties = ComponentProperties & {
  /**
   * Толщина линии в пикселях (на клиенте преобразуется в rem).
   */
  size?: number;
  /**
   * Радиус скругления в пикселях (на клиенте преобразуется в rem).
   */
  radius?: number;
};

/**
 * Конфигурация инициализации для компонента Line.
 */
export type LineInitConfig<
  ComponentType extends Componentable = Line,
  PropertiesType extends LineProperties = LineProperties,
> = BaseComponentInitConfig<ComponentType, PropertiesType> & {
  size?: number;
  radius?: number;
};

export type DefaultInitConfigType = LineInitConfig<Line>;
