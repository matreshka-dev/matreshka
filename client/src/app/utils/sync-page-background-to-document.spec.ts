import { beforeEach, describe, expect, it } from 'vitest';
import { registerColors } from './register-colors';
import { syncPageBackgroundToDocument } from './sync-page-background-to-document';

describe('syncPageBackgroundToDocument', () => {
  let appliedClasses: Set<string>;

  beforeEach(() => {
    appliedClasses = new Set<string>();
    Array.from(document.documentElement.classList)
      .filter((className) => className.startsWith('page-background-'))
      .forEach((className) =>
        document.documentElement.classList.remove(className),
      );
    registerColors({
      'page-bg-1': {
        light: { default: '#ffffff' },
        dark: { default: '#000000' },
      },
      'page-bg-2': {
        default: '#123456',
      },
    });
  });

  it('вешает page-background-класс на html и регистрирует только --page-background-color', () => {
    syncPageBackgroundToDocument(document, 'page-bg-1', appliedClasses);

    expect(
      document.documentElement.classList.contains('page-background-page-bg-1'),
    ).toBe(true);
    const css = Array.from(document.head.querySelectorAll('style'))
      .map((style) => style.innerHTML)
      .join('\n');
    expect(css).toContain('--page-background-color: #ffffff');
    expect(css).toContain('--page-background-color: #000000');
    expect(css).not.toContain('--background-color');
  });

  it('заменяет фон при переходе на другую страницу', () => {
    syncPageBackgroundToDocument(document, 'page-bg-1', appliedClasses);
    syncPageBackgroundToDocument(document, 'page-bg-2', appliedClasses);

    expect(
      document.documentElement.classList.contains('page-background-page-bg-1'),
    ).toBe(false);
    expect(
      document.documentElement.classList.contains('page-background-page-bg-2'),
    ).toBe(true);
  });

  it('снимает фон, если у страницы нет background-токена', () => {
    syncPageBackgroundToDocument(document, 'page-bg-1', appliedClasses);
    syncPageBackgroundToDocument(document, undefined, appliedClasses);

    expect(
      Array.from(document.documentElement.classList).some((className) =>
        className.startsWith('page-background-'),
      ),
    ).toBe(false);
  });
});
