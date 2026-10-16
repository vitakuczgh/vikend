import {
  CalendarIcon,
  CheckmarkCircleIcon,
  ClipboardIcon,
  ClockIcon,
  CogIcon,
  EarthGlobeIcon,
  EnvelopeIcon,
  HomeIcon,
  RocketIcon,
  SunIcon,
  UserIcon,
  UsersIcon,
  WarningOutlineIcon,
  ArchiveIcon,
  DocumentIcon,
  CreditCardIcon,
} from '@sanity/icons'
import type { ListItemBuilder, StructureBuilder, StructureResolver } from 'sanity/structure'

import { apiVersion } from './env'

// https://www.sanity.io/docs/structure-builder-cheat-sheet

const notCancelled = 'status != "cancelled"'
const unpaid = '(!defined(payment.status) || payment.status in ["unpaid", "partial"])'

/** Seznam dokumentů podle GROQ filtru. */
function filtered(
  S: StructureBuilder,
  {
    id,
    title,
    type,
    filter,
    params,
    icon,
    ordering,
    template,
  }: {
    id: string
    title: string
    type: string
    filter: string
    params?: Record<string, unknown>
    icon?: React.ComponentType
    ordering?: { field: string; direction: 'asc' | 'desc' }[]
    template?: { id: string; params: Record<string, unknown> }
  },
): ListItemBuilder {
  let list = S.documentList()
    .id(id)
    .title(title)
    .schemaType(type)
    .apiVersion(apiVersion)
    .filter(`_type == "${type}" && ${filter}`)
    .params(params ?? {})
  if (ordering) list = list.defaultOrdering(ordering)
  if (template) list = list.initialValueTemplates([S.initialValueTemplateItem(template.id, template.params)])
  return S.listItem().id(id).title(title).icon(icon).child(list)
}

/** Přihlášky jedné akce rozdělené podle platby (tábor, akce pro dospělé). */
function registrationsFor(
  S: StructureBuilder,
  { type, refField, refId, template }: { type: string; refField: string; refId: string; template: string },
) {
  const base = `${refField}._ref == $refId`
  const common = { type, params: { refId }, template: { id: template, params: { refId } } }
  const newest = [{ field: '_createdAt', direction: 'desc' as const }]
  const byName = [{ field: 'lastName', direction: 'asc' as const }]

  return S.list()
    .title('Přihlášky')
    .items([
      filtered(S, { ...common, id: `${refId}-all`, title: 'Všechny přihlášky', filter: base, icon: ClipboardIcon, ordering: newest }),
      S.divider(),
      filtered(S, {
        ...common,
        id: `${refId}-unpaid`,
        title: 'Nezaplacené',
        filter: `${base} && ${notCancelled} && ${unpaid}`,
        icon: WarningOutlineIcon,
        ordering: byName,
      }),
      filtered(S, {
        ...common,
        id: `${refId}-paid`,
        title: 'Zaplacené',
        filter: `${base} && ${notCancelled} && payment.status == "paid"`,
        icon: CheckmarkCircleIcon,
        ordering: byName,
      }),
      filtered(S, {
        ...common,
        id: `${refId}-waitlist`,
        title: 'Náhradníci',
        filter: `${base} && status == "waitlist"`,
        icon: ClockIcon,
        ordering: newest,
      }),
      filtered(S, {
        ...common,
        id: `${refId}-cancelled`,
        title: 'Zrušené',
        filter: `${base} && status == "cancelled"`,
        icon: ArchiveIcon,
        ordering: newest,
      }),
    ])
}

/** Text stránky webu (singleton) jako první položka ve složce. */
function pageSingleton(S: StructureBuilder, type: string, title: string) {
  return S.listItem()
    .id(type)
    .title(title)
    .icon(DocumentIcon)
    .child(S.document().schemaType(type).documentId(type).title(title))
}

const yearDesc = [{ field: 'year', direction: 'desc' as const }]
const startDesc = [{ field: 'startDate', direction: 'desc' as const }]

