import { CogIcon } from '@sanity/icons'
import { defineArrayMember, defineField, defineType } from 'sanity'

export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Nastavení webu',
  type: 'document',
  icon: CogIcon,
  groups: [
    { name: 'general', title: 'Obecné', default: true },
    { name: 'navigation', title: 'Menu' },
    { name: 'contact', title: 'Kontakt' },
    { name: 'footer', title: 'Patička' },
    { name: 'registrations', title: 'Přihlášky' },
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Název webu',
      description: 'Zobrazuje se v hlavičce, v záložce prohlížeče a ve vyhledávačích.',
      type: 'string',
      group: 'general',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'tagline',
      title: 'Podtitul',
      description: 'Krátká věta pod názvem v hlavičce.',
      type: 'string',
      group: 'general',
    }),
    defineField({
      name: 'description',
      title: 'Popis webu pro vyhledávače',
      description: 'Jedna až dvě věty, které Google ukáže pod odkazem. Ideálně do 160 znaků.',
      type: 'text',
      rows: 3,
      group: 'general',
      validation: (rule) => rule.max(200),
    }),
    defineField({
      name: 'logo',
      title: 'Logo',
      type: 'imageWithAlt',
      group: 'general',
    }),

    defineField({
      name: 'mainNavigation',
      title: 'Hlavní menu',
      type: 'array',
      group: 'navigation',
      of: [defineArrayMember({ type: 'navItem' })],
    }),
    defineField({
      name: 'headerCta',
      title: 'Tlačítko v hlavičce',
      description: 'Výrazné tlačítko vpravo v menu, např. přihláška.',
      type: 'link',
      group: 'navigation',
    }),

    defineField({
      name: 'contact',
      title: 'Kontakt: dětský tábor',
      description: 'Hlavní kontakt webu. Používá se i v přihlášce a v e-mailech rodičům.',
      type: 'object',
      group: 'contact',
      fields: [
        defineField({ name: 'label', title: 'Nadpis', description: 'Např. „Dětský tábor“.', type: 'string' }),
        defineField({ name: 'role', title: 'Funkce', description: 'Zobrazí se nad jménem, např. „Hlavní vedoucí“.', type: 'string' }),
        defineField({ name: 'person', title: 'Kontaktní osoba', description: 'Jen jméno, funkce se píše zvlášť.', type: 'string' }),
        defineField({
          name: 'photoFrom',
          title: 'Fotka',
          description: 'Člen týmu, jehož kartička (nebo fotka) se zobrazí u kontaktu na stránce Kontakt.',
          type: 'reference',
          to: [{ type: 'teamMember' }],
        }),
        defineField({ name: 'email', title: 'E-mail', type: 'string', validation: (rule) => rule.email() }),
        defineField({ name: 'phone', title: 'Telefon', type: 'string' }),
        defineField({ name: 'address', title: 'Adresa', type: 'text', rows: 3 }),
      ],
    }),
    defineField({
      name: 'erasmusContact',
      title: 'Kontakt: Erasmus+',
      type: 'object',
      group: 'contact',
      fields: [
        defineField({ name: 'label', title: 'Nadpis', description: 'Např. „Erasmus+“.', type: 'string' }),
        defineField({ name: 'role', title: 'Funkce', description: 'Zobrazí se nad jménem, např. „Hlavní vedoucí“.', type: 'string' }),
        defineField({ name: 'person', title: 'Kontaktní osoba', description: 'Jen jméno, funkce se píše zvlášť.', type: 'string' }),
        defineField({
          name: 'photoFrom',
          title: 'Fotka',
          description: 'Člen týmu, jehož kartička (nebo fotka) se zobrazí u kontaktu na stránce Kontakt.',
          type: 'reference',
          to: [{ type: 'teamMember' }],
        }),
        defineField({ name: 'email', title: 'E-mail', type: 'string', validation: (rule) => rule.email() }),
        defineField({ name: 'phone', title: 'Telefon', type: 'string' }),
      ],
    }),
    defineField({
      name: 'organization',
      title: 'Údaje o spolku',
      type: 'object',
      group: 'contact',
      fields: [
        defineField({ name: 'name', title: 'Název spolku', type: 'string' }),
        defineField({ name: 'ico', title: 'IČO', type: 'string' }),
        defineField({ name: 'bankAccount', title: 'Číslo účtu', type: 'string' }),
        defineField({
          name: 'address',
          title: 'Sídlo',
          description: 'Oficiální adresa sídla podle rejstříku. Tiskne se na faktury.',
          type: 'text',
          rows: 2,
        }),
        defineField({
          name: 'registry',
          title: 'Zápis v rejstříku',
          description: 'Např. „Spolek zapsaný ve spolkovém rejstříku vedeném Krajským soudem v Hradci Králové, oddíl L, vložka 5953“. Tiskne se na faktury.',
          type: 'text',
          rows: 2,
        }),
        defineField({
          name: 'invoiceDueDays',
          title: 'Splatnost faktury (dní)',
          description: 'Kolik dní od vystavení faktury má rodič na zaplacení. Storno podmínky uvádějí 5 dní.',
          type: 'number',
          initialValue: 5,
          validation: (rule) => rule.min(1).max(60).integer(),
        }),
      ],
    }),
    defineField({
      name: 'socialLinks',
      title: 'Sociální sítě',
      type: 'array',
      group: 'contact',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'socialLink',
          fields: [
            defineField({
              name: 'platform',
              title: 'Síť',
              type: 'string',
              options: {
                list: [
                  { title: 'Facebook', value: 'facebook' },
                  { title: 'Instagram', value: 'instagram' },
                  { title: 'YouTube', value: 'youtube' },
                ],
              },
              validation: (rule) => rule.required(),
            }),
            defineField({ name: 'url', title: 'Adresa', type: 'url', validation: (rule) => rule.required() }),
          ],
          preview: { select: { title: 'platform', subtitle: 'url' } },
        }),
      ],
    }),

    defineField({
      name: 'footerText',
      title: 'Text v patičce',
      description: 'Krátké představení spolku.',
      type: 'text',
      rows: 3,
      group: 'footer',
    }),
    defineField({
      name: 'footerContactHeading',
      title: 'Nadpis sloupce s kontaktem',
      type: 'string',
      group: 'footer',
      initialValue: 'Kontakt',
    }),
    defineField({
      name: 'footerLinksHeading',
      title: 'Nadpis sloupce s odkazy',
      type: 'string',
      group: 'footer',
      initialValue: 'Užitečné odkazy',
    }),
    defineField({
      name: 'footerNavigation',
      title: 'Odkazy v patičce',
      description: 'Např. táborový řád, storno podmínky, mapa.',
      type: 'array',
      group: 'footer',
      of: [defineArrayMember({ type: 'link' })],
    }),

    defineField({
      name: 'registrationForm',
      title: 'Přihláška na tábor (web)',
      type: 'object',
      group: 'registrations',
      fields: [
        defineField({
          name: 'intro',
          title: 'Text nad formulářem',
          type: 'text',
          rows: 3,
        }),
        defineField({
          name: 'closedTitle',
          title: 'Nadpis, když přihlášky nejsou otevřené',
          type: 'string',
          initialValue: 'Přihlášky zatím nepřijímáme',
        }),
        defineField({
          name: 'closedText',
          title: 'Text, když přihlášky nejsou otevřené',
          type: 'text',
          rows: 3,
        }),
        defineField({
          name: 'successTitle',
          title: 'Nadpis po odeslání',
          type: 'string',
          initialValue: 'Děkujeme, přihláška je odeslaná!',
        }),
        defineField({
          name: 'successText',
          title: 'Text po odeslání',
          description: 'Pod textem se automaticky zobrazí platební údaje (částka, účet, variabilní symbol).',
          type: 'text',
          rows: 4,
        }),
        defineField({
          name: 'gdprText',
          title: 'Text souhlasu se zpracováním osobních údajů',
          type: 'text',
          rows: 3,
        }),
      ],
    }),
    defineField({
      name: 'confirmationEmail',
      title: 'E-mail po odeslání přihlášky',
      description:
        'Pod text se automaticky přidají platební údaje a QR kód. Zástupné značky: {jmeno}, {akce}, {castka}, {ucet}, {vs}, {podpis}.',
      type: 'object',
      group: 'registrations',
      fields: [
        defineField({ name: 'subject', title: 'Předmět', type: 'string', initialValue: 'Přihláška přijata: {akce}' }),
        defineField({
          name: 'body',
          title: 'Text',
          type: 'text',
          rows: 8,
          initialValue:
            'Dobrý den,\n\nděkujeme za přihlášku na {akce} pro {jmeno}. Přihlášku jsme v pořádku přijali.\n\nProsíme o úhradu do 5 dnů na účet níže, platbu nejrychleji zadáte naskenováním QR kódu v mobilním bankovnictví.\n\nTěšíme se!\n{podpis}',
        }),
      ],
    }),
    defineField({
      name: 'paymentReceivedEmail',
      title: 'E-mail po přijetí platby',
      description: 'Odešle se automaticky, jakmile se platba spáruje s přihláškou. Navíc značka {zaplaceno}.',
      type: 'object',
      group: 'registrations',
      fields: [
        defineField({ name: 'subject', title: 'Předmět', type: 'string', initialValue: 'Platba přijata: {akce}' }),
        defineField({
          name: 'body',
          title: 'Text',
          type: 'text',
          rows: 6,
          initialValue:
            'Dobrý den,\n\npotvrzujeme, že jsme přijali platbu {zaplaceno} Kč za přihlášku na {akce} pro {jmeno}. Děkujeme!\n\nInformace před odjezdem vám pošleme v dostatečném předstihu.\n\n{podpis}',
        }),
      ],
    }),
    defineField({
      name: 'paymentReminder',
      title: 'Připomínka platby (e-mail)',
      description:
        'Text e-mailu, který se odešle tlačítkem „Připomenout“ v přehledu přihlášek (pod text se přidají platební údaje a QR kód). Zástupné značky se doplní automaticky: {jmeno} (jméno přihlášeného), {akce} (tábor nebo akce), {castka} (zbývá zaplatit), {ucet} (číslo účtu), {vs} (variabilní symbol), {podpis} (kontaktní osoba).',
      type: 'object',
      group: 'registrations',
      fields: [
        defineField({
          name: 'subject',
          title: 'Předmět',
          type: 'string',
          initialValue: 'Připomínka platby: {akce}',
        }),
        defineField({
          name: 'body',
          title: 'Text',
          type: 'text',
          rows: 10,
          initialValue:
            'Dobrý den,\n\npřipomínáme platbu za přihlášku na {akce} pro {jmeno}.\n\nČástka k úhradě: {castka} Kč\nČíslo účtu: {ucet}\nVariabilní symbol: {vs}\n\nPokud jste již zaplatili, považujte prosím tento e-mail za bezpředmětný.\n\nDěkujeme a těšíme se!\n{podpis}',
        }),
      ],
    }),
  ],
  preview: {
    prepare: () => ({ title: 'Nastavení webu' }),
  },
})
