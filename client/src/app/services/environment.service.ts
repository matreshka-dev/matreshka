import { HttpClient } from '@angular/common/http';
import { DOCUMENT, inject, Injectable } from '@angular/core';
import { from, switchMap } from 'rxjs';
import { WINDOW } from '../tokens/window';
import { SourceConfig } from '../types/source-config';
import { loadScript } from '../utils/load-script';

type EnvironmentConfig = { source: SourceConfig; debug: boolean };

type ErudaWindow = Window & { eruda?: { init(): void } };

@Injectable({
  providedIn: 'root',
})
export class EnvironmentService {
  http = inject(HttpClient);
  config!: EnvironmentConfig;
  window: ErudaWindow = inject(WINDOW);
  document = inject(DOCUMENT);
  constructor() {}

  initConfig() {
    return this.http
      .get<EnvironmentConfig>('assets/config.json?t=' + Math.random())
      .pipe(
        switchMap((config) => {
          this.config = config;
          return from(this.initDebugTools());
        }),
      );
  }

  private async initDebugTools(): Promise<void> {
    if (!this.debug()) {
      return;
    }
    console.log('Loading eruda...');
    await loadScript(this.document, 'https://cdn.jsdelivr.net/npm/eruda');
    console.log('Init eruda...');
    this.window.eruda?.init();
  }

  source() {
    return this.config.source;
  }

  debug() {
    return this.config.debug;
  }
}
