import { IframeAllow } from "@matreshka/client-bff-protocol/enums/iframe-allow";
import { Componentable } from "../../../core";
import {
  CompatibleOutputRef,
  OutputInitConfig,
  OutputProperties,
  StringOutputContextRef,
} from "../output-component";
import type { Iframe } from "./iframe";

/**
 * Свойства компонента вывода iframe.
 *
 * @property allow Список разрешённых возможностей для атрибута `allow` iframe.
 * @property ratio Соотношение сторон iframe через CSS `aspect-ratio`.
 */
export type IframeProperties = {
  allow?: IframeAllow[];
  ratio?: {
    value: number;
  };
} & OutputProperties;

/**
 * Конфигурация инициализации компонента вывода iframe.
 *
 * @property allow Список разрешённых возможностей для атрибута `allow` iframe.
 * @property ratio Соотношение сторон iframe через CSS `aspect-ratio`.
 */
export type IframeInitConfig<
  ComponentType extends Componentable = Iframe,
  RefType extends StringOutputContextRef = StringOutputContextRef,
  PropertiesType extends IframeProperties = IframeProperties,
> = {
  allow?: IframeAllow[];
  ratio?: {
    value: number;
  };
} & OutputInitConfig<string, ComponentType, RefType, PropertiesType>;

export type DefaultInitConfigType<RefType extends StringOutputContextRef> =
  IframeInitConfig<Iframe, RefType>;

export type IframeValueOrRef<RefType extends StringOutputContextRef> =
  | string
  | CompatibleOutputRef<string, RefType>;
