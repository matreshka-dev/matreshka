import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  DOCUMENT,
  inject,
  OnInit,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { ColorRole } from '@matreshka/client-bff-protocol/enums/color-role';
import type { PageConfig } from '@matreshka/client-bff-protocol/types/page-config';
import { from, map, switchMap, take, timer } from 'rxjs';
import { ComponentHubService } from '../../../services/component-hub.service';
import { getDefaultColor } from '../../../utils/register-colors';
import { syncPageBackgroundToDocument } from '../../../utils/sync-page-background-to-document';
import { ServerComponentWrapperComponent } from '../../server/server-component-wrapper/server-component-wrapper.component';

@Component({
  selector: 'app-router',
  imports: [ServerComponentWrapperComponent],
  templateUrl: './router.component.html',
  styleUrl: './router.component.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'router',
  },
})
export class RouterComponent implements OnInit {
  destroyRef = inject(DestroyRef);
  route = inject(ActivatedRoute);
  page = signal<PageConfig | undefined>(undefined);
  componentHub = inject(ComponentHubService);
  private readonly document = inject(DOCUMENT);
  private readonly appliedPageBackgroundClasses = new Set<string>();
  private registeredPage?: PageConfig;

  constructor() {
    this.destroyRef.onDestroy(() => {
      syncPageBackgroundToDocument(
        this.document,
        undefined,
        this.appliedPageBackgroundClasses,
      );
    });
  }

  ngOnInit() {
    this.route.data
      .pipe(
        map((res) => res['page'] as PageConfig),
        switchMap((page) => {
          return from(this.runRegisteredPageLeave()).pipe(
            switchMap(() => {
              if (this.registeredPage) {
                this.componentHub.beginEntryDestroy(this.registeredPage.id);
              }
              // Сначала снимаем страницу с рендера и ждем следующий тик,
              // чтобы Angular успел уничтожить текущий инстанс PageComponent.
              // Фон документа при этом не снимаем: он должен пережить паузу
              // до готовности новой страницы, иначе в view transition
              // мелькнет пустой canvas.
              this.page.set(undefined);

              return timer(0).pipe(
                switchMap(() => {
                  if (this.registeredPage) {
                    this.componentHub.endEntryDestroy(this.registeredPage.id);
                    this.componentHub.deleteConfig(this.registeredPage);
                  }

                  this.registeredPage = page;
                  this.componentHub.registerConfig(page);
                  this.componentHub.setActivePageEntryId(page.id);

                  return this.componentHub.ready$(page).pipe(
                    take(1),
                    map(() => page),
                  );
                }),
              );
            }),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((page) => {
        this.syncPageBackground(page);
        this.page.set(page);
      });
  }

  /**
   * Фон документа из роли Background страницы с surface: true. Отдельная
   * переменная `--page-background-color` на html, а не роль цвета, чтобы
   * оверлеи внутри html не наследовали фон страницы. Если страница не задала
   * свой Background, берём глобальный из handshake (`colors.default`).
   */
  private syncPageBackground(page: PageConfig): void {
    const paletteId =
      page.properties.surface === true
        ? (page.properties.colors?.[ColorRole.Background] ??
          getDefaultColor(ColorRole.Background))
        : undefined;
    syncPageBackgroundToDocument(
      this.document,
      paletteId,
      this.appliedPageBackgroundClasses,
    );
  }

  private runRegisteredPageLeave(): Promise<unknown> {
    if (!this.registeredPage) {
      return Promise.resolve();
    }
    const pageInstance = this.componentHub.getInstances(
      this.registeredPage.id,
    )[0];
    const entryLeave = pageInstance
      ? pageInstance.triggerLifecycle('leave')
      : Promise.resolve([]);

    return Promise.all([
      entryLeave,
      this.componentHub.animateSubtree(this.registeredPage.id, 'hide', {
        skipRoot: true,
      }),
    ]);
  }
}
