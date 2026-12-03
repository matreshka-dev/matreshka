import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import {
  getEffectiveColorScheme,
  type EffectiveColorScheme,
} from '../utils/get-effective-color-scheme';

/**
 * Эффективная цветовая схема (`light` / `dark`): `data-color-scheme` или
 * `prefers-color-scheme`. Не preference `system`.
 */
@Injectable({
  providedIn: 'root',
})
export class ColorSchemeStatusService {
  private readonly document = inject(DOCUMENT);

  readonly scheme$ = new BehaviorSubject<EffectiveColorScheme>(
    this.readScheme(),
  );

  private mediaQuery: MediaQueryList | null = null;
  private readonly onMediaChange = () => this.refresh();

  constructor() {
    const matchMedia = this.document.defaultView?.matchMedia?.bind(
      this.document.defaultView,
    );
    if (!matchMedia) {
      return;
    }
    this.mediaQuery = matchMedia('(prefers-color-scheme: dark)');
    this.mediaQuery.addEventListener('change', this.onMediaChange);
  }

  scheme(): EffectiveColorScheme {
    return this.scheme$.value;
  }

  /** Перечитать схему после `applyColorSchemePreference` / смены ОС-темы. */
  refresh(): void {
    this.scheme$.next(this.readScheme());
  }

  private readScheme(): EffectiveColorScheme {
    return getEffectiveColorScheme(this.document);
  }
}
