import { Component, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ColorRole } from '@matreshka/client-bff-protocol/enums/color-role';
import { ServerComponentClass } from '@matreshka/client-bff-protocol/enums/server-component-class';
import { OverlayAnchor } from '@matreshka/client-bff-protocol/types/overlay';
import { BehaviorSubject } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ColorSchemeStatusService } from '../../../services/color-scheme-status.service';
import { ComponentHubService } from '../../../services/component-hub.service';
import { ContextHubService } from '../../../services/context-hub.service';
import { NetworkStatusService } from '../../../services/network-status.service';
import { PopupService } from '../../../services/popup.service';
import { PostmanService } from '../../../services/postman.service';
import { SERVER_COMPONENTS_LIST_COMPONENT } from '../../../tokens/server-components-list-component';
import * as colorRegister from '../../../utils/register-colors';
import type {
  Overlay,
  ServerComponentConfig,
} from '../../server/server-component-config';
import { OverlayHostComponent } from './overlay-host.component';

describe('OverlayHostComponent', () => {
  let fixture: ComponentFixture<OverlayHostComponent>;

  @Component({
    selector: 'app-stub-components-list',
    template: '',
    standalone: true,
  })
  class StubComponentsListComponent {
    @Input({ required: true }) components!: ServerComponentConfig[];
  }

  const childConfig: ServerComponentConfig = {
    id: 'overlay-child',
    class: ServerComponentClass.UnitTestDummy,
  };

  function baseOverlay(overrides: Partial<Overlay> = {}): Overlay {
    return {
      id: 'overlay-1',
      anchors: [OverlayAnchor.Top, OverlayAnchor.Start, OverlayAnchor.End],
      component: childConfig,
      ...overrides,
    };
  }

  beforeEach(async () => {
    colorRegister.registerColors({
      'test-scheme-1': {
        default: '#000000',
      },
    });

    await TestBed.configureTestingModule({
      imports: [OverlayHostComponent],
      providers: [
        {
          provide: ComponentHubService,
          useValue: {
            getEntryId: () => undefined,
            conditionsMet: () => true,
            getInstancesByComponentId: () => [],
            entryDestroy$: () => new BehaviorSubject(undefined),
          },
        },
        {
          provide: ContextHubService,
          useValue: {
            change$: new BehaviorSubject(undefined),
            replacePlaceholders: (key: string) => key,
          },
        },
        {
          provide: PostmanService,
          useValue: {
            connected$: new BehaviorSubject(true),
          },
        },
        {
          provide: NetworkStatusService,
          useValue: {
            online$: new BehaviorSubject(true),
          },
        },
        {
          provide: ColorSchemeStatusService,
          useValue: {
            scheme$: new BehaviorSubject('light'),
          },
        },
        {
          provide: PopupService,
          useValue: {},
        },
        {
          provide: SERVER_COMPONENTS_LIST_COMPONENT,
          useValue: StubComponentsListComponent,
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(OverlayHostComponent);
  });

  afterEach(() => {
    fixture.destroy();
  });

  it('ставит class.surface и color-классы на host при surface/colors', async () => {
    fixture.componentRef.setInput(
      'overlay',
      baseOverlay({
        surface: true,
        colors: {
          [ColorRole.Background]: 'test-scheme-1',
        },
      }),
    );
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const host = (
      fixture.nativeElement as HTMLElement
    ).querySelector<HTMLElement>('.overlay');
    expect(host).toBeTruthy();
    expect(host?.classList.contains('surface')).toBe(true);
    expect(
      host?.classList.contains('color-token-test-scheme-1-background'),
    ).toBe(true);
  });

  it('не ставит surface/color-классы без surface и colors', async () => {
    fixture.componentRef.setInput('overlay', baseOverlay());
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const host = (
      fixture.nativeElement as HTMLElement
    ).querySelector<HTMLElement>('.overlay');
    expect(host).toBeTruthy();
    expect(host?.classList.contains('surface')).toBe(false);
    expect(
      Array.from(host?.classList ?? []).some((cls) =>
        cls.startsWith('color-token-'),
      ),
    ).toBe(false);
  });
});
