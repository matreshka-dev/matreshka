import { ServerComponentClass } from "@matreshka/client-bff-protocol/enums/server-component-class";
import { normalizeFlexItem } from "@matreshka/client-bff-protocol/types/flex-item";
import type { GridConfig } from "@matreshka/client-bff-protocol/types/grid-config";
import {
  calculateComponents,
  serializeComponentList,
  StandaloneComponent,
} from "../../../core";
import { Component } from "../../base/component";
import type {
  DefaultGridInitConfigType,
  GridInitConfig,
  GridProperties,
} from "./grid.types";

export function grid(
  options: Omit<DefaultGridInitConfigType, "content">,
  content: DefaultGridInitConfigType["content"],
): Grid;

export function grid(config: DefaultGridInitConfigType): Grid;

export function grid(
  arg0: Omit<DefaultGridInitConfigType, "content"> | DefaultGridInitConfigType,
  arg1?: DefaultGridInitConfigType["content"],
): Grid {
  if (arg1 !== undefined) {
    return new Grid({
      ...(arg0 as Omit<DefaultGridInitConfigType, "content">),
      content: arg1,
    });
  }
  return new Grid(arg0 as DefaultGridInitConfigType);
}

/**
 * Компонент сетки с произвольными standalone-дочерними элементами.
 */
export class Grid<
    InitConfigType extends GridInitConfig<any> = DefaultGridInitConfigType,
    PropertiesType extends GridProperties = GridProperties,
  >
  extends Component<InitConfigType, PropertiesType>
  implements StandaloneComponent
{
  /**
   * Возвращает уникальный идентификатор класса компонента.
   *
   * @returns Строка `"grid"`.
   */
  protected class(): ServerComponentClass {
    return ServerComponentClass.Grid;
  }

  /**
   * Указывает, что компонент является standalone.
   *
   * @returns Всегда true.
   */
  standalone(): true {
    return true;
  }

  /**
   * Инициализирует свойства компонента.
   *
   * @param initValues Объект конфигурации инициализации.
   * @returns Объект со свойствами компонента.
   */
  protected initProperties(initValues: InitConfigType): PropertiesType {
    return {
      ...super.initProperties(initValues),
      content: calculateComponents(initValues.content),
      columns: initValues.columns,
      gap: initValues.gap,
      flexItem: normalizeFlexItem(initValues.flexItem),
      surface: initValues.surface,
      pointerTransparent: initValues.pointerTransparent,
    };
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

  serialize(): GridConfig {
    const result = super.serialize();
    return {
      ...result,
      class: ServerComponentClass.Grid,
      properties: this.buildPropertiesForClient({
        content: serializeComponentList(this.properties.content),
      }),
    };
  }
}

export type { GridInitConfig, GridProperties } from "./grid.types";
