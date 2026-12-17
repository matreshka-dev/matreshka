import { WebPlugin } from '@capacitor/core';
import type { GetBufferedLogsResult } from './definitions.js';
/** В браузере нативного кода нет — и логов тоже. */
export declare class NativeLogWeb extends WebPlugin {
    getBufferedLogs(): Promise<GetBufferedLogsResult>;
}