function campSection(S: StructureBuilder) {
  return S.listItem()
    .id('camp')
    .title('Letní tábor')
    .icon(SunIcon)
    .child(
      S.list()
        .title('Letní tábor')
        .items([
          pageSingleton(S, 'campPage', 'Texty stránky Letní tábor'),
          S.divider(),
          S.listItem()
            .id('campSeasons')
            .title('Ročníky tábora')
            .icon(SunIcon)
            .child(S.documentTypeList('campSeason').title('Ročníky tábora').defaultOrdering(yearDesc)),
          S.listItem()
            .id('campRegistrationsBySeason')
            .title('Přihlášky podle ročníku')
            .icon(ClipboardIcon)
            .child(
              S.documentTypeList('campSeason')
                .title('Vyberte ročník')
                .defaultOrdering(yearDesc)
                .child((seasonId) =>
                  registrationsFor(S, {
                    type: 'campRegistration',
                    refField: 'season',
                    refId: seasonId,
                    template: 'campRegistration-by-season',
                  }),
                ),
            ),
          S.divider(),
          filtered(S, {
            id: 'campUnpaidAll',
            title: 'Všechny nezaplacené přihlášky',
            type: 'campRegistration',
            filter: `${notCancelled} && ${unpaid}`,
            icon: WarningOutlineIcon,
            ordering: [{ field: 'lastName', direction: 'asc' }],
          }),
        ]),
    )
}

function erasmusSection(S: StructureBuilder) {
  const type = 'erasmusProject'
  return S.listItem()
    .id('erasmus')
    .title('Erasmus+')
    .icon(EarthGlobeIcon)
    .child(
      S.list()
        .title('Erasmus+')
        .items([
          pageSingleton(S, 'erasmusPage', 'Texty stránky Erasmus+'),
          S.divider(),
          filtered(S, {
            id: 'erasmusOffered',
            title: 'Aktuálně nabízené',
            type,
            filter: 'status in ["planned", "open", "full"]',
            icon: RocketIcon,
            ordering: [{ field: 'startDate', direction: 'asc' }],
          }),
          filtered(S, {
            id: 'erasmusHosting',
            title: 'Námi pořádané',
            type,
            filter: 'role == "hosting"',
            icon: HomeIcon,
            ordering: startDesc,
          }),
          filtered(S, {
            id: 'erasmusSent',
            title: 'Kam jsme vysílali',
            type,
            filter: 'role == "sending" && status == "finished"',
            icon: ArchiveIcon,
            ordering: startDesc,
          }),
          S.listItem()
            .id('erasmusAll')
            .title('Všechny výměny')
            .icon(EarthGlobeIcon)
            .child(S.documentTypeList(type).title('Všechny výměny').defaultOrdering(startDesc)),
          S.divider(),
          S.listItem()
            .id('erasmusApplications')
            .title('Přihlášky podle výměny')
            .icon(EnvelopeIcon)
            .child(
              S.documentTypeList(type)
                .title('Vyberte výměnu')
                .defaultOrdering(startDesc)
                .child((projectId) =>
                  S.documentList()
                    .id(`${projectId}-applications`)
                    .title('Přihlášky')
                    .schemaType('erasmusApplication')
                    .apiVersion(apiVersion)
                    .filter('_type == "erasmusApplication" && project._ref == $projectId')
                    .params({ projectId })
                    .defaultOrdering([{ field: '_createdAt', direction: 'desc' }])
                    .initialValueTemplates([
                      S.initialValueTemplateItem('erasmusApplication-by-project', { refId: projectId }),
                    ]),
                ),
            ),
        ]),
    )
}

function adultsSection(S: StructureBuilder) {
  const type = 'adultEvent'
  return S.listItem()
    .id('adults')
    .title('Akce pro dospělé')
    .icon(CalendarIcon)
    .child(
      S.list()
        .title('Akce pro dospělé')
        .items([
          pageSingleton(S, 'adultsPage', 'Texty stránky Akce pro dospělé'),
          S.divider(),
          filtered(S, {
            id: 'adultUpcoming',
            title: 'Plánované akce',
            type,
            filter: 'status in ["planned", "open", "full"]',
            icon: RocketIcon,
            ordering: [{ field: 'startDate', direction: 'asc' }],
          }),
          filtered(S, {
            id: 'adultPast',
            title: 'Proběhlé akce',
            type,
            filter: 'status in ["finished", "cancelled"]',
            icon: ArchiveIcon,
            ordering: startDesc,
          }),
          S.listItem()
            .id('adultAll')
            .title('Všechny akce')
            .icon(CalendarIcon)
            .child(S.documentTypeList(type).title('Všechny akce').defaultOrdering(startDesc)),
          S.divider(),
          S.listItem()
            .id('adultRegistrationsByEvent')
            .title('Přihlášky podle akce')
            .icon(ClipboardIcon)
            .child(
              S.documentTypeList(type)
                .title('Vyberte akci')
                .defaultOrdering(startDesc)
                .child((eventId) =>
                  registrationsFor(S, {
                    type: 'adultRegistration',
                    refField: 'event',
                    refId: eventId,
                    template: 'adultRegistration-by-event',
                  }),
                ),
            ),
        ]),
    )
}

