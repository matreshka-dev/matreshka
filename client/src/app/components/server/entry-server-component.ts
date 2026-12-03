import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  PLATFORM_ID,
} from '@angular/core';
import type { EntryServerComponentConfig } from '@matreshka/client-bff-protocol/types/entry-server-component-config';
import { distinctUntilChanged, merge } from 'rxjs';
import { ColorSchemeStatusService } from '../../services/color-scheme-status.service';
import { NetworkStatusService } from '../../services/network-status.service';
import { ServerComponent } from './server-component';
import { registerWebMcpTools } from './webmcp/register-entry-tools';

@Component({
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export abstract class EntryServerComponent<
  T extends EntryServerComponentConfig,
> extends ServerComponent<T> {
  protected readonly platformId = inject(PLATFORM_ID);
  private readonly networkStatus = inject(NetworkStatusService);
  private readonly colorSchemeStatus = inject(ColorSchemeStatusService);
  private unregisterWebMcpTools: () => void = () => undefined;

  override ngOnInit() {
    super.ngOnInit();
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    this.unregisterWebMcpTools = registerWebMcpTools(
      this.document,
      this._configSignal()?.tools,
      this.postman,
      {
        conditionsMet: (conditions) =>
          this.componentHub.conditionsMet(conditions),
        contextChange$: this.contextHub.change$,
        connectionChange$: merge(
          this.postman.connected$.pipe(distinctUntilChanged()),
          this.networkStatus.online$.pipe(distinctUntilChanged()),
          this.colorSchemeStatus.scheme$.pipe(distinctUntilChanged()),
        ),
        replacePlaceholders: (key) => this.contextHub.replacePlaceholders(key),
      },
    );
  }

  override ngOnDestroy() {
    this.unregisterWebMcpTools();
    super.ngOnDestroy();
  }

  protected override enterInteractionType(): 'enter' {
    return 'enter';
  }

  protected override leaveInteractionType(): 'leave' {
    return 'leave';
  }
}
