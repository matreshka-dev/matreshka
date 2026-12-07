import { ServerComponentClass } from "@matreshka/client-bff-protocol/enums/server-component-class";
import { ContextRef } from "../../../core";
import {
  OutputComponent,
  StringOutputContextRef,
  outputValueRefToConfig,
} from "../output-component";
import type {
  DefaultInitConfigType,
  IframeInitConfig,
  IframeProperties,
  IframeValueOrRef,
} from "./iframe.types";

export { IframeAllow } from "@matreshka/client-bff-protocol/enums/iframe-allow";

export function iframe<
  RefType extends StringOutputContextRef = StringOutputContextRef,
>(
  options: Omit<DefaultInitConfigType<RefType>, "value" | "ref">,
  valueOrRef: IframeValueOrRef<RefType>,
): Iframe<RefType>;

export function iframe<
  RefType extends StringOutputContextRef = StringOutputContextRef,
>(valueOrRef: IframeValueOrRef<RefType>): Iframe<RefType>;

export function iframe<
  RefType extends StringOutputContextRef = StringOutputContextRef,
>(config: IframeInitConfig<Iframe, RefType>): Iframe<RefType>;

export function iframe<
  RefType extends StringOutputContextRef = StringOutputContextRef,
>(
  arg0:
    | IframeValueOrRef<RefType>
    | Omit<DefaultInitConfigType<RefType>, "value" | "ref">
    | IframeInitConfig<Iframe, RefType>,
  arg1?: IframeValueOrRef<RefType>,
): Iframe<RefType> {
  if (arg1 !== undefined) {
    return new Iframe<RefType>(
      outputValueRefToConfig(
        arg1,
        arg0 as Omit<DefaultInitConfigType<RefType>, "value" | "ref">,
      ) as IframeInitConfig<Iframe, RefType>,
    );
  }
  const single = arg0;
  if (typeof single === "string" || single instanceof ContextRef) {
    return new Iframe<RefType>(
      outputValueRefToConfig(single, {}) as IframeInitConfig<Iframe, RefType>,
    );
  }
  return new Iframe<RefType>(single as IframeInitConfig<Iframe, RefType>);
}

/**
 * Компонент вывода iframe.
 */
export class Iframe<
  RefType extends StringOutputContextRef = StringOutputContextRef,
  PropertiesType extends IframeProperties = IframeProperties,
> extends OutputComponent<DefaultInitConfigType<RefType>, PropertiesType> {
  constructor(config: DefaultInitConfigType<RefType>) {
    super(config);
  }

  protected class(): ServerComponentClass {
    return ServerComponentClass.Iframe;
  }

  /**
   * Инициализирует свойства компонента на основе конфигурации.
   *
   * @param initValues Объект конфигурации инициализации.
   * @returns Объект свойств компонента.
   */
  protected initProperties(
    initValues: DefaultInitConfigType<RefType>,
  ): PropertiesType {
    return {
      ...super.initProperties(initValues),
      allow: initValues.allow,
      ratio: initValues.ratio,
    };
  }
}

export type { IframeInitConfig, IframeProperties } from "./iframe.types";
