import {
  Componentable,
  ComponentTreeNode,
  MixedWithCallbacksArray,
} from "../../../core";
import { ComponentInitConfig, ComponentProperties } from "../../base/component";
import type { Container } from "./container";

export type ContainerProperties = {
  content: ComponentTreeNode[];
} & ComponentProperties;

/**
 * Конфигурация инициализации для компонента Container.
 *
 * @template T Тип вложенных компонентов.
 * @property content Массив вложенных компонентов.
 */
export type ContainerInitConfig<
  ContentType extends ComponentTreeNode = ComponentTreeNode,
  ComponentType extends Componentable = Container,
  PropertiesType extends ContainerProperties = ContainerProperties,
> = {
  content: MixedWithCallbacksArray<ContentType>;
} & ComponentInitConfig<ComponentType, PropertiesType>;

export type DefaultInitConfigType<
  ContentType extends ComponentTreeNode = ComponentTreeNode,
> = ContainerInitConfig<ContentType, Container>;
