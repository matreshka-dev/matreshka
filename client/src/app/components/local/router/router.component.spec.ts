import { Component, input } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { ColorRole } from '@matreshka/client-bff-protocol/enums/color-role';
import { ServerComponentClass } from '@matreshka/client-bff-protocol/enums/server-component-class';
import type { PageConfig } from '@matreshka/client-bff-protocol/types/page-config';
import { BehaviorSubject } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ComponentHubService } from '../../../services/component-hub.service';
import {
  registerColors,
  registerDefaultColors,
} from '../../../utils/register-colors';
import type { ComponentDependencies } from '../../server/server-component-config';
import { SERVER_COMPONENTS } from '../../server/server-components-injection-token';
import { RouterComponent } from './router.component';

@Component({
  selector: 'app-test-page-root',
  standalone: true,
  template: '',
})
class TestPageRootComponent {
  id = input.required<string>();
}

describe('RouterComponent', () => {
  let routeData$: BehaviorSubject<{ page: PageConfig }>;
  let componentHub: ComponentHubService;

  async function flushNavigationQueue(): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve));
    await new Promise((resolve) => setTimeout(resolve));
  }

  const defaultDependencies: ComponentDependencies = {
    pathsWithPlaceholdersInTemplate: [],
    pathsWithPlaceholdersInCode: [],
    requiredContextsPaths: [],
    getNestedConfigsPaths: vi.fn(() => []),
  };

  function createPageConfig(
    id: string,
    properties: Partial<PageConfig['properties']> = {},
  ): PageConfig {
    return {
      id,
      class: ServerComponentClass.Page,
      properties: {
        title: id,
        content: [],
        overlays: [],
        ...properties,
      },
    };
  }

  beforeEach(() => {
    Array.from(document.documentElement.classList)
      .filter((className) => className.startsWith('page-background-'))
      .forEach((className) =>
        document.documentElement.classList.remove(className),
      );
    registerDefaultColors({});
    registerColors({
      'router-bg-1': {
        light: { default: '#ffffff' },
        dark: { default: '#000000' },
      },
      'router-bg-2': {
        default: '#111111',
      },
    });
    routeData$ = new BehaviorSubject({ page: createPageConfig('page-a') });

    TestBed.configureTestingModule({
      imports: [RouterComponent],
      providers: [
        provideRouter([]),
        ComponentHubService,
        {
          provide: ActivatedRoute,
          useValue: {
            data: routeData$.asObservable(),
          },
        },
        {
          provide: SERVER_COMPONENTS,
          useValue: {
            [ServerComponentClass.Page]: {
              component: TestPageRootComponent,
              dependencies: defaultDependencies,
            },
          },
        },
      ],
    });

    componentHub = TestBed.inject(ComponentHubService);
  });

  it('оборачивает смену страницы в begin/end entry destroy', async () => {
    const beginSpy = vi.spyOn(componentHub, 'beginEntryDestroy');
    const endSpy = vi.spyOn(componentHub, 'endEntryDestroy');
    const deleteSpy = vi.spyOn(componentHub, 'deleteConfig');
    const setActiveSpy = vi.spyOn(componentHub, 'setActivePageEntryId');

    const fixture = TestBed.createComponent(RouterComponent);
    fixture.detectChanges();
    await flushNavigationQueue();
    fixture.detectChanges();

    routeData$.next({ page: createPageConfig('page-b') });
    await flushNavigationQueue();
    fixture.detectChanges();

    expect(beginSpy).toHaveBeenCalledWith('page-a');
    expect(endSpy).toHaveBeenCalledWith('page-a');
    expect(deleteSpy).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'page-a' }),
    );
    expect(setActiveSpy).toHaveBeenCalledWith('page-b');
  });

  it('вешает фон страницы с surface: true на html и заменяет при переходе', async () => {
    routeData$.next({
      page: createPageConfig('page-a', {
        surface: true,
        colors: { [ColorRole.Background]: 'router-bg-1' },
      }),
    });

    const fixture = TestBed.createComponent(RouterComponent);
    fixture.detectChanges();
    await flushNavigationQueue();
    fixture.detectChanges();

    expect(
      document.documentElement.classList.contains(
        'page-background-router-bg-1',
      ),
    ).toBe(true);

    routeData$.next({
      page: createPageConfig('page-b', {
        surface: true,
        colors: { [ColorRole.Background]: 'router-bg-2' },
      }),
    });
    await flushNavigationQueue();
    fixture.detectChanges();

    expect(
      document.documentElement.classList.contains(
        'page-background-router-bg-1',
      ),
    ).toBe(false);
    expect(
      document.documentElement.classList.contains(
        'page-background-router-bg-2',
      ),
    ).toBe(true);
  });

  it('берёт фон из handshake colors.default, если страница не задала Background', async () => {
    registerDefaultColors({ [ColorRole.Background]: 'router-bg-2' });
    routeData$.next({
      page: createPageConfig('page-a', { surface: true }),
    });

    const fixture = TestBed.createComponent(RouterComponent);
    fixture.detectChanges();
    await flushNavigationQueue();
    fixture.detectChanges();

    expect(
      document.documentElement.classList.contains(
        'page-background-router-bg-2',
      ),
    ).toBe(true);
  });

  it('не ставит фон документа, если surface не включён', async () => {
    routeData$.next({
      page: createPageConfig('page-a', {
        colors: { [ColorRole.Background]: 'router-bg-1' },
      }),
    });

    const fixture = TestBed.createComponent(RouterComponent);
    fixture.detectChanges();
    await flushNavigationQueue();
    fixture.detectChanges();

    expect(
      Array.from(document.documentElement.classList).some((className) =>
        className.startsWith('page-background-'),
      ),
    ).toBe(false);
  });
});
