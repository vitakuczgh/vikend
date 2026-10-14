// Dlaždice se smrky různé výšky (240×100), opakuje se do šířky přes CSS masku,
// takže se stromy nikdy nedeformují. Barvu bere z `currentColor` (text-*).
const tile = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 100"><path d="M22 28L33.8 44.2L27.9 41.7L37.5 60.4L29.8 57.9L41.3 76.6L31.6 74.1L45 92.8L25 100L19 100L-1 92.8L12.4 74.1L2.7 76.6L14.2 57.9L6.5 60.4L16.1 41.7L10.2 44.2ZM64 2L78.9 24.1L71.4 20.6L83.6 46.1L73.8 42.7L88.3 68.2L76.1 64.7L93 90.2L67 100L61 100L35 90.2L51.9 64.7L39.7 68.2L54.2 42.7L44.4 46.1L56.6 20.6L49.1 24.1ZM104 40L114.3 53.5L109.1 51.4L117.5 67L110.8 64.9L120.8 80.5L112.4 78.4L124 94L107 100L101 100L84 94L95.6 78.4L87.3 80.5L97.3 64.9L90.5 67L98.9 51.4L93.8 53.5ZM142 14L155.3 33.4L148.7 30.3L159.6 52.7L150.8 49.7L163.8 72.1L152.9 69L168 91.4L145 100L139 100L116 91.4L131.1 69L120.2 72.1L133.2 49.7L124.4 52.7L135.3 30.3L128.7 33.4ZM182 34L193.3 48.9L187.6 46.5L196.8 63.7L189.4 61.4L200.4 78.6L191.2 76.2L204 93.4L185 100L179 100L160 93.4L172.8 76.2L163.6 78.6L174.6 61.4L167.2 63.7L176.4 46.5L170.7 48.9ZM218 0L232.3 22.5L225.2 19L236.9 45L227.4 41.5L241.4 67.5L229.7 64L246 90L221 100L215 100L190 90L206.3 64L194.6 67.5L208.6 41.5L199.1 45L210.8 19L203.7 22.5ZM0 94H240V100H0Z"/></svg>`,
)}`

/** Silueta lesa jako přechod do tmavé sekce (dekorace podle loga). */
export function Treeline({ className = '' }: { className?: string }) {
  const mask = `url("${tile}") repeat-x left bottom / auto 100%`
  return (
    <div
      aria-hidden
      className={`-mb-px h-14 w-full bg-current sm:h-20 ${className}`}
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
