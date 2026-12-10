import { ScrollToPosition } from "@matreshka/client-bff-protocol/enums/scroll-to-position";
import { ServerComponentClass } from "@matreshka/client-bff-protocol/enums/server-component-class";
import { type ComponentScrollToMessage, createComponentScrollToMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/components/component-scroll-to-message';
import { normalizeFlexItem } from "@matreshka/client-bff-protocol/types/flex-item";
import type { StackConfig } from "@matreshka/client-bff-protocol/types/stack-config";
import {
  calculateComponents,
  Componentable,
  ComponentInstance,
  serializeComponentList,
  StandaloneComponent,
} from "../../../core";
import type { ActionConfig } from "../../../core/actions/action";
import { scrollToLocal } from "../../../core/actions/component-local-actions";
import { Component, ServerComponentAction } from "../../base/component";
import type {
  DefaultInitConfigType,
  StackContent,
  StackInitConfig,
  StackOptions,
  StackProperties,
} from "./stack.types";

export { DimensionalUnit } from "@matreshka/client-bff-protocol/enums/dimensional-unit";

export { FlexWrap } from "@matreshka/client-bff-protocol/enums/flex-wrap";

export { Overflow } from "@matreshka/client-bff-protocol/enums/overflow";

export { SafeAreaSide } from "@matreshka/client-bff-protocol/enums/safe-area-side";

export { ScrollToPosition } from "@matreshka/client-bff-protocol/enums/scroll-to-position";

export {
  StackCrossAxisAlign,
  StackMainAxisAlign,
} from "@matreshka/client-bff-protocol/enums/stack-align";

export { StackDirection } from "@matreshka/client-bff-protocol/enums/stack-direction";

export type { ComponentResizePayload } from "@matreshka/client-bff-protocol/messages/client-to-bff/components/component-resize-message";

export type { ComponentScrollPayload } from "@matreshka/client-bff-protocol/messages/client-to-bff/components/component-scroll-message";

export type { DimensionalValue } from "@matreshka/client-bff-protocol/types/dimensional-value";

export type { FlexItemSpec } from "@matreshka/client-bff-protocol/types/flex-item";

export type { StackScroll } from "@matreshka/client-bff-protocol/types/stack-scroll";

export function stack(content: StackContent): Stack;

export function stack(options: StackOptions, content: StackContent): Stack;

export function stack(config: DefaultInitConfigType): Stack;

export function stack(
  arg0: StackContent | StackOptions | DefaultInitConfigType,
  arg1?: StackContent,
): Stack {
  if (arg1 !== undefined) {
    return new Stack({
      ...(arg0 as StackOptions),
      content: arg1,
    });
  }
  const single = arg0;
  if (
    typeof single === "object" &&
    single !== null &&
    !Array.isArray(single) &&
    "content" in single
  ) {
    return new Stack(single);
  }
  return new Stack({ content: single as StackContent });
}

/**
 * Компонент Stack, отображающий вложенные элементы в колонку или строку (`direction`) с возможностью настройки выравнивания, отступов и прокрутки.
 */
export class Stack<
    InitConfigType extends StackInitConfig<any> = DefaultInitConfigType,
    PropertiesType extends StackProperties = StackProperties,
  >
  extends Component<InitConfigType, PropertiesType>
  implements StandaloneComponent
{
  readonly local = {
    scrollTo: (
      value: number | ScrollToPosition,
      smooth = false,
      config?: ActionConfig,
    ) => scrollToLocal(this, value, smooth, config),
  };

  constructor(config: InitConfigType) {
    super(config);
    if (config.onClick) {
      this.bindActions("click", config.onClick);
    }
    if (config.onKeyDown) {
      this.bindActions(
        "keydown",
        config.onKeyDown as
          | ServerComponentAction<Componentable, unknown>
          | ServerComponentAction<Componentable, unknown>[],
      );
    }
    if (config.onScroll) {
      this.bindActions(
        "scroll",
        config.onScroll as
          | ServerComponentAction<Componentable, unknown>
          | ServerComponentAction<Componentable, unknown>[],
      );
    }
    if (config.onResize) {
      this.bindActions(
        "resize",
        config.onResize as
          | ServerComponentAction<Componentable, unknown>
          | ServerComponentAction<Componentable, unknown>[],
      );
    }
  }

  /**
   * Возвращает флаг, указывающий, что компонент является самостоятельным.
   * @returns Всегда true.
   */
  standalone(): true {
    return true;
  }

  /**
   * Инициализирует свойства компонента на основе конфигурации.
   *
   * @param initValues Конфигурация инициализации.
   * @returns Объект с инициализированными свойствами.
   */
  protected initProperties(initValues: InitConfigType): PropertiesType {
    return {
      ...super.initProperties(initValues),
      direction: initValues.direction,
      align: initValues.align,
      gap: initValues.gap,
      overflow: initValues.overflow,
      wrap: initValues.wrap,
      flexItem: normalizeFlexItem(initValues.flexItem),
      radius: initValues.radius,
      content: calculateComponents(initValues.content),
      padding: initValues.padding,
      scroll: initValues.scroll,
      safeArea: initValues.safeArea,
      surface: initValues.surface,
      pointerTransparent: initValues.pointerTransparent,
      outline: initValues.outline,
      focusWithinStyle: initValues.focusWithinStyle,
      disabled: initValues.disabled,
    };
  }

  /**
   * Возвращает уникальный идентификатор класса компонента.
   * @returns Строка `"stack"`.
   */
  protected class(): ServerComponentClass {
    return ServerComponentClass.Stack;
  }

  /**
   * Отправляет на клиент команду прокрутки контейнера до указанного значения.
   *
   * По направлению контейнера: при `direction: vertical` — `scrollTop`, при `horizontal` — `scrollLeft`.
   *
   * - {@link ScrollToPosition.Start} или другое неотрицательное `value` — от начала;
   * - {@link ScrollToPosition.End} — в конец;
   * - иное отрицательное `value` — отступ от конца (например `-16`).
   */
  scrollTo(
    value: number | ScrollToPosition,
    smooth: boolean = false,
    instances?: ComponentInstance[],
  ) {
    const payload = { value, smooth };
    return this.dispatchComponentCommand(
      instances,
      (target, actionScope) =>
        createComponentScrollToMessage(target, { ...payload, actionScope }),
    );
  }

  protected serializeRuleOverrides(
    overrides: Partial<PropertiesType>,
  ): Record<string, unknown> {
    const out = super.serializeRuleOverrides(overrides);
    if (overrides.content !== undefined) {
      out.content = serializeComponentList(overrides.content);
    }
    if (overrides.flexItem !== undefined) {
      out.flexItem = normalizeFlexItem(overrides.flexItem);
    }
    return out;
  }

  serialize(instance?: ComponentInstance<this>): StackConfig {
    const result = super.serialize(instance);
    return {
      ...result,
      class: ServerComponentClass.Stack,
      properties: this.buildPropertiesForClient({
        content: serializeComponentList(this.properties.content),
      }),
    };
  }
}

export type { StackInitConfig, StackProperties } from "./stack.types";
