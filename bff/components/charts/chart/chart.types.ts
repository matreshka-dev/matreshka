import { ChartType } from "@matreshka/client-bff-protocol/enums/chart-type";
import type { Componentable } from "../../../core/types/componentable";
import { ComponentInitConfig, ComponentProperties } from "../../base/component";
import type { Chart } from "./chart";

/**
 * Описание набора данных для графика.
 * @property label Название набора данных.
 * @property values Массив числовых значений.
 */
export type ChartDataset = {
  label: string;
} & { values: number[] };

/**
 * Свойства компонента графика.
 * @property type Тип графика.
 * @property colors Цвета, используемые в графике.
 */
export type ChartProperties = {
  type: ChartType;
  colors: `#${string}`[];
  labels: string[];
  datasets: ChartDataset[];
} & ComponentProperties;

/**
 * Конфигурация инициализации графика.
 * @property labels Подписи для значений, длина массива labels должна совпадать с длинной массива значений в datasets, иначе на график будет выведено только labels.length значений.
 * @property datasets Наборы данных.
 * @property colors Цвета графика в HEX-формате.
 */
export type ChartInitConfig<
  ComponentType extends Componentable = Chart,
  PropertiesType extends ChartProperties = ChartProperties,
> = {
  labels: string[];
  datasets: ChartDataset[];
  colors?: `#${string}`[];
} & ComponentInitConfig<ComponentType, PropertiesType>;

/**
 * Обязательные поля данных графика для фабрик: подписи и наборы.
 */
export type ChartDataInput = Pick<
  ChartInitConfig<Chart>,
  "labels" | "datasets"
>;

export type DefaultInitConfigType = ChartInitConfig<Chart>;
