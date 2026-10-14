// Generovaná silueta lesa. Stromy jsou náhodné, ale se pevným „seedem“,
// takže se mezi načteními (a mezi serverem a prohlížečem) nemění.

// Široké plátno: výška pruhu je pevná, šířka se jen ořízne po stranách,
// takže stromy se na širokém monitoru nezvětší ani neuříznou nahoře.
const WIDTH = 3840
const HEIGHT = 120

function random(seed: number) {
  // mulberry32
  let t = seed >>> 0
  return () => {
    t += 0x6d2b79f5
    let r = Math.imul(t ^ (t >>> 15), 1 | t)
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r)
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}

const n = (value: number) => Math.round(value * 10) / 10

/** Smrk z několika pater větví, lehce nesymetrický a nakloněný. */
function spruce(rand: () => number, cx: number, h: number, w: number) {
  const base = HEIGHT
  const top = base - h
  const tiers = 3 + Math.floor(rand() * 3)
  const lean = (rand() - 0.5) * w * 0.25
  const right: [number, number][] = [[cx + lean, top]]

  for (let i = 1; i <= tiers; i++) {
    const y = top + (h * 0.9 * i) / tiers
    const spread = (w / 2) * (0.3 + (0.7 * i) / tiers) * (0.85 + rand() * 0.3)
    const shift = lean * (1 - i / tiers)
    right.push([cx + shift + spread, y])
    if (i < tiers) right.push([cx + shift + spread * 0.45, y - h * 0.04])
  }

  const left = right
    .slice(1)
    .map(([x, y]) => [2 * cx - x + 2 * lean * (1 - (y - top) / h), y] as [number, number])
    .reverse()
  const trunk: [number, number][] = [
    [cx + w * 0.06, base],
    [cx - w * 0.06, base],
  ]
  return 'M' + [...right, ...trunk, ...left].map(([x, y]) => `${n(x)} ${n(y)}`).join('L') + 'Z'
}

/** Listnáč – koruna z několika kruhů na kmínku. */
function leafy(rand: () => number, cx: number, h: number, w: number) {
  const base = HEIGHT
  const r = w / 2
  const cy = base - h + r
  let d = `M${n(cx - w * 0.05)} ${base}L${n(cx - w * 0.05)} ${n(cy)}L${n(cx + w * 0.05)} ${n(cy)}L${n(cx + w * 0.05)} ${base}Z`
  const blobs = [
    [0, 0, 1],
    [-0.55, 0.35, 0.7],
    [0.55, 0.3, 0.75],
    [0, 0.55, 0.7],
  ]
  for (const [dx, dy, s] of blobs) {
    const br = r * s * (0.9 + rand() * 0.2)
    const bx = cx + dx * r
    const by = cy + dy * r
    d += `M${n(bx - br)} ${n(by)}a${n(br)} ${n(br)} 0 1 0 ${n(br * 2)} 0a${n(br)} ${n(br)} 0 1 0 ${n(-br * 2)} 0Z`
  }
  return d
}

function forest(
  seed: number,
  { minH, maxH, density, leafyChance }: { minH: number; maxH: number; density: number; leafyChance: number },
) {
  const rand = random(seed)
  let d = ''
  let x = -20
  while (x < WIDTH + 20) {
    const isLeafy = rand() < leafyChance
    // Listnáče jsou nižší než smrky, ať les nepřerůstají
    const h = isLeafy ? minH + rand() * (maxH - minH) * 0.45 : minH + rand() * (maxH - minH)
    const w = isLeafy ? h * (0.6 + rand() * 0.15) : h * (0.42 + rand() * 0.22)
    d += isLeafy ? leafy(rand, x, h, w) : spruce(rand, x, h, w)
    x += w * density * (0.55 + rand() * 0.6)
  }
  // Pás země, aby stromy plynule navázaly na sekci pod nimi
  return d + `M0 ${HEIGHT - 6}H${WIDTH}V${HEIGHT}H0Z`
}

const cache = new Map<number, { back: string; front: string }>()

function paths(seed: number) {
  let value = cache.get(seed)
  if (!value) {
    value = {
      back: forest(seed * 7 + 3, { minH: 50, maxH: 112, density: 0.75, leafyChance: 0 }),
      front: forest(seed, { minH: 28, maxH: 92, density: 0.85, leafyChance: 0.07 }),
    }
    cache.set(seed, value)
  }
  return value
}

/** Silueta lesa jako přechod do tmavé sekce. Barvu bere z `currentColor` (text-*). */
export function Treeline({ className = '', seed = 1 }: { className?: string; seed?: number }) {
  const { back, front } = paths(seed)
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="xMidYMax slice"
      className={`-mb-px block h-20 w-full sm:h-28 ${className}`}
      fill="currentColor"
    >
      <path d={back} opacity="0.45" />
      <path d={front} />
    </svg>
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
