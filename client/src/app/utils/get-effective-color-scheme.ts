export type EffectiveColorScheme = 'light' | 'dark';

/**
 * Эффективная цветовая схема документа: forced `data-color-scheme`,
 * иначе `prefers-color-scheme` (как CSS color tokens / status bar).
 */
export function getEffectiveColorScheme(
  documentRef: Document,
  matchMedia?: (query: string) => MediaQueryList,
): EffectiveColorScheme {
  const forced = documentRef.documentElement.getAttribute('data-color-scheme');
  if (forced === 'dark') {
    return 'dark';
  }
  if (forced === 'light') {
    return 'light';
  }

  const media =
    matchMedia ??
    documentRef.defaultView?.matchMedia?.bind(documentRef.defaultView);
  if (media?.('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}
