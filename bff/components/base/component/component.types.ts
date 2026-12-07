import { ColorRole } from "@matreshka/client-bff-protocol/enums/color-role";
import { TextAlign } from "@matreshka/client-bff-protocol/enums/text-align";
import { TextDecoration } from "@matreshka/client-bff-protocol/enums/text-decoration";
import { ColorToken } from "@matreshka/client-bff-protocol/types/color-token";
import type { FontStackToken } from "@matreshka/client-bff-protocol/types/fonts";
import type { GridItem } from "@matreshka/client-bff-protocol/types/grid-item";
import type { Overlay as ClientOverlayShape } from "@matreshka/client-bff-protocol/types/overlay";
import type { ServerComponentConfig } from "@matreshka/client-bff-protocol/types/server-component-config";
import { Componentable } from "../../../core";
import { LocalAction } from "../../../core/actions/local-action";
import { Condition } from "../../../core/conditions";
import { ServerAction, ServerActionHandler } from "../../actions/server-action";
import type { Overlay } from "../../overlay";
import type { Component } from "./component";

/**
 * @prop colors - Цветовые схемы для раскраски
 * @prop font - Stack token для сборки CSS-свойств шрифта
 * @prop scale - масштаб компонента
 * @prop textAlign - горизонтальное выравнивание текста компонента и его потомков
 * @prop textDecoration - оформление текста (подчёркивание, зачёркивание)
 * @prop gridItem - настройки размещения элемента, когда он находится внутри grid
 * @prop link - адрес перехода при клике на компонент
 */
export type ComponentProperties = {
  colors?: Partial<Record<ColorRole, string>>;
  font?: FontStackToken;
  scale?: number;
  textAlign?: TextAlign;
  textDecoration?: TextDecoration;
  /** Настройки размещения элемента, когда он находится внутри grid. */
  gridItem?: GridItem;
  /** Адрес перехода при клике на компонент. */
  link?: {
    value: string;
  };
  /** Наложения поверх компонента (якоря + вложенный component). */
  overlays?: Overlay[];
};

/** Оверлей в wire-конфиге (вложенный component уже сериализован). */
export type ClientSerializedOverlay = ClientOverlayShape<ServerComponentConfig>;

/** BFF-свойства компонента, подготовленные для клиента (overlays сериализованы). */
export type ClientSerializedProperties<P extends ComponentProperties> = Omit<
  P,
  "overlays"
> & {
  overlays?: ClientSerializedOverlay[];
};

/**
 * Переопределения в {@link ComponentInitConfig.rules}: те же поля, что у свойств
 * компонента, но в `colors` указываются {@link ColorToken} (строковые id клиент получает
 * после сериализации, см. {@link Component#resolveRuleOverridesForClient}).
 */
export type ComponentRuleOverrides<PropertiesType extends ComponentProperties> =
  Partial<Omit<PropertiesType, "colors">> & {
    colors?: Partial<Record<ColorRole, ColorToken>>;
  };

/**
 * @prop onShow - обработчики, которые должны выполниться при инициализации компонента на стороне клиента
 * @prop onHide - обработчики, которые должны выполниться при скрытии компонента на стороне клиента
 * @prop onMouseEnter - обработчики, которые должны выполниться при наведении курсора на компонент
 * @prop onMouseLeave - обработчики, которые должны выполниться при уходе курсора с компонента
 * @prop colors - Цветовые схемы для раскраски
 * @prop font - Stack token для сборки CSS-свойств шрифта
 * @prop scale - масштаб компонента
 * @prop textAlign - горизонтальное выравнивание текста компонента и его потомков
 * @prop textDecoration - оформление текста (подчёркивание, зачёркивание)
 * @prop gridItem - настройки размещения элемента, когда он находится внутри grid
 * @prop link - адрес перехода при клике на компонент
 * @prop conditions - условия, при выполнении которых компонент отобразится на клиенте
 * @prop rules - правила, при выполнении conditions значения из overrides переопределяют свойства компонента
 */
export type ComponentInitConfig<
  ComponentType extends Componentable,
  PropertiesType extends ComponentProperties = ComponentProperties,
> = {
  link?: {
    value: string;
  };
  onShow?:
    | ServerComponentAction<ComponentType>
    | ServerComponentAction<ComponentType>[];
  onHide?:
    | ServerComponentAction<ComponentType>
    | ServerComponentAction<ComponentType>[];
  onMouseEnter?:
    | ServerComponentAction<ComponentType>
    | ServerComponentAction<ComponentType>[];
  onMouseLeave?:
    | ServerComponentAction<ComponentType>
    | ServerComponentAction<ComponentType>[];
  colors?: Partial<Record<ColorRole, ColorToken>>;
  font?: FontStackToken;
  scale?: number;
  textAlign?: TextAlign;
  textDecoration?: TextDecoration;
  /** Настройки размещения элемента, когда он находится внутри grid. */
  gridItem?: GridItem;
  /** Наложения поверх компонента (`overlay(...)`). */
  overlays?: Overlay[];
  conditions?: Condition[] | (() => Condition[]);
  rules?: {
    conditions: [Condition, ...Condition[]];
    overrides: ComponentRuleOverrides<PropertiesType>;
  }[];
};

export type DefaultInitConfigType = ComponentInitConfig<
  Component,
  ComponentProperties
>;

/** Список доступных видов обработчиков, нужен чтобы не копировать в каждый компонент */
export type ServerComponentAction<
  ComponentType extends Componentable,
  PayloadType = unknown,
> =
  | ServerAction<ComponentType, PayloadType>
  | ServerActionHandler<ComponentType, PayloadType>
  | LocalAction;

export type ServerDestroyAction<ComponentType extends Componentable> =
  | ServerAction<ComponentType, undefined>
  | ServerActionHandler<ComponentType, undefined>;

export type ParsedServerComponentAction<
  ComponentType extends Componentable,
  PayloadType = unknown,
> = ServerAction<ComponentType, PayloadType> | LocalAction;

export type ParsedServerDestroyAction<ComponentType extends Componentable> =
  ServerAction<ComponentType, undefined>;

/**
 * @typeParam InitConfigType - Тип конфигурации, используемой в конструкторе компонента
 * @typeParam PropertiesType - Тип свойств компонента
 */
