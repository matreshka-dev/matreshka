import {
  Componentable,
  ComponentTreeNode,
  MixedWithCallbacksArray,
} from "../../../core";
import {
  ComponentInitConfig,
  ComponentProperties,
  ServerComponentAction,
} from "../../base/component";
import type { Form } from "./form";

export type FormProperties = {
  content: ComponentTreeNode[];
} & ComponentProperties;

/**
 * Конфигурация инициализации для компонента Form.
 *
 * @property content Список вложенных компонентов.
 * @property onSubmit Действие, вызываемое при отправке формы.
 */
export type FormInitConfig<
  ComponentType extends Componentable = Form,
  PropertiesType extends FormProperties = FormProperties,
> = {
  content: MixedWithCallbacksArray<ComponentTreeNode>;
  onSubmit:
    | ServerComponentAction<ComponentType>
    | ServerComponentAction<ComponentType>[];
} & ComponentInitConfig<ComponentType, PropertiesType>;

export type DefaultInitConfigType = FormInitConfig<Form>;
