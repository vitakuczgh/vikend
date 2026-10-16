@AGENTS.md

# Web dětského tábora [název]

Web dětského tábora [název]. Next.js 16 (App Router, Turbopack, `cacheComponents` zapnuté) + Sanity CMS se Studiem vloženým na `/studio`. Styly přes Tailwind CSS v4.

## Pravidla

- **Pracuj jen v této složce** (`vikend/`). Nesahej na soubory mimo ni.
- **Žádný obsah natvrdo v kódu.** Všechno, co vidí návštěvník (texty, nadpisy, termíny, ceny, kontakty, fotky, menu, patička, SEO titulky a popisy), musí jít upravit ve Studiu. Když potřebuješ nový obsah, nejdřív přidej nebo rozšiř schéma v Sanity, teprve potom komponentu, která ho vykreslí. V kódu smí zůstat jen technické řetězce (třídy, klíče, aria atributy navázané na data) a fallbacky pro prázdný stav.
  - **Výjimka:** texty, které se mění jen výjimečně, mohou být přímo v kódu – **táborový řád**, **storno podmínky** a **popisky polí a chybové hlášky formulářů**. Úvodní text, poděkování, souhlas GDPR a otázka pro táborníka jsou ve Studiu. Tým, historie ročníků a vše ostatní patří do Studia.
- **Po každé hotové části commitni.** Jeden ucelený krok (nové schéma + jeho stránka, oprava, nastavení) = jeden commit s popisnou zprávou. Necommituj rozbitý stav: před commitem musí projít `npm run lint` a stránka se musí načíst.
- `.env.local` se necommituje (je v `.gitignore`).

## Struktura

- `app/` – stránky webu (App Router). Menu: `/tabor` (jedna dlouhá stránka s podmenu, `/tabor/prihlaska`, `/tabor/taborovy-rad`, `/tabor/storno-podminky`), `/erasmus`, `/akce-pro-dospele`, `/o-nas`, `/kontakt`. Texty každé stránky jsou v singletonu ve Studiu (`campPage`, `erasmusPage`, `adultsPage`, `aboutPage`, `contactPage`), sekce s podmenu staví na `PageHero`, `SectionNav`, `Section`.
- `app/studio/[[...tool]]/page.tsx` – Sanity Studio na `/studio`
- `sanity.config.ts` – konfigurace Studia (`basePath: '/studio'`)
- `sanity/schemaTypes/` – schémata obsahu; každý typ ve vlastním souboru, registrace v `index.ts`
- `sanity/structure.ts` – uspořádání levého menu ve Studiu (jednorázové dokumenty jako nastavení webu sem dávej jako singletony)
- `sanity/lib/client.ts`, `live.ts`, `image.ts` – klient, `sanityFetch` / `<SanityLive />`, URL obrázků
- `sanity/env.ts` – načítá `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET`, `NEXT_PUBLIC_SANITY_API_VERSION`
- Dataset `production` je **soukromý** (přihlášky s osobními údaji dětí). Web čte přes `SANITY_API_READ_TOKEN` (role Viewer) v `sanity/lib/client.ts`, který je jen pro server (`server-only`). Token nikdy neposílej do prohlížeče a nepoužívej `NEXT_PUBLIC_` prefix. Zápis (ukládání přihlášek) jde přes `sanity/lib/writeClient.ts` se `SANITY_API_WRITE_TOKEN` (role Editor) – jen v Server Actions.

## Platby a e-maily

- Po přihlášce odejde potvrzení s platebními údaji a QR Platbou (`lib/email/registrationEmails.ts`, šablona `lib/email/template.ts`, QR/IBAN `lib/payments/qr.ts`). Texty e-mailů jsou ve Studiu (Nastavení webu → Přihlášky).
- Platby se párují podle variabilního symbolu z Fio banky (`lib/payments/fio.ts`): každé ráno přes Vercel Cron (`/api/cron/fio`, `vercel.json`) a tlačítkem ve Studiu. Každý pohyb se uloží jako `bankPayment` jen jednou.
- API pro Studio (`/api/admin/*`) ověřuje přihlašovací token Studia u Sanity (`lib/studioAuth.ts`) – jen administrátor/editor projektu.
- Proměnné prostředí (vše jen na serveru, v Vercelu jako Sensitive): `SANITY_API_READ_TOKEN`, `SANITY_API_WRITE_TOKEN`, `RESEND_API_KEY`, `EMAIL_FROM` (např. `Tábor Víkend <tabor@domena.cz>`), `FIO_API_TOKEN`, `CRON_SECRET`. Bez Resend/Fio klíčů se e-maily a párování jen přeskočí.

## Práce s obsahem

- Data načítej přes `sanityFetch` z `sanity/lib/live.ts` a GROQ dotazy pojmenované pomocí `defineQuery` z `next-sanity`.
- Obrázky přes `urlFor` ze `sanity/lib/image.ts`, vždy s `alt` textem jako polem ve schématu.
- Schémata piš pomocí `defineType` / `defineField`, s českými `title` a `description`, aby se ve Studiu dobře orientovali vedoucí tábora.

## Design

- Styl klidný a přírodní, moderní, ne příliš hravý; málo barev. Paleta je v `app/globals.css` (`@theme`): `olive` (hlavní zelená), `sand` (pozadí, písková), `ochre` (jediný akcent – hlavní tlačítka), `ink`. Nepoužívej jiné barvy ani výchozí barvy Tailwindu.
- Fonty (obě s českou diakritikou): `font-display` (Fraunces) nadpisy a kurzívou nadtitulky, `font-sans` (Figtree) text.
- Hravost přes pohyb a detaily, ne přes barvy: `Reveal` (odhalení při scrollu), `Swirl` / `Squiggle` / `Fireflies` (`components/Doodles.tsx`), `HeroSketch` / `DoodleField` (kresby v pozadí, `components/Sketches.tsx`), `TiltCard`, `CountUp`. `Treeline` generuje náhodný les z `seed` – každý pruh má jiný. Vždy respektuj `prefers-reduced-motion` a obsah musí být vidět i bez JS.
- Sdílené komponenty v `components/`: `SanityImage`, `SmartLink` + `buttonStyles`, `Treeline` / `Hills` (přechody sekcí), `SiteHeader`, `SiteFooter`.
- Stránky webu jsou v route group `app/(site)/` (hlavička + patička); Studio má jen kořenový layout.
- Po změně schématu nebo GROQ dotazu spusť `npm run typegen` (generuje `sanity/types.ts`).

## Next.js 16 – na co pozor

- Je zapnuté `cacheComponents`: **nepoužívej** route segment config `dynamic`, `revalidate` ani `fetchCache`. Cachování řeš přes `'use cache'` + `cacheLife`. Viz `node_modules/next/dist/docs/01-app/02-guides/migrating-to-cache-components.md`.
- Před psaním kódu si ověř API v `node_modules/next/dist/docs/` (viz AGENTS.md).

## Příkazy

- `npm run dev` – vývojový server (web na http://localhost:3000, Studio na http://localhost:3000/studio)
- `npm run build` – produkční build
- `npm run lint` – ESLint
