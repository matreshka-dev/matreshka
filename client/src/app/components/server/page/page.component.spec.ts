import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { createContextInitMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/context/context-init-message';
import { firstValueFrom } from 'rxjs';
import { beforeEach, describe, expect, it } from 'vitest';

import { ServerComponentClass } from '@matreshka/client-bff-protocol/enums/server-component-class';
import type { PageConfig } from '@matreshka/client-bff-protocol/types/page-config';
import { PLATFORM } from '../../../platforms/base/platform';
import { TestPlatform } from '../../../platforms/tests/test-platform';
import { ComponentHubService } from '../../../services/component-hub.service';
import { ContextHubService } from '../../../services/context-hub.service';
import { PostmanService } from '../../../services/postman.service';
import { TestPostmanService } from '../../../services/tests/test-postman.service';
import { SERVER_COMPONENTS } from '../server-components-injection-token';
import { PageDependencies } from './page-config';
import { PageComponent } from './page.component';

describe('PageComponent', () => {
  let fixture: ComponentFixture<PageComponent>;
  let contextHub: ContextHubService;
  let postman: TestPostmanService;
  let title: Title;
  let componentHub: ComponentHubService;
  const configId = 'page-title-test';

  async function initContext(
    contextId: string,
    values: Record<string, unknown> = {},
  ) {
    const init$ = contextHub.init$(contextId);
    postman.incomingMessage$.next(createContextInitMessage(contextId, values));
    await firstValueFrom(init$);
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [PageComponent],
      providers: [
        ComponentHubService,
        ContextHubService,
        Title,
        {
          provide: PostmanService,
          useClass: TestPostmanService,
        },
        {
          provide: SERVER_COMPONENTS,
          useValue: {
            [ServerComponentClass.Page]: {
              component: PageComponent,
              dependencies: PageDependencies,
            },
          },
        },
        {
          provide: PLATFORM,
          useClass: TestPlatform,
        },
      ],
    });

    contextHub = TestBed.inject(ContextHubService);
    postman = TestBed.inject(PostmanService) as unknown as TestPostmanService;
    title = TestBed.inject(Title);
    componentHub = TestBed.inject(ComponentHubService);

    const config: PageConfig = {
      id: configId,
      class: ServerComponentClass.Page,
      properties: {
        title: 'Hello @{ctx-user.name}',
        content: [],
        overlays: [],
      },
    };

    componentHub.registerConfig(config);

    fixture = TestBed.createComponent(PageComponent);
    fixture.componentRef.setInput('id', configId);
    fixture.detectChanges();
  });

  it('вешает класс surface только при properties.surface === true', () => {
    expect(
      (fixture.nativeElement as HTMLElement).classList.contains('surface'),
    ).toBe(false);

    const surfaceConfigId = 'page-surface-test';
    componentHub.registerConfig({
      id: surfaceConfigId,
      class: ServerComponentClass.Page,
      properties: {
        title: 'Surface',
        content: [],
        overlays: [],
        surface: true,
      },
    });
    const surfaceFixture = TestBed.createComponent(PageComponent);
    surfaceFixture.componentRef.setInput('id', surfaceConfigId);
    surfaceFixture.detectChanges();

    expect(
      (surfaceFixture.nativeElement as HTMLElement).classList.contains(
        'surface',
      ),
    ).toBe(true);
  });

  it('обновляет document title при изменении контекста в плейсхолдере', async () => {
    await initContext('ctx-user', { name: 'John' });
    expect(title.getTitle()).toBe('Hello John');

    contextHub.setValues('ctx-user', [{ key: 'name', value: 'Alice' }]);
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(title.getTitle()).toBe('Hello Alice');
  });
});
