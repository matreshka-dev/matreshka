import { ServerComponentClass } from "@matreshka/client-bff-protocol/enums/server-component-class";
import { type PopoverCloseMessage, createPopoverCloseMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/components/popover/popover-close-message';
import type { PopoverConfig } from "@matreshka/client-bff-protocol/types/popover-config";
import { calculateComponents, ComponentInstance } from "../../../core";
import type { ActionConfig } from "../../../core/actions/action";
import { closeEntry } from "../../../core/actions/close-entry";
import { EntryComponent } from "../../base/entry-component";
import type {
  DefaultInitConfigType,
  PopoverContent,
  PopoverInitConfig,
  PopoverOptions,
  PopoverProperties,
} from "./popover.types";

export function popover(content: PopoverContent): Popover;

export function popover(
  options: PopoverOptions,
  content: PopoverContent,
): Popover;

export function popover(config: DefaultInitConfigType): Popover;

export function popover(
  arg0: PopoverContent | PopoverOptions | DefaultInitConfigType,
  arg1?: PopoverContent,
): Popover {
  if (arg1 !== undefined) {
    return new Popover({
      ...(arg0 as PopoverOptions),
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
    return new Popover(single);
  }
  return new Popover({ content: single as PopoverContent });
}

/**
 * Всплывающая панель.
 *
 * На клиенте рендерится через [Popover API](https://doka.guide/html/popover/) (`popover="auto"`).
 *
 * Фабрика {@link popover} и `new Popover(config)` задают панель конфигурацией.
 * Наследник задаёт те же поля методами, как Page, и не обязан передавать их в `super`.
 * Метод по умолчанию возвращает значение из конфигурации конструктора.
 * Переопределение заменяет его; `super.метод()` по-прежнему читает конструктор.
 */
export class Popover<
  InitConfigType extends PopoverInitConfig<any> = DefaultInitConfigType,
  PropertiesType extends PopoverProperties = PopoverProperties,
> extends EntryComponent<InitConfigType, PropertiesType, PopoverConfig> {
  /** Локальные (client-only) действия entry-popover. */
  readonly local = {
    close: (config?: ActionConfig) => closeEntry(this, config),
  };

  constructor(config?: Partial<InitConfigType>) {
    super((config ?? {}) as InitConfigType);
  }

  /**
   * Содержимое popover. По умолчанию — `content` конструктора.
   */
  protected content(): InitConfigType["content"] {
    return this.config.content;
  }

  /**
   * Привязка к якорю. По умолчанию — `positionArea` конструктора.
   */
  protected positionArea(): InitConfigType["positionArea"] {
    return this.config.positionArea;
  }

  /**
   * Ширина popover. По умолчанию — `size` конструктора.
   */
  protected size(): InitConfigType["size"] {
    return this.config.size;
  }

  /**
   * Оверлеи popover. По умолчанию — `overlays` конструктора.
   */
  protected overlays(): InitConfigType["overlays"] {
    return this.config.overlays;
  }

  /**
   * Возвращает уникальный идентификатор класса компонента.
   *
   * @returns Строка "popover".
   */
  protected class(): ServerComponentClass {
    return ServerComponentClass.Popover;
  }

  /**
   * Закрывает всплывающее окно, инициируя действие "close".
   */
  close(instances?: ComponentInstance[]) {
    return this.dispatchComponentCommand(
      instances,
      (target, actionScope) => createPopoverCloseMessage(target, { actionScope }),
    );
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
      content: calculateComponents(this.content()),
      positionArea: this.positionArea(),
      size: this.size(),
      overlays: this.overlays(),
    };
  }
}

export type { PopoverInitConfig, PopoverProperties } from "./popover.types";
