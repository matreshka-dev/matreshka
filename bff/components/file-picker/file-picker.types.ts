import {
  Componentable,
  ComponentTreeNode,
  MixedWithCallbacksArray,
} from "../../core";
import { LocalFile } from "../../platforms/services/local-file";
import { ComponentInitConfig, ComponentProperties } from "../base/component";
import type { FilePicker } from "./file-picker";

/**
 * Свойства компонента выбора файла.
 */
export type FilePickerProperties = {
  multiple: boolean;
  content: ComponentTreeNode[];
  accept?: string;
} & ComponentProperties;

/**
 * Конфигурация инициализации компонента выбора файла.
 */
export type FilePickerInitConfig<
  ComponentType extends Componentable = FilePicker,
  PropertiesType extends FilePickerProperties = FilePickerProperties,
> = {
  multiple: boolean;
  content: MixedWithCallbacksArray<ComponentTreeNode>;
  accept?: string;
  onSelect?: (files: LocalFile[]) => void;
} & ComponentInitConfig<ComponentType, PropertiesType>;

export type DefaultInitConfigType = FilePickerInitConfig<FilePicker>;
