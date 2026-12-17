import type { CSSProperties } from "react";

export function Star({
  className = "",
  style,
}: {
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <svg
      className={className}
      style={style}
      viewBox="0 0 100 100"
      aria-hidden="true"
    >
      <path
        d="M50 2 62 35 98 36 70 58 79 94 50 73 20 94 29 58 2 36 38 35Z"
        fill="currentColor"
      />
    </svg>
  );
}
