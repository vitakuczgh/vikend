import type { Metadata } from 'next'

import { TextPage } from '@/components/TextPage'

// Táborový řád se mění jen výjimečně, proto je přímo v kódu (viz CLAUDE.md).

export const metadata: Metadata = {
  title: 'Táborový řád',
  description: 'Pravidla letního tábora spolku Víkend, z. s.',
}

const rules: { text: string; warning?: string }[] = [
  { text: 'Dodržuj oddílový program a plň úkoly denní služby. Na jiné činnosti se vždy domluv s vedoucím.' },
  { text: 'Bez svolení vedoucího se nevzdaluj z prostoru tábora a z programu oddílu.' },
  { text: 'Stan, tábořiště a jeho okolí udržuj v čistotě, všechny odpadky uklízej na místa k tomu určená.' },
  { text: 'Dbej na osobní čistotu a hygienu, zejména před jídlem a před spaním. Vždy používej záchod – i v noci!' },
  {
    text: 'Uloženou práci prováděj pečlivě a rychle, s nářadím zacházej šetrně a vrať je v pořádku na své místo.',
    warning: 'Nezapomeň na bezpečnost!',
  },
  { text: 'Koupání je dovoleno jen na určeném místě a pouze s vedoucími!' },
  {
    text: 'Nevstupuj do cizího stanu či chatky bez dovolení jejich obyvatel. V době odpoledního klidu jsou návštěvy povoleny, ale pod podmínkou, že bude klídek a ticho. Po večerce již neopouštěj bydliště, maximálně když budeš chtít na záchod. Aby ses vyhnul případné újmě na zdraví, neruš klid a spánek ostatních.',
  },
  { text: 'V lese ani v táboře se nesmí používat zápalky, v táboře ani mimo něj se nekouří.' },
  {
    text: 'Vstup do kuchyně je zakázán. K výdeji jídla se chodí s oddílem a jeho vedoucím nebo instruktorem. Jí se pouze v jídelně, jídlo se nesmí odnášet do stanu či chatky. Pamatuj na heslo, že hlad má velké oči – ber si vždy jen tolik, kolik sníš.',
  },
  {
    text: 'Šetři vodou, k pití používej jen nápoje k tomu určené. Nádobí se myje u odpadové jámy. Vodu na mytí nalévá služba. Nemyj se v lavoru, ze kterého se nalévá voda na mytí!',
  },
  { text: 'Šetři zařízení tábora, půjčené věci vracej.' },
  {
    text: 'Jakýkoli úraz, velký nebo malý, jdi okamžitě ohlásit. Dbej na vlastní bezpečnost a chovej se ukázněně, abys těmto úrazům předešel.',
  },
  { text: 'Radost rodičům i známým dělá každý dopis nebo pohled z tábora.' },
  {
    text: 'Násilí ani nebezpečné věci na tábor nepatří (výjimkou jsou pouze nože a pistolky, které se používají pouze na pokyn vedoucího a pod jeho dohledem).',
  },
  { text: 'Tábor je organizovaná akce, na kterou nepatří intimní chování.' },
  {
    text: 'Dávám tímto také výslovný souhlas, aby pořadatel tábora zpracoval osobní údaje uvedené v přihlášce v souladu se zákonem č. 101/2000 Sb. o ochraně osobních údajů. Shromažďované údaje slouží pro registraci účastníků, pro výkon zdravotní péče na táboře apod. a jsou v předepsaných lhůtách likvidovány.',
  },
  {
    text: 'Souhlasím s fotografováním v rámci táborové činnosti, s archivací těchto fotografií a s jejich použitím při prezentaci a propagaci činnosti provozovatele tábora např. v kronikách, tisku, na internetu apod.',
  },
  { text: 'Chraň a šetři přírodu!' },
]

export default function CampRulesPage() {
  return (
    <TextPage eyebrow="Letní tábor" title="Táborový řád">
      <ol className="space-y-4">
        {rules.map((rule, index) => (
          <li key={index}>
            <div className="flex gap-5 rounded-3xl bg-sand-100 p-5 sm:p-6">
              <span className="font-display text-3xl leading-none text-ochre-600 tabular-nums">{index + 1}</span>
              <p>{rule.text}</p>
            </div>
            {rule.warning && (
              <p className="mt-4 rounded-3xl bg-olive-700 px-6 py-4 text-center font-display text-xl text-sand-50">
                {rule.warning}
              </p>
            )}
          </li>
        ))}
      </ol>
    </TextPage>
  )
}
