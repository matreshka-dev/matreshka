import { ChartType } from "@matreshka/client-bff-protocol/enums/chart-type";
import { ServerComponentClass } from "@matreshka/client-bff-protocol/enums/server-component-class";
import { StandaloneComponent } from "../../../core/types/standalone-component";
import { Component } from "../../base/component";
import type {
  ChartInitConfig,
  ChartProperties,
  DefaultInitConfigType,
} from "./chart.types";

export { ChartType } from "@matreshka/client-bff-protocol/enums/chart-type";

/**
 * Абстрактный класс графика.
 * Определяет общее поведение графических компонентов.
 */
export abstract class Chart<
    InitConfigType extends ChartInitConfig<any> = DefaultInitConfigType,
    PropertiesType extends ChartProperties = ChartProperties,
  >
  extends Component<InitConfigType, PropertiesType>
  implements StandaloneComponent
{
  /**
   * Возвращает тип графика.
   */
  protected abstract type(): ChartType;

  /**
   * Возвращает признак, что компонент является самостоятельным.
   * @returns Всегда true.
   */
  standalone(): true {
    return true;
  }

  /**
   * Возвращает уникальный идентификатор класса компонента.
   * @returns Строка "chart".
   */
  protected class(): ServerComponentClass {
    return ServerComponentClass.Chart;
  }

  /**
   * Инициализирует свойства графика.
   * @param initValues Входные параметры конфигурации.
   * @returns Свойства графика.
   */
  protected initProperties(initValues: InitConfigType): PropertiesType {
    return {
      ...super.initProperties(initValues),
      type: this.type(),
      colors: initValues.colors ?? [],
      labels: initValues.labels,
      datasets: initValues.datasets,
    };
  }
}

export type {
  ChartDataInput,
  ChartDataset,
  ChartInitConfig,
  ChartProperties,
} from "./chart.types";
