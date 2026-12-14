/**
 * Eventra brand emblem and wordmark styled in TransitOps's signature palette:
 * Warm Amber Gold (#d97706 / #b45309) in light mode and Electric Lime (#ccff00) in dark mode.
 */
export function BrandMark({ size = "md", variant = "auto" }) {
  const dimensions =
    size === "xl"
      ? "w-20 h-20 rounded-2xl"
      : size === "lg"
        ? "w-12 h-12 rounded-xl"
        : size === "sm"
          ? "w-9 h-9 rounded-xl"
          : "w-10 h-10 rounded-xl";

  const iconSize =
    size === "xl" ? 40 : size === "lg" ? 26 : size === "sm" ? 20 : 22;

  const badgeColors =
    variant === "onDark"
      ? "bg-electric-lime text-black ring-1 ring-white/15 shadow-[0_0_24px_rgba(204,255,0,0.34)]"
      : "bg-amber-brand text-white ring-1 ring-amber-ink/20 shadow-md shadow-amber-brand/25 dark:bg-electric-lime dark:text-black dark:ring-white/15 dark:shadow-[0_0_20px_rgba(204,255,0,0.34)]";

  return (
    <span
      className={`${dimensions} ${badgeColors} inline-flex items-center justify-center shrink-0 transition-colors`}
    >
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M3.5 9C3.5 7.61929 4.61929 6.5 6 6.5H22C23.3807 6.5 24.5 7.61929 24.5 9V11.35C23.0364 11.6152 21.925 12.8938 21.925 14.43C21.925 15.9662 23.0364 17.2448 24.5 17.51V19.5C24.5 20.8807 23.3807 22 22 22H6C4.61929 22 3.5 20.8807 3.5 19.5V17.51C4.96361 17.2448 6.075 15.9662 6.075 14.43C6.075 12.8938 4.96361 11.6152 3.5 11.35V9Z"
          fill="currentColor"
          fillOpacity="0.16"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path
          d="M11 9.75V18.75"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeDasharray="2 2.75"
        />
        <path
          d="M14.75 12.25H19.5M14.75 16H18.25"
          stroke="currentColor"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

export function BrandLogo({ size = "md", variant = "auto" }) {
  const textSize =
    size === "xl"
      ? "text-4xl sm:text-5xl"
      : size === "lg"
        ? "text-3xl"
        : size === "sm"
          ? "text-xl"
          : "text-2xl";

  const gapSize =
    size === "xl" ? "gap-3.5" : size === "lg" ? "gap-3" : "gap-2.5";

  const primaryTone =
    variant === "onDark" ? "text-white" : "text-[#191816] dark:text-white";

  const accentTone =
    variant === "onDark"
      ? "text-electric-lime drop-shadow-[0_0_12px_rgba(204,255,0,0.28)]"
      : "text-amber-brand-hover dark:text-electric-lime dark:drop-shadow-[0_0_12px_rgba(204,255,0,0.28)]";

  return (
    <span
      className={`inline-flex items-center ${gapSize} select-none whitespace-nowrap shrink-0`}
    >
      <BrandMark size={size} variant={variant} />
      <span
        className={`font-brand ${textSize} font-extrabold tracking-[0.03em] uppercase leading-none [-webkit-text-stroke:0.45px_currentColor]`}
      >
        <span className={primaryTone}>Event</span>
        <span className={accentTone}>ra</span>
      </span>
    </span>
  );
}
