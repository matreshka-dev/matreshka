import type { DialogBackdropConfig } from "@matreshka/client-bff-protocol/types/dialog-backdrop-config";
import { OverlayAnchor } from "@matreshka/client-bff-protocol/types/overlay";
import {
  Componentable,
  ComponentTreeNode,
  MixedWithCallbacksArray,
} from "../../../core";
import type { AnimateComponent } from "../../../core/actions/animate-component";
import {
  EntryComponentInitConfig,
  EntryComponentProperties,
} from "../../base/entry-component";
import type { Dialog } from "./dialog";

/** Анимации подложки модального диалога при инициализации. */
export type DialogBackdropInitConfig = {
  onEnter?: AnimateComponent | AnimateComponent[];
  onLeave?: AnimateComponent | AnimateComponent[];
};

/**
 * Свойства диалога.
 */
export type DialogProperties = {
  content: ComponentTreeNode[];
  /**
   * Якоря позиционирования диалога на экране.
   */
  anchors?: [OverlayAnchor, ...OverlayAnchor[]];
  /**
   * См. {@link DialogInitConfig.modal}.
   */
  modal?: boolean;
  /** Анимации нативной подложки (`::backdrop`) модального диалога. */
  backdrop?: DialogBackdropConfig;
} & EntryComponentProperties;

/**
 * Конфигурация инициализации диалога.
 */
export type DialogInitConfig<
  ComponentType extends Componentable = Dialog,
  PropertiesType extends DialogProperties = DialogProperties,
> = {
  content: MixedWithCallbacksArray<ComponentTreeNode>;
  /**
   * Якоря позиционирования диалога на экране.
   * По умолчанию: Center + Middle.
   */
  anchors?: [OverlayAnchor, ...OverlayAnchor[]];
  /**
   * Режим показа, по смыслу как у [`HTMLDialogElement`](https://doka.guide/html/dialog/):
   * не задано или `true` — модальное окно (`showModal()`): подложка, блокировка прокрутки страницы, `aria-modal="true"`;
   * `false` — немодальное (`show()`): остальная страница остаётся доступной
   */
  modal?: boolean;
  /** Анимации нативной подложки (`::backdrop`) модального диалога. */
  backdrop?: DialogBackdropInitConfig;
} & EntryComponentInitConfig<ComponentType, PropertiesType>;

export type DefaultInitConfigType = DialogInitConfig<Dialog>;

export type DialogContent = DefaultInitConfigType["content"];

export type DialogOptions = Omit<DefaultInitConfigType, "content">;
