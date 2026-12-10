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
  private readonly window = inject(WINDOW);

  readonly online$ = new BehaviorSubject<boolean>(this.window.navigator.onLine);

  private readonly onOnline = () => this.online$.next(true);
  private readonly onOffline = () => this.online$.next(false);

  constructor() {
    this.window.addEventListener('online', this.onOnline);
    this.window.addEventListener('offline', this.onOffline);
  }

  online(): boolean {
    return this.online$.value;
  }
}
