import { AsyncPipe, DOCUMENT, NgComponentOutlet } from '@angular/common';
import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  input,
  OnChanges,
  SimpleChanges,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import type { ServerComponentInteraction } from '@matreshka/client-bff-protocol/types/server-component-interaction';
import { merge, Observable, of, Subject } from 'rxjs';
import { ColorSchemeStatusService } from '../../../services/color-scheme-status.service';
import { ComponentHubService } from '../../../services/component-hub.service';
import { ContextHubService } from '../../../services/context-hub.service';
import { NetworkStatusService } from '../../../services/network-status.service';
import { PopupService } from '../../../services/popup.service';
import { PostmanService } from '../../../services/postman.service';
import { SERVER_COMPONENTS_LIST_COMPONENT } from '../../../tokens/server-components-list-component';
import { syncConfigColorsToElement } from '../../../utils/sync-config-colors-to-element';
import { watchConditions$ } from '../../../utils/watch-conditions';
import type { Overlay } from '../../server/server-component-config';
import {
  displayWithLeaveAnimation$,
  hasAnimateComponentHide,
} from '../../server/utils/display-with-leave-animation';
import { executeLocalInteraction } from '../../server/utils/execute-local-interaction';
import {
  runComponentAnimations,
  type ComponentAnimationPayload,
} from '../../server/utils/run-component-animations';
import { overlayAnchorFlags, overlayStackZIndex } from './overlay-dom-order';

@Component({
  selector: 'app-overlay-host',
  imports: [AsyncPipe, NgComponentOutlet],
  templateUrl: './overlay-host.component.html',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OverlayHostComponent implements OnChanges {
  /** Wire-конфиг одного overlay. */
  overlay = input.required<Overlay>();

  /** Префикс CSS-класса: page / dialog / app. */
  parentClass = input<string>('app');

  /** Platform-level overlay (view-transition). */
  platform = input(false);

  private readonly hostRef = viewChild<ElementRef<HTMLElement>>('host');

  private readonly document = inject(DOCUMENT);
  private readonly contextHub = inject(ContextHubService);
  private readonly componentHub = inject(ComponentHubService);
  private readonly postman = inject(PostmanService);
  private readonly networkStatus = inject(NetworkStatusService);
  private readonly colorSchemeStatus = inject(ColorSchemeStatusService);
  private readonly popupService = inject(PopupService);
  private readonly destroyRef = inject(DestroyRef);
  readonly listComponent = inject(SERVER_COMPONENTS_LIST_COMPONENT);

  display$: Observable<boolean> = of(true);
  private showPlayed = false;
  private readonly destroyed$ = new Subject<void>();
  private readonly appliedColorClasses = new Set<string>();

  readonly overlayAnchorFlags = overlayAnchorFlags;
  readonly overlayStackZIndex = overlayStackZIndex;

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.destroyed$.next();
      this.destroyed$.complete();
    });
    afterRenderEffect(() => {
      const host = this.hostRef()?.nativeElement;
      const overlay = this.overlay();
      if (!host) {
        return;
      }
      syncConfigColorsToElement(
        this.document,
        host,
        overlay.colors,
        this.appliedColorClasses,
      );
      if (this.showPlayed) {
        return;
      }
      this.showPlayed = true;
      void this.runLifecycle(host, 'show');
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!('overlay' in changes)) {
      return;
    }
    this.showPlayed = false;
    const overlay = this.overlay();
    const conditions$ = this.prepareConditions(overlay);
    this.display$ = displayWithLeaveAnimation$(conditions$, {
      getElement: () => this.hostRef()?.nativeElement,
      hasHideAnimation: () => hasAnimateComponentHide(overlay.interactions),
      runHide: (element) => this.runLifecycle(element, 'hide'),
      onVisibleWithoutElement: () => {
        this.showPlayed = false;
      },
      onBecomeVisible: () => {
        this.showPlayed = false;
      },
    });
  }

  private prepareConditions(overlay: Overlay): Observable<boolean> {
    const entryId = this.componentHub.getEntryId(overlay.component.id);
    const untilStop$ = entryId
      ? merge(this.componentHub.entryDestroy$(entryId), this.destroyed$)
      : this.destroyed$;

    return watchConditions$({
      conditions: overlay.conditions,
      conditionsMet: (conditions) =>
        this.componentHub.conditionsMet(conditions),
      contextChange$: this.contextHub.change$,
      replacePlaceholders: (key) => this.contextHub.replacePlaceholders(key),
      connected$: this.postman.connected$,
      online$: this.networkStatus.online$,
      colorScheme$: this.colorSchemeStatus.scheme$,
      untilStop$,
    });
  }

  private async runLifecycle(
    element: HTMLElement,
    type: 'show' | 'hide',
  ): Promise<Animation[]> {
    const interactions = this.overlay().interactions?.[type] ?? [];
    for (const interaction of interactions) {
      if (
        interaction.class === 'server-interaction' ||
        interaction.class === 'animate-component'
      ) {
        continue;
      }
      if (!this.interactionConditionsMet(interaction)) {
        continue;
      }
      executeLocalInteraction(interaction, {
        contextHub: this.contextHub,
        componentHub: this.componentHub,
        popupService: this.popupService,
      });
    }

    const payloads: ComponentAnimationPayload[] = [];
    for (const interaction of interactions) {
      if (
        interaction.class !== 'animate-component' ||
        !this.interactionConditionsMet(interaction)
      ) {
        continue;
      }
      const payload = interaction.payload as ComponentAnimationPayload;
      const rawId = payload.componentId;
      if (rawId !== undefined && rawId !== '') {
        const targetId = this.contextHub.replacePlaceholders(rawId);
        const targets = this.componentHub.getInstancesByComponentId(targetId);
        await Promise.all(
          targets.map((target) =>
            runComponentAnimations(target.renderRoot(), [payload], type),
          ),
        );
        continue;
      }
      payloads.push(payload);
    }
    if (payloads.length === 0) {
      return [];
    }
    return runComponentAnimations(element, payloads, type);
  }

  private interactionConditionsMet(
    interaction: ServerComponentInteraction,
  ): boolean {
    if (!interaction.conditions?.length) {
      return true;
    }
    return this.componentHub.conditionsMet(interaction.conditions);
  }
}
