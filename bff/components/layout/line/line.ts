import { ServerComponentClass } from "@matreshka/client-bff-protocol/enums/server-component-class";
import { StandaloneComponent } from "../../../core";
import { Component } from "../../base/component";
import type {
  DefaultInitConfigType,
  LineInitConfig,
  LineProperties,
} from "./line.types";

export const line = (options: LineInitConfig<Line> = {}): Line =>
  new Line(options);

/**
 * Компонент-линия, отображающий горизонтальную или вертикальную линию.
 */
export class Line<
    InitConfigType extends LineInitConfig<any> = DefaultInitConfigType,
    PropertiesType extends LineProperties = LineProperties,
  >
  extends Component<InitConfigType, PropertiesType>
  implements StandaloneComponent
{
  protected initProperties(initValues: InitConfigType): PropertiesType {
    return {
      ...super.initProperties(initValues),
      size: initValues.size,
      radius: initValues.radius,
    };
  }

  /**
   * Возвращает флаг, указывающий, что компонент является самостоятельным.
   * @returns Всегда true.
   */
  standalone(): true {
    return true;
  }
  /**
   * Возвращает уникальный идентификатор класса компонента.
   *
   * @returns Строка с именем CSS-класса.
   */
  protected class(): ServerComponentClass {
    return ServerComponentClass.Line;
  }
}

export type { LineInitConfig, LineProperties } from "./line.types";
