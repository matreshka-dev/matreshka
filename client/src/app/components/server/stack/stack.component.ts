import { isType } from '@matreshka/client-bff-protocol/messages/message';
import { BffToClientType } from '@matreshka/client-bff-protocol/messages/bff-to-client/bff-to-client-type';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  forwardRef,
  inject,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import {
  ComponentOutline,
  OutlineType,
} from '@matreshka/client-bff-protocol/enums/outline-type';
import { Overflow } from '@matreshka/client-bff-protocol/enums/overflow';
import { SafeAreaSide } from '@matreshka/client-bff-protocol/enums/safe-area-side';
import { ScrollToPosition } from '@matreshka/client-bff-protocol/enums/scroll-to-position';
import { StackDirection } from '@matreshka/client-bff-protocol/enums/stack-direction';
import { type ComponentScrollToMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/components/component-scroll-to-message';
import { type ComponentClickMessage, createComponentClickMessage } from '@matreshka/client-bff-protocol/messages/client-to-bff/components/component-click-message';
import { type ComponentKeyDownMessage, createComponentKeyDownMessage } from '@matreshka/client-bff-protocol/messages/client-to-bff/components/component-keydown-message';
import type { ServerComponentInteraction } from '@matreshka/client-bff-protocol/types/server-component-interaction';
import type { StackConfig } from '@matreshka/client-bff-protocol/types/stack-config';
import { WINDOW } from '../../../tokens/window';
import {
  normalizePaddingPx,
  type PaddingPxResult,
} from '../../../utils/normalize-padding-px';
import { normalizeRadiusPx } from '../../../utils/normalize-radius-px';
import { rem } from '../../../utils/rem';
import { resolveScrollToOffset } from '../../../utils/resolve-scroll-to-offset';
import { ServerComponent } from '../server-component';
import { ServerComponentsListComponent } from '../server-components-list/server-components-list.component';
import {
  readHorizontalScrollPayload,
  readVerticalScrollPayload,
} from '../utils/subscribe-throttled-scroll-report';
import { waitForElementScrollEnd } from '../utils/wait-for-element-scroll-end';

@Component({
  selector: 'app-stack',
  imports: [forwardRef(() => ServerComponentsListComponent)],
  templateUrl: './stack.component.html',
  styleUrl: './stack.component.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.stack]': 'stackLayoutVertical',
    '[class.row]': 'stackLayoutHorizontal',
    '[class.safe-area-top]': 'hasSafeArea(SafeAreaSide.Top)',
    '[class.safe-area-bottom]': 'hasSafeArea(SafeAreaSide.Bottom)',
    '[class.safe-area-start]': 'hasSafeArea(SafeAreaSide.Start)',
    '[class.safe-area-end]': 'hasSafeArea(SafeAreaSide.End)',
    '[style.--padding-top]': 'rem(paddingPx.top)',
    '[style.--padding-bottom]': 'rem(paddingPx.bottom)',
    '[style.--padding-start]': 'rem(paddingPx.start)',
    '[style.--padding-end]': 'rem(paddingPx.end)',
    '[style.scroll-padding-block-start]': 'scrollPaddingBlockStart',
    '[style.scroll-padding-block-end]': 'scrollPaddingBlockEnd',
    '[style.scroll-padding-inline-start]': 'scrollPaddingInlineStart',
    '[style.scroll-padding-inline-end]': 'scrollPaddingInlineEnd',
    '[style.align-items]': 'config.properties.align?.main',
    '[style.justify-content]': 'config.properties.align?.cross',
    '[style.gap]': 'rem(config.properties.gap)',
    '[style.overflow]': 'config.properties.overflow',
    '[style.flex-wrap]': 'config.properties.wrap',
    '[style.border-start-start-radius]': 'rem(radiusPx.topStart)',
    '[style.border-start-end-radius]': 'rem(radiusPx.topEnd)',
    '[style.border-end-start-radius]': 'rem(radiusPx.bottomStart)',
    '[style.border-end-end-radius]': 'rem(radiusPx.bottomEnd)',
    '[class.surface]': 'config.properties.surface',
    '[class.focused-container]': 'config.properties.focusWithinStyle',
    '[class.shadow-outline]': 'hasShadowOutline',
    '[class.border-outline]': 'hasBorderOutline',
    '[class.pointer-transparent]': 'isPointerTransparent', // В оверлее клики сквозь layout; вне оверлея класс без эффекта.
    '[class.pointer-opaque]': 'isPointerOpaque',
    '[style.--border-width.px]': 'borderOutlineWidth',
    '[class.interactive]': 'isStackInteractive',
    '[class.stack--native-action]': 'useNativeClickButton',
    '[class.stack--disabled]': 'isStackDisabled',
    '[attr.tabindex]': 'hostClickFallbackTabIndex',
    '[attr.aria-disabled]': 'hostAriaDisabled',
    '(click)': 'onHostClickFallback($event)',
    '(keydown)': 'onKeyDown($event)',
  },
})
export class StackComponent extends ServerComponent<StackConfig> {
  pixelElementRef = viewChild<ElementRef<HTMLDivElement>>('pixel', {});
  private readonly stackActionRef =
    viewChild<ElementRef<HTMLButtonElement>>('stackAction');
  window = inject(WINDOW);
  protected readonly rem = rem;
  protected readonly SafeAreaSide = SafeAreaSide;

