import { Swirl } from './Doodles'
import { Reveal } from './Reveal'
import { SanityImage, type SanityImageValue } from './SanityImage'
import { TiltCard } from './TiltCard'

export type TeamMemberCard = {
  _id: string
  name: string | null
  nickname: string | null
  role: string | null
  quote: string | null
  photo: SanityImageValue
  card?: SanityImageValue
}

const initials = (name: string | null) =>
  (name ?? '')
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

/** Mřížka členů týmu – fotka (nebo iniciály), jméno, přezdívka, role a citát. */
export function TeamGrid({ members, onDark = false }: { members: TeamMemberCard[]; onDark?: boolean }) {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {members.map((member, index) => (
        <Reveal key={member._id} as="li" delay={(index % 4) * 80}>
          <TiltCard max={4} className="h-full">
            {member.card?.asset ? (
              <article className="flex h-full flex-col gap-3">
                <SanityImage
                  image={member.card}
                  width={700}
                  sizes="(min-width: 1280px) 22vw, (min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw"
                  className="w-full rounded-[1.5rem] shadow-md shadow-olive-900/15"
                />
                {(member.name !== member.nickname || member.role) && (
                  <p className="px-2 text-sm text-ink-soft">
                    {member.nickname && member.name !== member.nickname && (
                      <span className="font-semibold text-olive-900">{member.name}</span>
                    )}
                    {member.nickname && member.name !== member.nickname && member.role && ' · '}
                    {member.role}
                  </p>
                )}
                {member.quote && <p className="px-2 leading-relaxed text-ink-soft">„{member.quote}“</p>}
              </article>
            ) : (
              <article className={`flex h-full flex-col rounded-[2rem] p-6 ${onDark ? 'bg-sand-100' : 'bg-sand-50'}`}>
                <div className="flex items-center gap-4">
                  {member.photo?.asset ? (
                    <SanityImage
                      image={member.photo}
                      width={240}
                      aspect={1}
                      sizes="96px"
                      className="size-20 shrink-0 rounded-full object-cover"
                    />
                  ) : (
                    <span
                      aria-hidden
                      className="grid size-20 shrink-0 place-items-center rounded-full bg-olive-600 font-display text-2xl text-sand-50"
                    >
                      {initials(member.name)}
                    </span>
                  )}
                  <div>
                    <h3 className="text-xl leading-tight font-medium text-olive-900">{member.name}</h3>
                    {member.nickname && <p className="font-display text-ochre-600 italic">{member.nickname}</p>}
                    {member.role && <p className="mt-1 text-sm text-ink-soft">{member.role}</p>}
                  </div>
                </div>
                {member.quote && (
                  <blockquote className="relative mt-5 border-t border-sand-200 pt-5 leading-relaxed text-ink-soft">
                    <Swirl className="absolute -top-3 right-0 size-6 bg-inherit text-ochre-500" />„{member.quote}“
                  </blockquote>
                )}
              </article>
            )}
          </TiltCard>
        </Reveal>
      ))}
    </ul>
  )
}
