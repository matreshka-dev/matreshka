import { AsyncPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  input,
  OnChanges,
  SimpleChanges,
  ViewEncapsulation,
} from '@angular/core';
import { Observable } from 'rxjs';
import { ColorSchemeStatusService } from '../../../services/color-scheme-status.service';
import { ComponentHubService } from '../../../services/component-hub.service';
import { ContextHubService } from '../../../services/context-hub.service';
import { NetworkStatusService } from '../../../services/network-status.service';
import { PostmanService } from '../../../services/postman.service';
import { watchConditions$ } from '../../../utils/watch-conditions';
import { ServerComponent } from '../server-component';
import { ServerComponentConfig } from '../server-component-config';
import { ServerComponentWrapperComponent } from '../server-component-wrapper/server-component-wrapper.component';
import {
  displayWithLeaveAnimation$,
  hasAnimateComponentHide,
} from '../utils/display-with-leave-animation';

@Component({
  selector: 'app-server-components-list',
  imports: [AsyncPipe, ServerComponentWrapperComponent],
  templateUrl: './server-components-list.component.html',
  styleUrl: './server-components-list.component.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ServerComponentsListComponent implements OnChanges {
  components = input.required<ServerComponentConfig[]>();
  contextHub = inject(ContextHubService);
  destroyRef = inject(DestroyRef);
  cdr = inject(ChangeDetectorRef);
  componentHub = inject(ComponentHubService);
  elementRef = inject(ElementRef);
  postman = inject(PostmanService);
  networkStatus = inject(NetworkStatusService);
  colorSchemeStatus = inject(ColorSchemeStatusService);
  conditions$ = new WeakMap<ServerComponentConfig, Observable<boolean>>();
  /** Учитывает leave-анимацию при переходе conditions true → false. */
  display$ = new WeakMap<ServerComponentConfig, Observable<boolean>>();

  ngOnChanges(changes: SimpleChanges): void {
    if ('components' in changes) {
      this.conditions$ = new WeakMap();
      this.display$ = new WeakMap();
      this.components().forEach((component) => {
        const conditions$ = this.prepareConditions(component);
        this.conditions$.set(component, conditions$);
        this.display$.set(
          component,
          this.prepareDisplay(component, conditions$),
        );
      });
    }
  }

  private prepareConditions(
    config: ServerComponentConfig,
  ): Observable<boolean> {
    const entryId = this.componentHub.getEntryId(config.id)!;
    return watchConditions$({
      conditions: config.conditions,
      conditionsMet: (conditions) =>
        this.componentHub.conditionsMet(conditions),
      contextChange$: this.contextHub.change$,
      replacePlaceholders: (key) => this.contextHub.replacePlaceholders(key),
      connected$: this.postman.connected$,
      online$: this.networkStatus.online$,
      colorScheme$: this.colorSchemeStatus.scheme$,
      untilStop$: this.componentHub.entryDestroy$(entryId),
      freeze: {
        configId: config.id,
        isFrozen: (id) => this.componentHub.isConfigFrozen(id),
        unfreezeConfig$: this.componentHub.unfreezeConfig$,
      },
    });
  }

  private prepareDisplay(
    config: ServerComponentConfig,
    conditions$: Observable<boolean>,
  ): Observable<boolean> {
    return displayWithLeaveAnimation$(conditions$, {
      getElement: () => {
        const instances = this.componentHub.getInstances(config.id);
        if (instances.length === 0) {
          return undefined;
        }
        return (
          instances[0] as ServerComponent<ServerComponentConfig>
        ).renderRoot();
      },
      hasHideAnimation: () => hasAnimateComponentHide(config.interactions),
      runHide: () => {
        const instances = this.componentHub.getInstances(config.id);
        if (instances.length === 0) {
          return Promise.resolve([]);
        }
        return (
          instances[0] as ServerComponent<ServerComponentConfig>
        ).animateInteraction('hide');
      },
    });
  }
}
