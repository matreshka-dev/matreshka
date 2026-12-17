import { WebPlugin } from '@capacitor/core';
/** В браузере нативного кода нет — и логов тоже. */
export class NativeLogWeb extends WebPlugin {
    async getBufferedLogs() {
        return { entries: [] };
    }
}
