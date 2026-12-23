import { ServerComponentClass } from "@matreshka/client-bff-protocol/enums/server-component-class";
import type { ComponentResizePayload } from "@matreshka/client-bff-protocol/messages/client-to-bff/components/component-resize-message";
import type { ComponentScrollPayload } from "@matreshka/client-bff-protocol/messages/client-to-bff/components/component-scroll-message";
import type { PageConfig } from "@matreshka/client-bff-protocol/types/page-config";
import {
  ComponentTreeNode,
  MixedWithCallbacksArray,
  Pageable,
} from "../../../core";
import { ServerComponentAction } from "../../base/component";
import { EntryComponent } from "../../base/entry-component";
import type { Overlay } from "../../overlay";
import type {
  DefaultInitConfigType,
  PageInitConfig,
  PageProperties,
} from "./page.types";

/**
 * Абстрактный базовый класс страницы.
 */
export abstract class Page<
    InitConfigType extends PageInitConfig<any> = DefaultInitConfigType,
    PropertiesType extends PageProperties = PageProperties,
  >
  extends EntryComponent<InitConfigType, PropertiesType, PageConfig>
  implements Pageable
{
  constructor() {
    // @ts-expect-error Page задаёт content в boot(), а не через конфиг конструктора Component.
    super({});
  }

  /** Добавляет `scroll` и `resize` к стандартным enter/leave (см. {@link EntryComponent.entryInteractions}). */
  protected override entryInteractions(): ReturnType<
    EntryComponent["entryInteractions"]
  > {
    return {
      ...super.entryInteractions(),
      scroll: this.onScroll(),
      resize: this.onResize(),
    };
  }

  /**
   * Загружает значения контекста страницы и инициализирует компоненты содержимого.
   */
  async boot(): Promise<unknown> {
    return;
  }

  /**
   * Заголовок страницы, отображаемый во вкладке браузера или в интерфейсе.
   *
   * Должен быть реализован в подклассе.
   */
  protected abstract title(): string;

  /**
   * Компоненты, формирующие содержимое страницы.
   *
   * Должен быть реализован в подклассе.
   *
   * @returns Массив самостоятельных компонентов.
   */
  protected abstract content(): MixedWithCallbacksArray<ComponentTreeNode>;

  /**
   * Оверлеи страницы (рендерятся поверх содержимого страницы).
   *
   * По умолчанию оверлеи отсутствуют. Переопредели в наследнике, чтобы добавить
   * overlay-элементы с якорями позиционирования.
   */

  protected overlays(): Overlay[] {
    return [];
  }

  /**
   * Фон поверхности страницы, как у `stack({ surface: true })`.
   *
   * Если `true`, клиент рисует фон на корне страницы и дополнительно
   * выставляет цвет роли ColorRole.Background как фон документа
   * (`html`) — только для canvas под view transition, отдельной CSS-переменной,
   * чтобы не утекать в оверлеи внутри `html`. Цвет берётся из
   * `ColorRole.Background` в {@link colors}, а если страница его не задала —
   * из настроек handshake (`colors.default`).
   *
   * По умолчанию `false`, как `surface` у `stack`.
   */
  protected surface(): boolean {
    return false;
  }

  /**
   * Обработчики прокрутки корня страницы (`window`), с троттлингом на клиенте.
   * Переопредели в наследнике для дозагрузки списков и т.п.
   */
  protected onScroll():
    | ServerComponentAction<Page, ComponentScrollPayload>
    | ServerComponentAction<Page, ComponentScrollPayload>[]
    | undefined {
    return undefined;
  }

  /**
   * Обработчики изменения размера корня страницы (`ResizeObserver` на `documentElement`).
   * Payload — тот же снимок оси, что у {@link onScroll}.
   */
  protected onResize():
    | ServerComponentAction<Page, ComponentResizePayload>
    | ServerComponentAction<Page, ComponentResizePayload>[]
    | undefined {
    return undefined;
  }

  /**
   * Инициализирует свойства страницы.
   *
   * @param initValues Конфигурация страницы.
   * @returns Объект свойств страницы.
   */
  protected initProperties(initValues: InitConfigType): PropertiesType {
    return {
      ...super.initProperties(initValues),
      title: this.title(),
      content: this.content(),
      overlays: this.overlays(),
      surface: this.surface() || undefined,
    };
  }

  /**
   * Возвращает уникальный идентификатор класса компонента.
   *
   * @returns Строка "page".
   */
  protected class(): ServerComponentClass {
    return ServerComponentClass.Page;
  }
}

export type { PageInitConfig, PageProperties } from "./page.types";
