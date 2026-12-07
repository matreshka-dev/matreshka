import {
  Componentable,
  ComponentTreeNode,
  MixedWithCallbacksArray,
} from "../../../core";
import {
  EntryComponentInitConfig,
  EntryComponentProperties,
} from "../../base/entry-component";
import { PopoverPositionArea } from "../../enum/popover-position-area";
import type { Popover } from "./popover";

export type PopoverProperties = {
  content: ComponentTreeNode[];
  positionArea?: PopoverPositionArea;
  size?: number;
} & EntryComponentProperties;

/**
 * Конфигурация инициализации для компонента Popover.
 *
 * @property content Список вложенных компонентов.
 * @property positionArea Привязка к якорю через CSS Anchor Positioning (`position-area`).
 *  Если не задано, позиция определяется только поведением Popover API в браузере.
 */
export type PopoverInitConfig<
  ComponentType extends Componentable = Popover,
  PropertiesType extends PopoverProperties = PopoverProperties,
> = {
  content: MixedWithCallbacksArray<ComponentTreeNode>;
  positionArea?: PopoverPositionArea;
  /**
   * Ширина popover: значение > 1 интерпретируется в px, значение от 0 до 1
   * передается клиенту как отношение к ширине якоря.
   */
  size?: number;
} & EntryComponentInitConfig<ComponentType, PropertiesType>;

export type DefaultInitConfigType = PopoverInitConfig<Popover>;

export type PopoverContent = DefaultInitConfigType["content"];

export type PopoverOptions = Omit<DefaultInitConfigType, "content">;
