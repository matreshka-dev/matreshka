/**
 * Поддерживаемые типы визуальных эффектов анимации компонента (контракт BFF ↔ клиент).
 * Для blur, backdropBlur и translate на keyframes: число (blur трактуется как px) или `{ value, unit: DimensionalUnit }`.
 * Для rotate: число в градусах (CSS `rotate(...deg)`).
 */
export enum ComponentAnimationEffect {
  Blur = "blur",
  BackdropBlur = "backdropBlur",
  Opacity = "opacity",
  TranslateX = "translateX",
  TranslateY = "translateY",
  Rotate = "rotate",
}
