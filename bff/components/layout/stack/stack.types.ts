import { FlexWrap } from "@matreshka/client-bff-protocol/enums/flex-wrap";
import { ComponentOutline } from "@matreshka/client-bff-protocol/enums/outline-type";
import { Overflow } from "@matreshka/client-bff-protocol/enums/overflow";
import { SafeAreaSide } from "@matreshka/client-bff-protocol/enums/safe-area-side";
import {
  StackCrossAxisAlign,
  StackMainAxisAlign,
} from "@matreshka/client-bff-protocol/enums/stack-align";
import { StackDirection } from "@matreshka/client-bff-protocol/enums/stack-direction";
import type { ComponentResizePayload } from "@matreshka/client-bff-protocol/messages/client-to-bff/components/component-resize-message";
import type { ComponentScrollPayload } from "@matreshka/client-bff-protocol/messages/client-to-bff/components/component-scroll-message";
import { type FlexItemSpec } from "@matreshka/client-bff-protocol/types/flex-item";
import type { PaddingPx } from "@matreshka/client-bff-protocol/types/padding-px";
import type { RadiusPx } from "@matreshka/client-bff-protocol/types/radius-px";
import type { StackScroll } from "@matreshka/client-bff-protocol/types/stack-scroll";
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
import type { Stack } from "./stack";

export type StackProperties = {
  content: ComponentTreeNode[];
  align?: {
    main?: StackMainAxisAlign;
    cross?: StackCrossAxisAlign;
  };
  direction?: StackDirection;
  gap?: number;
  /**
   * Поведение при переполнении содержимого (CSS `overflow`).
   * Если не задано, клиент по умолчанию использует `auto`.
   */
  overflow?: Overflow;
  /**
   * Перенос flex-элементов на новые строки (CSS `flex-wrap`).
   */
  wrap?: FlexWrap;
  /**
   * Поведение flex-item внутри родительского stack: `{ grow }`, `{ basis }`
   * (число > 1 — логические px) или явные `basis` / `grow` / `shrink`.
   */
  flexItem?: FlexItemSpec;
  /**
   * Скругление углов в логических пикселях; на клиенте — в rem.
   */
  radius?: RadiusPx;
  padding?: PaddingPx;
  /**
   * Параметры прокрутки: `padding` → CSS `scroll-padding` на клиенте.
   */
  scroll?: StackScroll;
  safeArea?: SafeAreaSide[];
  surface?: boolean;
  /**
   * Если true — клики проходят сквозь контейнер в оверлее (`pointer-events: none`).
   * Если false — контейнер ловит hit. Если не передано — на клиенте как `!surface`.
   */
  pointerTransparent?: boolean;
  outline?: ComponentOutline[];
  focusWithinStyle?: boolean;
  /**
   * Если true — как у неактивной HTML-кнопки: без активации по клику/клавиатуре и без фокуса с таба.
   * Если не передано — на клиенте обрабатывается как неотключённый контейнер.
   */
  disabled?: boolean;
} & ComponentProperties;

/**
 * Конфигурация инициализации для компонента Stack.
 *
 * @property align Выравнивание содержимого по главной и поперечной осям.
 * @property overflow Поведение при переполнении содержимого (CSS `overflow`: `visible`, `hidden`, `clip`, `scroll`, `auto`). Если не задано, клиент по умолчанию использует `auto`.
 * @property wrap Перенос flex-элементов на новые строки (CSS `flex-wrap`: `nowrap`, `wrap`, `wrap-reverse`, `balance` и комбинации с `balance`).
 * @property gap Промежуток между элементами.
 * @property flexItem Поведение flex-item внутри родителя-stack: `{ grow }`, `{ basis }` (число > 1 — `{ value, unit: px }`) или явные поля.
 * @property content Список вложенных компонентов.
 * @property radius Скругление углов (логические px).
 * @property padding Внутренние отступы (логические px).
 * @property scroll Прокрутка: `padding` — scroll-padding (логические px, схема как у `padding`).
 * @property safeArea Стороны, для которых клиент добавляет системный safe area к padding.
 * @property onClick Обработчики клика по контейнеру.
 * @property onKeyDown Обработчики нажатия клавиши, когда фокус находится на элементе.
 * @property onScroll Обработчики прокрутки по главной оси (`offset`, `viewportSize`, `contentSize`), с троттлингом на клиенте.
 * @property onResize Обработчики изменения размера контейнера. Payload тот же, что у `onScroll`.
 * @property overlays Наложения поверх контейнера.
 * @property surface Фон контейнера (`--background-color`).
 * @property pointerTransparent Пропуск кликов сквозь контейнер в оверлее. Без поля — на клиенте как `!surface`.
 * @property outline Стиль внешней границы контейнера.
 * @property focusWithinStyle Использовать focus-цвета палитры, когда фокус находится на потомках.
 * @property disabled Неинтерактивное состояние (как у HTML button disabled). Без поля — значение по умолчанию задаётся на клиенте.
 */
export type StackInitConfig<
  ComponentType extends Componentable = Stack,
  PropertiesType extends StackProperties = StackProperties,
> = {
  onClick?:
    | ServerComponentAction<ComponentType>
    | ServerComponentAction<ComponentType>[];
  onKeyDown?:
    | ServerComponentAction<ComponentType, { key: string }>
    | ServerComponentAction<ComponentType, { key: string }>[];
  onScroll?:
    | ServerComponentAction<ComponentType, ComponentScrollPayload>
    | ServerComponentAction<ComponentType, ComponentScrollPayload>[];
  onResize?:
    | ServerComponentAction<ComponentType, ComponentResizePayload>
    | ServerComponentAction<ComponentType, ComponentResizePayload>[];
  align?: {
    main?: StackMainAxisAlign;
    cross?: StackCrossAxisAlign;
  };
  direction?: StackDirection;
  gap?: number;
  /**
   * Поведение при переполнении содержимого (CSS `overflow`).
   * Если не задано, клиент по умолчанию использует `auto`.
   */
  overflow?: Overflow;
  /**
   * Перенос flex-элементов на новые строки (CSS `flex-wrap`).
   */
  wrap?: FlexWrap;
  /**
   * Поведение flex-item внутри родительского stack: `{ grow }`, `{ basis }`
   * (число > 1 — логические px) или явные `basis` / `grow` / `shrink`.
   */
  flexItem?: FlexItemSpec;
  radius?: RadiusPx;
  content: MixedWithCallbacksArray<ComponentTreeNode>;
  padding?: PaddingPx;
  scroll?: StackScroll;
  safeArea?: SafeAreaSide[];
  surface?: boolean;
  pointerTransparent?: boolean;
  outline?: ComponentOutline[];
  focusWithinStyle?: boolean;
  disabled?: boolean;
} & ComponentInitConfig<ComponentType, PropertiesType>;

export type DefaultInitConfigType = StackInitConfig<Stack>;

export type StackContent = DefaultInitConfigType["content"];

export type StackOptions = Omit<DefaultInitConfigType, "content">;
