import { Componentable, ComponentTreeNode } from "../../../core";
import {
  EntryComponentInitConfig,
  EntryComponentProperties,
} from "../../base/entry-component";
import type { Page } from "./page";

/**
 * Свойства страницы.
 *
 * @property content Массив компонент, составляющих содержимое страницы.
 * @property title Заголовок страницы, отображаемый в интерфейсе пользователя.
 * @property surface Страница рисует фон поверхности.
 */
export type PageProperties = {
  content: ComponentTreeNode[];
  title: string;
  surface?: boolean;
} & EntryComponentProperties;

/**
 * Конфигурация инициализации страницы.
 */
export type PageInitConfig<
  ComponentType extends Componentable = Page,
  PropertiesType extends PageProperties = PageProperties,
> = EntryComponentInitConfig<ComponentType, PropertiesType>;

export type DefaultInitConfigType = PageInitConfig<Page>;
