import type { CSSProperties } from "react";

/** Paper Trails colors and typography used by the engineering diagrams. */

export const SIGNAL = "#dfb64e";

export const ENAMEL = "#3d6265";

export const STEEL = "#352c23";
export const STEEL_SOFT = "#c4b696";

export const SIGN_WHITE = "#faf3df";
export const CHALK = "#eee4ca";
export const SIGN_INK = "#352c23";
export const SIGN_INK_SOFT = "#71634e";
export const BOARD_INK = "#352c23";

export const RED = "#99506a";
export const GREEN = "#496d50";

export const RULE = "#d2c29c";
export const RULE_STRONG = "#b7a47c";

export const EASE_OUT = "cubic-bezier(.22, 1, .36, 1)";

export const SIGN =
  'var(--font-sign, "Archivo", "Helvetica Neue", Arial, sans-serif)';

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
