import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  OnInit,
  ViewEncapsulation,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import type { PageConfig } from '@matreshka/client-bff-protocol/types/page-config';
import { findContextKeys } from '@matreshka/shared/utils/find-context-keys';
import { filter, takeUntil } from 'rxjs';
import {
  contextChangeAffectsRef,
  type ContextChangePayload,
} from '../../../utils/collect-context-ref-dependencies';
import { prepareText } from '../../../utils/prepare-text';
import { EntryServerComponent } from '../entry-server-component';
import { ServerComponentsListComponent } from '../server-components-list/server-components-list.component';
import { readWindowVerticalScrollPayload } from '../utils/subscribe-throttled-scroll-report';

@Component({
  selector: 'app-page',
  imports: [ServerComponentsListComponent],
  templateUrl: './page.component.html',
  styleUrl: './page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  // `.surface` — как у стека: включает фон поверхности страницы (и фон
  // документа для view transition). Без флага корень страницы прозрачен.
  host: {
    class: 'page stack',
    '[class.surface]': 'surface',
  },
})
export class PageComponent
  extends EntryServerComponent<PageConfig>
  implements OnInit
{
  title = inject(Title);

  get surface(): boolean {
    return this._configSignal()?.properties.surface === true;
  }

  constructor() {
    super();
    effect(() => {
      this._configSignal();
      this.applyDocumentTitle();
    });
  }

  override ngOnInit() {
    super.ngOnInit();
    const readPageScrollPayload = () =>
      readWindowVerticalScrollPayload(window, this.document.documentElement);
    this.subscribeThrottledScrollReporting(() => {
      if (!this.hasServerInteraction('scroll')) {
        return null;
      }
      return readPageScrollPayload();
    }, window);
    this.subscribeThrottledResizeReporting(() => {
      if (!this.hasServerInteraction('resize')) {
        return null;
      }
      return readPageScrollPayload();
    }, this.document.documentElement);

    const entryId = this.componentHub.getEntryId(this.id());
    if (entryId) {
      this.contextHub.change$
        .pipe(
          filter((payload) => this.titleContextChangeAffects(payload)),
          takeUntil(this.componentHub.entryDestroy$(entryId)),
          takeUntilDestroyed(this.destroyRef),
        )
        .subscribe(() => this.applyDocumentTitle());
    }
  }

  private applyDocumentTitle(): void {
    const rawTitle = this._configSignal()?.properties?.title;
    if (!rawTitle) {
      return;
    }
    this.title.setTitle(prepareText(rawTitle, this.contextHub));
  }

  private titleContextChangeAffects(payload: ContextChangePayload): boolean {
    const rawTitle = this._configSignal()?.properties?.title;
    if (!rawTitle) {
      return false;
    }
    const placeholders = findContextKeys(rawTitle);
    if (!placeholders.length) {
      return false;
    }
    return placeholders.some((key) =>
      contextChangeAffectsRef(payload, key, (path) =>
        this.contextHub.replacePlaceholders(path),
      ),
    );
  }

  override ngAfterViewInit() {
    super.ngAfterViewInit();
    window.scrollTo({ top: 0, behavior: 'smooth' }); // Работает, но не всегда
  }
}
