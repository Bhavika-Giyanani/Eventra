/**
 * High-contrast Eventra ticket emblem and wordmark styled with Incubyte's
 * signature deep forest teal (#014D43), electric lime (#D3FE73), and aqua (#5DC6D6).
 */
export function BrandMark({ size = "md" }) {
  const dimensions =
    size === "lg"
      ? "w-14 h-14 rounded-2xl"
      : size === "sm"
        ? "w-8 h-8 rounded-lg"
        : "w-9 h-9 rounded-xl";

  const iconSize = size === "lg" ? 30 : size === "sm" ? 18 : 20;

  return (
    <span
      className={`${dimensions} bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900 ring-1 ring-inset ring-brand-400/35 shadow-sm shadow-brand-900/25 dark:shadow-black/50 inline-flex items-center justify-center shrink-0`}
    >
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
        className="text-lime-300"
      >
        <path
          d="M3.5 9C3.5 7.61929 4.61929 6.5 6 6.5H22C23.3807 6.5 24.5 7.61929 24.5 9V11.35C23.0364 11.6152 21.925 12.8938 21.925 14.43C21.925 15.9662 23.0364 17.2448 24.5 17.51V19.5C24.5 20.8807 23.3807 22 22 22H6C4.61929 22 3.5 20.8807 3.5 19.5V17.51C4.96361 17.2448 6.075 15.9662 6.075 14.43C6.075 12.8938 4.96361 11.6152 3.5 11.35V9Z"
          fill="currentColor"
          fillOpacity="0.16"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <path
          d="M11 9.75V18.75"
          stroke="#5DC6D6"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="2 2.75"
        />
        <path
          d="M14.75 12.25H19.5M14.75 16H18.25"
          stroke="#EBFFF6"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

export function BrandLogo({ size = "md", variant = "auto" }) {
  const textSize =
    size === "lg"
      ? "text-4xl sm:text-5xl"
      : size === "sm"
        ? "text-xl"
        : "text-2xl";

  const primaryTone =
    variant === "onDark"
      ? "text-[#F1F1F2]"
      : "text-ink-950 dark:text-[#F1F1F2]";

  const accentTone =
    variant === "onDark"
      ? "text-lime-300"
      : "text-brand-700 dark:text-lime-300";

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <BrandMark size={size} />
      <span
        className={`font-brand ${textSize} font-bold tracking-[-0.02em] leading-none`}
      >
        <span className={primaryTone}>Event</span>
        <span className={accentTone}>ra</span>
      </span>
    </span>
  );
}
