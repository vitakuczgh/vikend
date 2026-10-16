'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import { sanityImageUrl, type GalleryItem } from '@/lib/gallery'

type Props = {
  items: GalleryItem[]
  /** Společný popis fotek (pro čtečky), když fotka nemá vlastní */
  alt: string
  /** Kolik náhledů ukázat; zbytek schová za „+N“ */
  preview?: number
  className?: string
}

/** Mřížka náhledů; kliknutím se fotka otevře přes celou obrazovku (šipky, Esc). */
export function Gallery({ items, alt, preview = items.length, className = '' }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [index, setIndex] = useState(0)

  const open = (i: number) => {
    setIndex(i)
    dialog.current?.showModal()
  }
  const step = useCallback((delta: number) => setIndex((i) => (i + delta + items.length) % items.length), [items.length])

  useEffect(() => {
    const el = dialog.current
    if (!el) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') step(1)
      if (event.key === 'ArrowLeft') step(-1)
    }
    el.addEventListener('keydown', onKey)
    return () => el.removeEventListener('keydown', onKey)
  }, [step])

  if (!items.length) return null
  const shown = items.slice(0, preview)
  const rest = items.length - shown.length
  const current = items[index]

  return (
    <>
      <ul className={`grid gap-2 ${className || 'grid-cols-2 sm:grid-cols-4'}`}>
        {shown.map((item, i) => (
          <li key={item.key} className="relative">
            <button
              type="button"
              onClick={() => open(i)}
              className="group block w-full overflow-hidden rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ochre-500"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- URL už je zmenšená přes Sanity CDN */}
              <img
                src={sanityImageUrl(item.ref, { w: 480, h: 360, fit: 'crop' })}
                alt={item.alt ?? alt}
                loading="lazy"
                width={480}
                height={360}
                className="aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-105"
              />
              {i === shown.length - 1 && rest > 0 && (
                <span className="absolute right-2 bottom-2 rounded-full bg-olive-900/85 px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap text-sand-50 backdrop-blur-sm">
                  +{rest} {rest >= 5 ? 'fotek' : rest > 1 ? 'fotky' : 'fotka'}
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        onClick={(event) => event.target === dialog.current && dialog.current?.close()}
        className="m-auto h-dvh max-h-none w-dvw max-w-none bg-transparent p-0 backdrop:bg-olive-950/90"
      >
        <div className="flex h-full flex-col items-center justify-center gap-4 p-4" onClick={(event) => event.target === event.currentTarget && dialog.current?.close()}>
          {/* eslint-disable-next-line @next/next/no-img-element -- velká fotka přímo ze Sanity CDN */}
          <img src={sanityImageUrl(current.ref, { w: 1800, fit: 'max' })} alt={current.alt ?? alt} className="max-h-[82dvh] max-w-full rounded-xl object-contain shadow-2xl" />
          <div className="flex w-full max-w-3xl items-center justify-between gap-4 text-sand-100">
            <button type="button" onClick={() => step(-1)} className={lightboxButton} aria-label="Předchozí fotka">
              ←
            </button>
            <p className="text-center text-sm">
              {current.caption && <span className="mr-2">{current.caption}</span>}
              <span className="text-sand-300">
                {index + 1} / {items.length}
              </span>
            </p>
            <button type="button" onClick={() => step(1)} className={lightboxButton} aria-label="Další fotka">
              →
            </button>
          </div>
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            className={`${lightboxButton} absolute top-4 right-4`}
            aria-label="Zavřít"
          >
            ✕
          </button>
        </div>
      </dialog>
    </>
  )
}

const lightboxButton =
  'grid size-12 place-items-center rounded-full bg-sand-50/10 text-xl text-sand-50 transition hover:bg-sand-50/25 focus-visible:outline-2 focus-visible:outline-ochre-500'