function teamSection(S: StructureBuilder) {
  const type = 'teamMember'
  const order = [
    { field: 'order', direction: 'asc' as const },
    { field: 'name', direction: 'asc' as const },
  ]
  return S.listItem()
    .id('about')
    .title('O nás a tým')
    .icon(UsersIcon)
    .child(
      S.list()
        .title('O nás a tým')
        .items([
          pageSingleton(S, 'aboutPage', 'Texty stránky O nás'),
          S.divider(),
          filtered(S, { id: 'teamCore', title: 'Jádro spolku', type, filter: 'active != false && "core" in sections', icon: UsersIcon, ordering: order }),
          filtered(S, { id: 'teamCamp', title: 'Vedoucí tábora', type, filter: 'active != false && "camp" in sections', icon: SunIcon, ordering: order }),
          filtered(S, { id: 'teamErasmus', title: 'Organizátoři Erasmus+', type, filter: 'active != false && "erasmus" in sections', icon: EarthGlobeIcon, ordering: order }),
          filtered(S, { id: 'teamAdults', title: 'Organizátoři akcí pro dospělé', type, filter: 'active != false && "adults" in sections', icon: CalendarIcon, ordering: order }),
          S.divider(),
          filtered(S, { id: 'teamActive', title: 'Všichni aktivní členové', type, filter: 'active != false', icon: UserIcon, ordering: order }),
          filtered(S, { id: 'teamInactive', title: 'Bývalí členové', type, filter: 'active == false', icon: ArchiveIcon, ordering: order }),
        ]),
    )
}

function bankSection(S: StructureBuilder) {
  const type = 'bankPayment'
  const newest = [{ field: 'date', direction: 'desc' as const }]
  return S.listItem()
    .id('bank')
    .title('Platby z banky')
    .icon(CreditCardIcon)
    .child(
      S.list()
        .title('Platby z banky')
        .items([
          filtered(S, { id: 'bankUnmatched', title: 'Nespárované platby', type, filter: 'status == "unmatched"', icon: WarningOutlineIcon, ordering: newest }),
          filtered(S, { id: 'bankMatched', title: 'Spárované platby', type, filter: 'status == "matched"', icon: CheckmarkCircleIcon, ordering: newest }),
          filtered(S, { id: 'bankIgnored', title: 'Ignorované', type, filter: 'status == "ignored"', icon: ArchiveIcon, ordering: newest }),
        ]),
    )
}

function contactSection(S: StructureBuilder) {
  const type = 'contactMessage'
  const newest = [{ field: 'submittedAt', direction: 'desc' as const }]
  return S.listItem()
    .id('contact')
    .title('Kontakt a zprávy')
    .icon(EnvelopeIcon)
    .child(
      S.list()
        .title('Kontakt a zprávy')
        .items([
          pageSingleton(S, 'contactPage', 'Texty stránky Kontakt'),
          S.divider(),
          filtered(S, { id: 'messagesNew', title: 'Nové zprávy', type, filter: 'status != "done"', icon: EnvelopeIcon, ordering: newest }),
          filtered(S, { id: 'messagesDone', title: 'Vyřízené zprávy', type, filter: 'status == "done"', icon: ArchiveIcon, ordering: newest }),
        ]),
    )
}

export const structure: StructureResolver = (S) =>
  S.list()
    .title('Obsah')
    .items([
      S.listItem()
        .title('Úvodní stránka')
        .icon(HomeIcon)
        .child(S.document().schemaType('homePage').documentId('homePage').title('Úvodní stránka')),
      S.divider(),
      campSection(S),
      erasmusSection(S),
      adultsSection(S),
      bankSection(S),
      teamSection(S),
      contactSection(S),
      S.divider(),
      S.listItem()
        .title('Nastavení webu')
        .icon(CogIcon)
        .child(S.document().schemaType('siteSettings').documentId('siteSettings').title('Nastavení webu')),
    ])
