import { WebPlugin } from '@capacitor/core';
import type { GetBufferedLogsResult } from './definitions.js';

/** В браузере нативного кода нет — и логов тоже. */
export class NativeLogWeb extends WebPlugin {
  async getBufferedLogs(): Promise<GetBufferedLogsResult> {
    return { entries: [] };
  }
}
