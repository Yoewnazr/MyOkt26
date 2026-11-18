import { useId } from "react";

interface BrandLogoProps {
  /** Applied to the <svg> element; control size via Tailwind (e.g. "size-7"). */
  className?: string;
  /** When true, renders full-bleed (no rounded corners) for favicon contexts. */
  square?: boolean;
}

/**
 * MyOkt26 brand mark: a rounded (or full-bleed) electric-blue tile with a
 * white "M" monogram and a medical ECG pulse. The mark is an inline SVG so it
 * stays crisp at every size and inherits no external assets.
 */
export function BrandLogo({ className, square = false }: BrandLogoProps) {
  const gradientId = useId();

  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      role="img"
      aria-label="MyOkt26"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient
          id={gradientId}
          x1="0"
          y1="0"
          x2="48"
          y2="48"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#4A8BFF" />
          <stop offset="1" stopColor="#2563EB" />
        </linearGradient>
      </defs>
      <rect
        width="48"
        height="48"
        rx={square ? 0 : 10}
        fill={`url(#${gradientId})`}
      />
      <g stroke="#ffffff" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 31 V15 L24 26 L34 15 V31" strokeWidth="4.4" />
        <path
          d="M11.5 36.5 H16 L18 31.5 L21 41.5 L24 31.5 L26 36.5 H36.5"
          strokeWidth="2.6"
        />
      </g>
    </svg>
  );
}
