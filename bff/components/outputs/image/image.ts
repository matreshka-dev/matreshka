import { ServerComponentClass } from "@matreshka/client-bff-protocol/enums/server-component-class";
import { normalizeFlexItem } from "@matreshka/client-bff-protocol/types/flex-item";
import { ContextRef, StandaloneComponent } from "../../../core";
import {
  OutputComponent,
  StringOutputContextRef,
  outputValueRefToConfig,
} from "../output-component";
import type {
  DefaultInitConfigType,
  ImageInitConfig,
  ImageProperties,
  ImageValueOrRef,
} from "./image.types";

export { RatioMode } from "@matreshka/client-bff-protocol/enums/ratio-mode";

/** @deprecated Use RatioMode instead */
export { RatioMode as ImageMode } from "@matreshka/client-bff-protocol/enums/ratio-mode";

export function image<
  RefType extends StringOutputContextRef = StringOutputContextRef,
>(
  options: Omit<DefaultInitConfigType<RefType>, "value" | "ref">,
  valueOrRef: ImageValueOrRef<RefType>,
): Image<RefType>;

export function image<
  RefType extends StringOutputContextRef = StringOutputContextRef,
>(valueOrRef: ImageValueOrRef<RefType>): Image<RefType>;

export function image<
  RefType extends StringOutputContextRef = StringOutputContextRef,
>(config: ImageInitConfig<any, RefType>): Image<RefType>;

export function image<
  RefType extends StringOutputContextRef = StringOutputContextRef,
>(
  arg0:
    | ImageValueOrRef<RefType>
    | Omit<DefaultInitConfigType<RefType>, "value" | "ref">
    | ImageInitConfig<any, RefType>,
  arg1?: ImageValueOrRef<RefType>,
): Image<RefType> {
  if (arg1 !== undefined) {
    return new Image<RefType>(
      outputValueRefToConfig(
        arg1,
        arg0 as Omit<DefaultInitConfigType<RefType>, "value" | "ref">,
      ) as ImageInitConfig<any, RefType>,
    );
  }
  const single = arg0;
  if (typeof single === "string" || single instanceof ContextRef) {
    return new Image<RefType>(
      outputValueRefToConfig(single, {}) as ImageInitConfig<any, RefType>,
    );
  }
  return new Image<RefType>(single as ImageInitConfig<any, RefType>);
}

/**
 * Компонент для вывода изображения.
 */
export class Image<
    RefType extends StringOutputContextRef = StringOutputContextRef,
    PropertiesType extends ImageProperties = ImageProperties,
  >
  extends OutputComponent<DefaultInitConfigType<RefType>, PropertiesType>
  implements StandaloneComponent
{
  /**
   * Создает экземпляр изображения.
   * @param config Конфигурация инициализации изображения.
   */
  constructor(config: DefaultInitConfigType<RefType>) {
    super(config);
    if (config.onClick) {
      this.bindActions("click", config.onClick);
    }
  }

  protected class(): ServerComponentClass {
    return ServerComponentClass.Image;
  }

  /**
   * Инициализирует свойства компонента вывода изображения.
   *
   * @param initValues Конфигурация инициализации.
   * @returns Объект свойств компонента.
   */
  protected initProperties(
    initValues: DefaultInitConfigType<RefType>,
  ): PropertiesType {
    return {
      ...super.initProperties(initValues),
      ratio: initValues.ratio,
      radius: initValues.radius,
      flexItem: normalizeFlexItem(initValues.flexItem),
    };
  }

  protected serializeRuleOverrides(
    overrides: Partial<PropertiesType>,
  ): Record<string, unknown> {
    const out: Record<string, unknown> = { ...overrides };
    if (overrides.flexItem !== undefined) {
      out.flexItem = normalizeFlexItem(overrides.flexItem);
    }
    return out;
  }
}

export type { ImageInitConfig, ImageProperties } from "./image.types";
