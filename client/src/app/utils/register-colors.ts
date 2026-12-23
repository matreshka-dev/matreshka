import { ColorRole } from '@matreshka/client-bff-protocol/enums/color-role';
import {
  ColorToken,
  type ColorTokenPalette,
} from '@matreshka/client-bff-protocol/types/color-token';
import {
  COLOR_TOKEN_STATES,
  resolveColorTokenTransitions,
  type ColorTokenState,
} from './resolve-color-token-transitions';
import { serializeColorTokenMask } from './serialize-color-token-mask';

let knownColors: Record<string, ColorToken> = {};
let knownDefaultColors: Partial<Record<ColorRole, string>> = {};
const knownColorRoles = new Set<string>();

const STATE_VAR_SUFFIX: Record<ColorTokenState, string> = {
  default: '',
  hover: '_hover',
  active: '_active',
  focus: '_focus',
};

export function registerColorRole(
  document: Document,
  paletteId: string,
  role: ColorRole,
) {
  const colorToken = knownColors[paletteId];
  if (!colorToken) {
    throw new Error(`Color token ${paletteId} not found`);
  }
  const classKey = paletteId + '-' + role;
  if (knownColorRoles.has(classKey)) {
    return;
  }
  knownColorRoles.add(classKey);

  const normalizedToken = normalizeToken(colorToken);

  const resolvedTransitions = resolveColorTokenTransitions(
    colorToken.transition,
  );

  const style = document.createElement('style');

  const cssVars = (mode: 'light' | 'dark') => {
    const vars: Record<string, string | undefined> = {
      [`--${role}-color`]: normalizedToken[mode].default,
      [`--${role}-color_hover`]:
        normalizedToken[mode].hover ?? normalizedToken[mode].default,
      [`--${role}-color_active`]:
        normalizedToken[mode].active ?? normalizedToken[mode].default,
      [`--${role}-color_focus`]:
        normalizedToken[mode].focus ?? normalizedToken[mode].default,
    };
    for (const state of COLOR_TOKEN_STATES) {
      const resolved = resolvedTransitions[state];
      if (!resolved) {
        continue;
      }
      const suffix = STATE_VAR_SUFFIX[state];
      vars[`--${role}-color-transition-duration${suffix}`] =
        `${resolved.duration}ms`;
      vars[`--${role}-color-transition-timing-function${suffix}`] =
        resolved.timingFunction;
    }
    vars[`--${role}-color-mask-image`] = colorToken.mask
      ? serializeColorTokenMask(colorToken.mask)
      : 'none';
    return Object.entries(vars)
      .filter(([, value]) => value !== undefined)
      .map(([key, value]) => `  ${key}: ${value};`)
      .join('\n');
  };

  const rule = (selector: string, mode: 'light' | 'dark') =>
    `${selector} {\n${cssVars(mode)}\n}`;

  const classSelector = `.color-token-${classKey}`;
  const parts = [
    rule(classSelector, 'light'),
    `@media (prefers-color-scheme: dark) {\n${rule(classSelector, 'dark')}\n}`,
    rule(`html[data-color-scheme="dark"] ${classSelector}`, 'dark'),
    rule(`html[data-color-scheme="light"] ${classSelector}`, 'light'),
  ];
  style.innerHTML = parts.join('\n');
  // Важно указывать зависимость конкретных цветов от тонов каждый раз при установке новой палитры, иначе будет браться из основной палитры
  document.getElementsByTagName('head')[0].appendChild(style);
}

export function registerColors(palette: Record<string, ColorToken>) {
  knownColors = palette;
}

/** Глобальные роли из handshake (`settings.colors.default`) — фолбэк для страниц. */
export function registerDefaultColors(
  colors: Partial<Record<ColorRole, string>>,
) {
  knownDefaultColors = colors;
}

export function getDefaultColor(role: ColorRole): string | undefined {
  return knownDefaultColors[role];
}

const knownPageBackgrounds = new Set<string>();

function normalizeToken(colorToken: ColorToken): {
  light: ColorTokenPalette;
  dark: ColorTokenPalette;
} {
  return 'light' in colorToken && 'dark' in colorToken
    ? colorToken
    : {
        light: colorToken,
        dark: colorToken,
      };
}

/**
 * Регистрирует класс `page-background-<id>` для `html`, выставляющий только
 * `--page-background-color` (без ролей цвета).
 *
 * Отдельная переменная, а не `.color-token-<id>-background`: `html` — общий
 * предок страницы и всех оверлеев (включая app-level), поэтому роль на `html`
 * унаследовалась бы в оверлеи без собственных `colors`. Фон нужен только
 * canvas под снимками view transition, когда `old(root)` растворяется.
 *
 * Селектор матчит сам `html` (как и `[data-color-scheme]`), а не потомка.
 */
export function registerPageBackground(document: Document, paletteId: string) {
  const colorToken = knownColors[paletteId];
  if (!colorToken) {
    throw new Error(`Color token ${paletteId} not found`);
  }
  if (knownPageBackgrounds.has(paletteId)) {
    return;
  }
  knownPageBackgrounds.add(paletteId);

  const normalizedToken = normalizeToken(colorToken);
  const classSelector = `html.page-background-${paletteId}`;
  const rule = (selector: string, mode: 'light' | 'dark') =>
    `${selector} {\n  --page-background-color: ${normalizedToken[mode].default};\n}`;

  const style = document.createElement('style');
  style.innerHTML = [
    rule(classSelector, 'light'),
    `@media (prefers-color-scheme: dark) {\n${rule(classSelector, 'dark')}\n}`,
    rule(`html[data-color-scheme="dark"].page-background-${paletteId}`, 'dark'),
    rule(
      `html[data-color-scheme="light"].page-background-${paletteId}`,
      'light',
    ),
  ].join('\n');
  document.getElementsByTagName('head')[0].appendChild(style);
}
