import type { CSSProperties } from "react";

/** Shared travel-journal palette. Legacy export names keep the engineering
 * diagrams and retained components on the same tokens during the retheme. */

export const SIGNAL = "#dfb64e";
export const SIGNAL_DEEP = "#c69a36";
export const SIGNAL_LAMP = "#dfb64e";
export const SIGNAL_INK_SOFT = "#725b2e";

export const ENAMEL = "#3d6265";
export const ENAMEL_LIT = "#385b5e";
export const ENAMEL_INK = "#3d6265";
export const ENAMEL_INK_SOFT = "#f0e8d2";

export const STEEL = "#352c23";
export const STEEL_SOFT = "#c4b696";
export const BOARD = "#eee2bf";
export const BOARD_LIT = "#e5d5ac";

export const SIGN_WHITE = "#faf3df";
export const CHALK = "#eee4ca";
export const SIGN_INK = "#352c23";
export const SIGN_INK_SOFT = "#71634e";
export const BOARD_INK = "#352c23";
export const BOARD_INK_SOFT = "#71634e";
export const DISABLED_TEXT = "#817154";

export const RED = "#99506a";
export const RED_LAMP = "#99506a";
export const GREEN = "#496d50";
export const GREEN_LAMP = "#496d50";

export const RULE = "#d2c29c";
export const RULE_STRONG = "#b7a47c";
export const RULE_DARK = "#c4b696";

export const EASE_OUT = "cubic-bezier(.22, 1, .36, 1)";
export const EASE_IN = "cubic-bezier(.5, 0, .78, .2)";

export const SIGN =
  'var(--font-sign, "Archivo", "Helvetica Neue", Arial, sans-serif)';
export const DISPLAY = "var(--font-typewriter), Georgia, serif";
export const BODY = SIGN;

export const TABULAR: CSSProperties = {
  fontVariantNumeric: "tabular-nums",
  fontFeatureSettings: '"tnum" 1',
};

export const TYPE = {
  MICRO: "0.70rem",
  LABEL: "0.75rem",
  CONTROL: "0.82rem",
  META: "0.82rem",
  COPY: "0.9rem",
  BODY: "1.0rem",
  LEDE: "1.14rem",
  TITLE: "1.32rem",
  SUBHEAD: "1.5rem",
} as const;

export const FOCUS_RING = "#99506a";
export const FOCUS_RING_LIGHT = "#352c23";

export const ACCENT_TEXT = SIGNAL;
export const ACCENT = SIGNAL;
export const INK = STEEL;
export const CANVAS = SIGN_WHITE;