  override ngOnInit() {
    super.ngOnInit();
    const readStackAxisPayload = () => {
      if (!this.stackScrollableVertical && !this.stackScrollableHorizontal) {
        return null;
      }
      const el = this.elementRef.nativeElement as HTMLElement;
      return this.stackLayoutHorizontal
        ? readHorizontalScrollPayload(el)
        : readVerticalScrollPayload(el);
    };
    this.subscribeThrottledScrollReporting(() => {
      if (!this.hasServerInteraction('scroll')) {
        return null;
      }
      return readStackAxisPayload();
    });
    this.subscribeThrottledResizeReporting(() => {
      if (!this.hasServerInteraction('resize')) {
        return null;
      }
      return readStackAxisPayload();
    });

    this.componentCommandMessages$.subscribe((message) => {
      if (isType(BffToClientType.ComponentScrollTo)(message)) {
        this.runComponentCommand(message, async () => {
          const smooth = message.payload.smooth ?? false;
          const behavior = smooth ? 'smooth' : 'instant';
          const el = this.elementRef.nativeElement as HTMLElement;
          if (this.stackLayoutHorizontal) {
            const left = resolveScrollToOffset(
              { scrollSize: el.scrollWidth, viewportSize: el.clientWidth },
              message.payload.value,
            );
            el.scrollTo({ left, behavior });
          } else {
            const top = resolveScrollToOffset(
              { scrollSize: el.scrollHeight, viewportSize: el.clientHeight },
              message.payload.value,
            );
            el.scrollTo({ top, behavior });
          }
          await waitForElementScrollEnd(el, smooth);
        });
      }
    });
  }

  protected override async executeLocalComponentAction(
    interaction: ServerComponentInteraction,
  ): Promise<void> {
    if (interaction.class !== 'component-local-stack-scroll-to') {
      return;
    }
    const payload = interaction.payload as {
      value: number | ScrollToPosition;
      smooth?: boolean;
    };
    const smooth = payload.smooth ?? false;
    const behavior = smooth ? 'smooth' : 'instant';
    const el = this.elementRef.nativeElement as HTMLElement;
    if (this.stackLayoutHorizontal) {
      const left = resolveScrollToOffset(
        { scrollSize: el.scrollWidth, viewportSize: el.clientWidth },
        payload.value,
      );
      el.scrollTo({ left, behavior });
    } else {
      const top = resolveScrollToOffset(
        { scrollSize: el.scrollHeight, viewportSize: el.clientHeight },
        payload.value,
      );
      el.scrollTo({ top, behavior });
    }
    await waitForElementScrollEnd(el, smooth);
  }

  get stackLayoutVertical(): boolean {
    return this.config.properties.direction !== StackDirection.Horizontal;
  }

  get stackLayoutHorizontal(): boolean {
    return this.config.properties.direction === StackDirection.Horizontal;
  }

  get stackScrollableVertical(): boolean {
    return this.stackLayoutVertical && this.allowsOverflowScroll;
  }

  get stackScrollableHorizontal(): boolean {
    return this.stackLayoutHorizontal && this.allowsOverflowScroll;
  }

  /** Без `overflow` и при `auto`/`scroll` контейнер сжимается и может прокручиваться. */
  private get allowsOverflowScroll(): boolean {
    const overflow = this.config.properties.overflow;
    return (
      overflow === undefined ||
      overflow === Overflow.Auto ||
      overflow === Overflow.Scroll
    );
  }

  get paddingPx() {
    return normalizePaddingPx(this.config.properties.padding);
  }

  private get scrollPaddingPx(): PaddingPxResult | null {
    const padding = this.config.properties.scroll?.padding;
    if (padding === undefined) {
      return null;
    }
    return normalizePaddingPx(padding);
  }

  get scrollPaddingBlockStart(): string | null {
    const px = this.scrollPaddingPx;
    return px ? (rem(px.top) ?? null) : null;
  }

  get scrollPaddingBlockEnd(): string | null {
    const px = this.scrollPaddingPx;
    return px ? (rem(px.bottom) ?? null) : null;
  }

  get scrollPaddingInlineStart(): string | null {
    const px = this.scrollPaddingPx;
    return px ? (rem(px.start) ?? null) : null;
  }

  get scrollPaddingInlineEnd(): string | null {
    const px = this.scrollPaddingPx;
    return px ? (rem(px.end) ?? null) : null;
  }

  protected hasSafeArea(side: SafeAreaSide): boolean {
    return this.config.properties.safeArea?.includes(side) ?? false;
  }

  get radiusPx() {
    return normalizeRadiusPx(this.config.properties.radius);
  }

  get outlines(): ComponentOutline[] | undefined {
    return this.config.properties.outline;
  }

  get hasBorderOutline(): boolean {
    return (
      this.outlines?.some((outline) => outline.type === OutlineType.Border) ??
      false
    );
  }

