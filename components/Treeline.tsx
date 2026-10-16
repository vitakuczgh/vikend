/** Silueta lesa jako přechod do tmavé sekce. Barvu bere z `currentColor` (text-*).
 *  Les je statický SVG soubor použitý jako maska, takže nezvětšuje HTML stránky. */
export function Treeline({ className = '', seed = 1 }: { className?: string; seed?: number }) {
  const mask = `url("/les/${seed}") repeat-x center bottom / auto 100%`
  return (
    <div
      aria-hidden
      className={`-mb-px h-20 w-full bg-current sm:h-28 ${className}`}
      style={{ mask, WebkitMask: mask }}
    />
  )
}

/** Měkká vlna (kopce) jako přechod z tmavé sekce zpět do světlé. */
export function Hills({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1440 80"
      preserveAspectRatio="none"
      className={`-mt-px block h-10 w-full sm:h-16 ${className}`}
      fill="currentColor"
    >
      <path d="M0 0H1440V34C1300 70 1180 76 1040 52S760 8 600 30 300 82 160 64 40 30 0 40Z" />
    </svg>
  )
}
