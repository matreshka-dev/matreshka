import { registerPageBackground } from './register-colors';

/**
 * Синхронизирует фон документа со страницей с `surface: true`.
 *
 * Класс ставится на `html`, но несёт только `--page-background-color` (см.
 * `registerPageBackground`), поэтому не окрашивает оверлеи внутри `html`.
 * Нужно для canvas под view transition: при `fade-out` old(root) сквозь
 * `::view-transition` виден фон документа, и без него в тёмной теме всплывает
 * белый.
 */
export function syncPageBackgroundToDocument(
  document: Document,
  paletteId: string | undefined,
  appliedClasses: Set<string>,
): void {
  appliedClasses.forEach((className) => {
    document.documentElement.classList.remove(className);
  });
  appliedClasses.clear();
  if (!paletteId) {
    return;
  }
  registerPageBackground(document, paletteId);
  const className = `page-background-${paletteId}`;
  document.documentElement.classList.add(className);
  appliedClasses.add(className);
}
