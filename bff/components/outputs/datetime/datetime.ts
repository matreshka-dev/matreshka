import { ServerComponentClass } from "@matreshka/client-bff-protocol/enums/server-component-class";
import { ContextRef, StandaloneComponent } from "../../../core";
import {
  OutputComponent,
  StringOutputContextRef,
  outputValueRefToConfig,
} from "../output-component";
import type {
  DatetimeInitConfig,
  DatetimeProperties,
  DatetimeValueOrRef,
  DefaultInitConfigType,
} from "./datetime.types";

export function datetime<
  RefType extends StringOutputContextRef = StringOutputContextRef,
>(
  options: Omit<DefaultInitConfigType<RefType>, "value" | "ref">,
  valueOrRef: DatetimeValueOrRef<RefType>,
): Datetime<RefType>;

export function datetime<
  RefType extends StringOutputContextRef = StringOutputContextRef,
>(valueOrRef: DatetimeValueOrRef<RefType>): Datetime<RefType>;

export function datetime<
  RefType extends StringOutputContextRef = StringOutputContextRef,
>(config: DatetimeInitConfig<Datetime, RefType>): Datetime<RefType>;

export function datetime<
  RefType extends StringOutputContextRef = StringOutputContextRef,
>(
  arg0:
    | DatetimeValueOrRef<RefType>
    | Omit<DefaultInitConfigType<RefType>, "value" | "ref">
    | DatetimeInitConfig<Datetime, RefType>,
  arg1?: DatetimeValueOrRef<RefType>,
): Datetime<RefType> {
  if (arg1 !== undefined) {
    return new Datetime<RefType>(
      outputValueRefToConfig(
        arg1,
        arg0 as Omit<DefaultInitConfigType<RefType>, "value" | "ref">,
      ) as DatetimeInitConfig<Datetime, RefType>,
    );
  }
  const single = arg0;
  if (typeof single === "string" || single instanceof ContextRef) {
    return new Datetime<RefType>(
      outputValueRefToConfig(single, {}) as DatetimeInitConfig<
        Datetime,
        RefType
      >,
    );
  }
  return new Datetime<RefType>(single as DatetimeInitConfig<Datetime, RefType>);
}

/**
 * Компонент вывода отформатированной даты и времени.
 *
 * Наследуется от {@link OutputComponent} и реализует {@link StandaloneComponent}.
 */
export class Datetime<
    RefType extends StringOutputContextRef = StringOutputContextRef,
    PropertiesType extends DatetimeProperties = DatetimeProperties,
  >
  extends OutputComponent<DefaultInitConfigType<RefType>, PropertiesType>
  implements StandaloneComponent
{
  constructor(config: DefaultInitConfigType<RefType>) {
    super(config);
  }

  /**
   * Возвращает идентификатор типа вывода.
   *
   * @returns Строка "datetime".
   */
  protected class(): ServerComponentClass {
    return ServerComponentClass.Datetime;
  }
  /**
   * Инициализирует свойства компонента на основе конфигурации.
   *
   * @param initValues Объект начальной конфигурации компонента.
   * @returns Свойства компонента с локалью и параметрами форматирования.
   */
  protected initProperties(
    initValues: DefaultInitConfigType<RefType>,
  ): PropertiesType {
    return {
      ...super.initProperties(initValues),
      locales: initValues.locales,
      options: initValues.options,
    };
  }
}

export type {
  DateTimeOptions,
  DatetimeInitConfig,
  DatetimeProperties,
} from "./datetime.types";
