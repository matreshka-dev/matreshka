import { ServerComponentClass } from "@matreshka/client-bff-protocol/enums/server-component-class";
import { StandaloneComponent } from "../../../core";
import {
  OutputComponent,
  StringOutputContextRef,
  outputValueRefToConfig,
} from "../output-component";
import type {
  DefaultInitConfigType,
  IconInitConfig,
  IconProperties,
  IconValueOrRef,
} from "./icon.types";

export function icon<
  RefType extends StringOutputContextRef = StringOutputContextRef,
>(
  options: Omit<DefaultInitConfigType<RefType>, "value" | "ref">,
  valueOrRef: IconValueOrRef<RefType>,
): Icon<RefType>;

export function icon<
  RefType extends StringOutputContextRef = StringOutputContextRef,
>(config: IconInitConfig<Icon, RefType>): Icon<RefType>;

export function icon<
  RefType extends StringOutputContextRef = StringOutputContextRef,
>(
  arg0:
    | Omit<DefaultInitConfigType<RefType>, "value" | "ref">
    | IconInitConfig<Icon, RefType>,
  arg1?: IconValueOrRef<RefType>,
): Icon<RefType> {
  if (arg1 !== undefined) {
    return new Icon<RefType>(
      outputValueRefToConfig(
        arg1,
        arg0 as Omit<DefaultInitConfigType<RefType>, "value" | "ref">,
      ) as IconInitConfig<Icon, RefType>,
    );
  }
  return new Icon<RefType>(arg0 as IconInitConfig<Icon, RefType>);
}

/**
 * Компонент для отображения иконки.
 *
 * Наследуется от {@link OutputComponent}.
 */
export class Icon<
    RefType extends StringOutputContextRef = StringOutputContextRef,
    PropertiesType extends IconProperties = IconProperties,
  >
  extends OutputComponent<DefaultInitConfigType<RefType>, PropertiesType>
  implements StandaloneComponent
{
  constructor(config: DefaultInitConfigType<RefType>) {
    super(config);
  }

  protected class(): ServerComponentClass {
    return ServerComponentClass.Icon;
  }
  /**
   * Инициализирует свойства компонента вывода иконки.
   *
   * @param initValues Конфигурация инициализации.
   * @returns Объект свойств компонента.
   */
  protected initProperties(
    initValues: DefaultInitConfigType<RefType>,
  ): PropertiesType {
    return {
      ...super.initProperties(initValues),
      size: initValues.size,
    };
  }
}

export type { IconInitConfig, IconProperties } from "./icon.types";