  get hasShadowOutline(): boolean {
    return (
      this.outlines?.some((outline) => outline.type === OutlineType.Shadow) ??
      false
    );
  }

  get borderOutlineWidth(): number | undefined {
    const borderOutline = this.outlines?.find(
      (outline) => outline.type === OutlineType.Border,
    );

    return borderOutline?.properties?.width;
  }

  /** Клик уходит на BFF (есть server/local interactions). */
  get hasServerClickInteraction(): boolean {
    return !!this.config.interactions?.['click']?.length;
  }

  /** Нажатие клавиши уходит на BFF только когда фокус на host app-stack. */
  get hasServerKeyDownInteraction(): boolean {
    return !!this.config.interactions?.['keydown']?.length;
  }

  /**
   * Явный `pointerTransparent` перекрывает эвристику; иначе как `!surface`
   * (layout-обёртки в оверлее пропускают клики).
   */
  get isPointerTransparent(): boolean {
    const pointerTransparent = this.config.properties.pointerTransparent;
    if (pointerTransparent !== undefined) {
      return pointerTransparent;
    }
    return !this.config.properties.surface;
  }

  /** В оверлее ловит hit; вне оверлея класс без эффекта. */
  get isPointerOpaque(): boolean {
    return !this.isPointerTransparent;
  }

  /** Не задано или false с BFF — считаем активным; отключение только при явном `true`. */
  get isStackDisabled(): boolean {
    return this.config.properties.disabled === true;
  }

  /** Как у кнопки: hover/focus-стили .interactive только если не disabled. */
  get isStackInteractive(): boolean {
    return (
      (this.hasServerClickInteraction || !!this.config.properties.link) &&
      !this.isStackDisabled
    );
  }

  /**
   * Нативная кнопка только без link: иначе компонент оборачивается в <a>,
   * и <button> внутри ссылки недопустим по HTML.
   */
  get useNativeClickButton(): boolean {
    return (
      this.hasServerClickInteraction &&
      !this.hasServerKeyDownInteraction &&
      !this.config.properties.link
    );
  }

  /**
   * Tab-фокус на host, когда нативная <button> не используется. При link обёртка <a>
   * с tabindex="-1" (см. server-component-wrapper) — в tab order попадает stack.
   */
  get hostClickFallbackTabIndex(): number | null {
    if (this.isStackDisabled) {
      return null;
    }
    if (this.config.properties.link) {
      return 0;
    }
    if (this.hasServerKeyDownInteraction) {
      return 0;
    }
    if (!this.hasServerClickInteraction || this.useNativeClickButton) {
      return null;
    }
    return 0;
  }

  /**
   * Для не-кнопочного режима (обёртка link): явное состояние для вспомогательных технологий.
   */
  get hostAriaDisabled(): string | null {
    if (
      !this.isStackDisabled ||
      this.useNativeClickButton ||
      !this.config.properties.link
    ) {
      return null;
    }
    return 'true';
  }

  onHostClickFallback($event: MouseEvent) {
    if (this.useNativeClickButton) {
      // У <button class="stack__action"> раньше был display:contents — без собственной
      // области попадания; клики по padding хоста и «пустым» зонам flex попадают сюда,
      // а не на кнопку. Обрабатываем только такие случаи, без дубля при клике по контенту.
      if (
        !this.isStackDisabled &&
        this.hasServerClickInteraction &&
        $event.target === this.elementRef.nativeElement
      ) {
        this.onClick($event);
      }
      return;
    }
    if (this.isStackDisabled) {
      $event.preventDefault();
      $event.stopPropagation();
      return;
    }
    this.onClick($event);
  }

  onClick($event: MouseEvent) {
    if (this.isStackDisabled || !this.hasServerClickInteraction) {
      return;
    }
    if (!this.config.properties.link) {
      $event.stopPropagation();
    }
    this.interact(
      'click',
      this.componentInteractionMessage(
        (target) => createComponentClickMessage(target),
      ),
    );
  }

  onKeyDown(event: KeyboardEvent): void {
    if (event.target !== this.elementRef.nativeElement) {
      return;
    }

    if (this.hasServerKeyDownInteraction) {
      event.stopPropagation();
      this.interact(
        'keydown',
        this.componentInteractionMessage(
          (target) => createComponentKeyDownMessage(target, { key: event.key }),
        ),
      );
      return;
    }

    if (
      !this.config.properties.link ||
      this.isStackDisabled ||
      (event.key !== 'Enter' && event.key !== ' ')
    ) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    this.elementRef.nativeElement.closest('a')?.click();
  }

  override renderRoot(): HTMLElement {
    // Не совсем корректно, нужно чтобы в случае popover на кнопку якорем была кнопка а не ее обертка, иначе табуляция будет неправильной и следующий таб придется опять на кнопку вместо popover.
    if (this.useNativeClickButton) {
      return (
        this.stackActionRef()?.nativeElement ??
        (this.elementRef.nativeElement as HTMLElement)
      );
    }
    return this.elementRef.nativeElement as HTMLElement;
  }
}
