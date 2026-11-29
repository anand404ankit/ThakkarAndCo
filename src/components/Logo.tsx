type LogoProps = {
  /** Show the "Thakkar & Co." wordmark beside the mark. */
  withWordmark?: boolean;
  /** Show the "Direct & Indirect Tax" tagline under the wordmark. */
  withTagline?: boolean;
  /** Mark size in pixels. */
  size?: number;
  className?: string;
};

export function LogoMark({ size = 40, className }: { size?: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 305 305"
      width={size}
      height={size}
      className={className}
      role="img"
      aria-label="Thakkar & Co."
    >
      <rect width="305" height="305" rx="76" fill="var(--color-brand)" />
      <rect x="69" y="122" width="114" height="16" rx="3" fill="#E5E2DD" />
      <rect x="69" y="76" width="168" height="26" rx="3" fill="#FFFFFF" />
      <rect x="139" y="76" width="27" height="157" rx="3" fill="#FFFFFF" />
    </svg>
  );
}

export function Logo({ withWordmark = true, withTagline = false, size = 40, className }: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-3 ${className ?? ""}`}>
      <LogoMark size={size} />
      {withWordmark && (
        <span className="flex flex-col leading-tight">
          <span className="font-display text-lg font-semibold tracking-tight text-ink">
            Thakkar <span className="text-brand">&amp;</span> Co.
          </span>
          {withTagline && (
            <span className="font-display text-xs tracking-wide text-muted">
              Direct &amp; Indirect Tax
            </span>
          )}
        </span>
      )}
    </span>
  );
}
