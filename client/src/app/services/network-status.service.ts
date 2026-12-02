import { Injectable, inject } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { WINDOW } from '../tokens/window';

/**
 * Глобальный статус сети по {@link Navigator.onLine} и событиям window
 * `online` / `offline`. Не отражает доступность BFF.
 */
@Injectable({
  providedIn: 'root',
})
export class NetworkStatusService {
  private readonly window = inject(WINDOW, { optional: true });

  readonly online$ = new BehaviorSubject<boolean>(this.readOnline());

  private readonly onOnline = () => this.online$.next(true);
  private readonly onOffline = () => this.online$.next(false);

  constructor() {
    this.window?.addEventListener('online', this.onOnline);
    this.window?.addEventListener('offline', this.onOffline);
  }

  online(): boolean {
    return this.online$.value;
  }

  private readOnline(): boolean {
    const onLine = this.window?.navigator?.onLine;
    if (typeof onLine !== 'boolean') {
      // SSR / нет window — не считаем offline, чтобы не ломать гидрацию.
      return true;
    }
    return onLine;
  }
}
