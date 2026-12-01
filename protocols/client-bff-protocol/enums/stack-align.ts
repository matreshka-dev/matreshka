/**
 * Значения CSS `align-items` для `align.main` у `stack`.
 *
 * Грамматика CSS Box Alignment Module Level 3:
 * `normal | stretch | <baseline-position> | [ <overflow-position>? <self-position> ]`
 *
 * @see https://www.w3.org/TR/css-align-3/#align-items-property
 * @see https://developer.mozilla.org/en-US/docs/Web/CSS/align-items
 */
export enum StackMainAxisAlign {
  Normal = "normal",
  Stretch = "stretch",

  Baseline = "baseline",
  FirstBaseline = "first baseline",
  LastBaseline = "last baseline",

  Start = "start",
  End = "end",
  Center = "center",
  SelfStart = "self-start",
  SelfEnd = "self-end",
  FlexStart = "flex-start",
  FlexEnd = "flex-end",

  SafeStart = "safe start",
  SafeEnd = "safe end",
  SafeCenter = "safe center",
  SafeSelfStart = "safe self-start",
  SafeSelfEnd = "safe self-end",
  SafeFlexStart = "safe flex-start",
  SafeFlexEnd = "safe flex-end",

  UnsafeStart = "unsafe start",
  UnsafeEnd = "unsafe end",
  UnsafeCenter = "unsafe center",
  UnsafeSelfStart = "unsafe self-start",
  UnsafeSelfEnd = "unsafe self-end",
  UnsafeFlexStart = "unsafe flex-start",
  UnsafeFlexEnd = "unsafe flex-end",
}

/**
 * Значения CSS `justify-content` для `align.cross` у `stack`.
 *
 * Грамматика CSS Box Alignment Module Level 3:
 * `normal | <content-distribution> | [ <overflow-position>? [ <content-position> | left | right ] ]`
 *
 * @see https://www.w3.org/TR/css-align-3/#propdef-justify-content
 * @see https://developer.mozilla.org/en-US/docs/Web/CSS/justify-content
 */
export enum StackCrossAxisAlign {
  Normal = "normal",

  SpaceBetween = "space-between",
  SpaceAround = "space-around",
  SpaceEvenly = "space-evenly",
  Stretch = "stretch",

  Start = "start",
  End = "end",
  Center = "center",
  FlexStart = "flex-start",
  FlexEnd = "flex-end",
  Left = "left",
  Right = "right",

  SafeStart = "safe start",
  SafeEnd = "safe end",
  SafeCenter = "safe center",
  SafeFlexStart = "safe flex-start",
  SafeFlexEnd = "safe flex-end",
  SafeLeft = "safe left",
  SafeRight = "safe right",

  UnsafeStart = "unsafe start",
  UnsafeEnd = "unsafe end",
  UnsafeCenter = "unsafe center",
  UnsafeFlexStart = "unsafe flex-start",
  UnsafeFlexEnd = "unsafe flex-end",
  UnsafeLeft = "unsafe left",
  UnsafeRight = "unsafe right",
}
