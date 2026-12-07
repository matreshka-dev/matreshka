import { GridColumnSize } from "@matreshka/client-bff-protocol/enums/grid-column-size";
import { GridTemplateColumns } from "@matreshka/client-bff-protocol/enums/grid-template-columns";
import { type FlexItemSpec } from "@matreshka/client-bff-protocol/types/flex-item";
import type { GridGap } from "@matreshka/client-bff-protocol/types/grid-gap";
import { Componentable, ComponentTreeNode } from "../../../core";
import { ComponentInitConfig, ComponentProperties } from "../../base/component";
import { ComponentSequence } from "../../collections/for-each/component-sequence";
import type { Grid } from "./grid";

export type GridTemplateColumnValue = number | { min: number; max: number };

export type GridTemplateColumnsValue =
  | GridTemplateColumns
  | GridTemplateColumnValue
  | (GridColumnSize | number | { min: number; max: number })[];

export type GridProperties = {
  content: ComponentSequence<unknown, ComponentTreeNode>;
  /**
   * Настройка столбцов: размер каждого столбца, либо {@link GridTemplateColumns.Subgrid}
   * для наследования дорожек родительской grid.
   */
  columns: GridTemplateColumnsValue;
  /**
   * Промежуток между строками и столбцами (число) либо отдельные значения через объект.
   */
  gap?: GridGap;
  /**
   * Поведение flex-item внутри родительского stack: `{ grow }`, `{ basis }` или явные поля.
   */
  flexItem?: FlexItemSpec;
  surface?: boolean;
  /**
   * Если true — клики проходят сквозь контейнер в оверлее (`pointer-events: none`).
   * Если false — контейнер ловит hit. Если не передано — на клиенте как `!surface`.
   */
  pointerTransparent?: boolean;
} & ComponentProperties;

/**
 * Конфигурация инициализации для компонента `Grid`.
 *
 * @property content Набор ячеек сетки.
 * @property columns Настройка столбцов, для каждого столбца указывается его размер либо числом, либо диапазоном. Значения больше единицы будут конвертированы в rem, а меньше единицы в fr (аналог CSS grid-template-columns)
 * @property gap Промежуток между элементами сетки: число или `{ row?, column? }`.
 * @property flexItem Поведение flex-item внутри родительского stack.
 * @property surface Фон контейнера
 * @property pointerTransparent Пропуск кликов сквозь контейнер в оверлее. Без поля — на клиенте как `!surface`.
 */
export type GridInitConfig<
  ComponentType extends Componentable = Grid,
  PropertiesType extends GridProperties = GridProperties,
> = {
  content: ComponentSequence<unknown, ComponentTreeNode>;
  columns: GridTemplateColumnsValue;
  gap?: GridGap;
  flexItem?: FlexItemSpec;
  surface?: boolean;
  pointerTransparent?: boolean;
} & ComponentInitConfig<ComponentType, PropertiesType>;

export type DefaultGridInitConfigType = GridInitConfig<Grid>;
