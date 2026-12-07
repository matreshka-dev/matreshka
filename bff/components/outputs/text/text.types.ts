import type { TextOutputProcessorConfig } from "@matreshka/client-bff-protocol/types/text-output-processor-config";
import { Componentable } from "../../../core";
import {
  CompatibleOutputRef,
  OutputInitConfig,
  OutputProperties,
  StringOutputContextRef,
} from "../output-component";
import type { Text } from "./text";

/**
 * Свойства компонента вывода текста.
 */
export type TextProperties = {
  /**
   * Максимальное количество строк, которое может занимать текст.
   * При переполнении текст обрезается с многоточием.
   */
  maxLines?: number;
  processors?: TextOutputProcessorConfig[];
} & OutputProperties;

/**
 * Конфигурация инициализации компонента вывода текста.
 *
 */
export type TextInitConfig<
  ComponentType extends Componentable = Text,
  RefType extends StringOutputContextRef = StringOutputContextRef,
  PropertiesType extends TextProperties = TextProperties,
> = {
  /**
   * Максимальное количество строк, которое может занимать текст.
   */
  maxLines?: number;
  processors?: TextOutputProcessorConfig[];
} & OutputInitConfig<string, ComponentType, RefType, PropertiesType>;

export type DefaultInitConfigType<RefType extends StringOutputContextRef> =
  TextInitConfig<Text, RefType>;

export type TextValueOrRef<RefType extends StringOutputContextRef> =
  | string
  | CompatibleOutputRef<string, RefType>;
