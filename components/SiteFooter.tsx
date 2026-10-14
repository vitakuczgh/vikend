import type { SETTINGS_QUERY_RESULT } from '@/sanity/types'

import { SanityImage } from './SanityImage'
import { SmartLink } from './SmartLink'
import { SocialIcon } from './SocialIcon'
import { Treeline } from './Treeline'

export function SiteFooter({ settings }: { settings: SETTINGS_QUERY_RESULT }) {
  const contact = settings?.contact
  const org = settings?.organization

  return (
    <footer className="mt-auto">
      <Treeline className="text-forest-900" />
      <div className="bg-forest-900 text-canvas-100">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-4">
              {settings?.logo?.asset && (
                <SanityImage image={settings.logo} width={192} sizes="80px" className="size-20 rounded-full" />
              )}
              <p className="font-display text-2xl font-semibold text-canvas-50">{settings?.title}</p>
            </div>
            {settings?.footerText && <p className="mt-5 max-w-md text-canvas-200">{settings.footerText}</p>}
            {!!settings?.socialLinks?.length && (
              <ul className="mt-6 flex gap-3">
                {settings.socialLinks.map((social) => (
                  <li key={social._key}>
                    <a
                      href={social.url ?? undefined}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="grid size-11 place-items-center rounded-full bg-canvas-50/10 transition hover:-translate-y-0.5 hover:bg-sun-400 hover:text-forest-950"
                    >
                      <SocialIcon platform={social.platform} />
                      <span className="sr-only">{social.platform}</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {contact && (
            <div>
              {settings?.footerContactHeading && (
                <h2 className="font-hand text-2xl text-sun-400">{settings.footerContactHeading}</h2>
              )}
              <ul className="mt-3 space-y-2">
                {contact.person && <li className="font-semibold text-canvas-50">{contact.person}</li>}
                {contact.phone && (
                  <li>
                    <a href={`tel:${contact.phone.replace(/\s/g, '')}`} className="hover:text-sun-400">
                      {contact.phone}
                    </a>
                    {contact.phoneNote && <span className="block text-sm text-canvas-200/80">{contact.phoneNote}</span>}
                  </li>
                )}
                {contact.email && (
                  <li>
                    <a href={`mailto:${contact.email}`} className="break-all hover:text-sun-400">
                      {contact.email}
                    </a>
                  </li>
                )}
                {contact.address && <li className="whitespace-pre-line text-canvas-200">{contact.address}</li>}
              </ul>
            </div>
          )}

          {!!settings?.footerNavigation?.length && (
            <div>
              {settings?.footerLinksHeading && (
                <h2 className="font-hand text-2xl text-sun-400">{settings.footerLinksHeading}</h2>
              )}
              <ul className="mt-3 space-y-2">
                {settings.footerNavigation.map((link) => (
                  <li key={link._key}>
                    <SmartLink href={link.href} className="underline-offset-4 hover:text-sun-400 hover:underline">
                      {link.label}
                    </SmartLink>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {org && (
          <div className="border-t border-canvas-50/10">
            <div className="mx-auto flex max-w-7xl flex-wrap gap-x-6 gap-y-1 px-4 py-5 text-sm text-canvas-200/80 sm:px-6">
              {org.name && <span>© {org.name}</span>}
              {org.ico && <span>IČO {org.ico}</span>}
              {org.bankAccount && <span>Číslo účtu {org.bankAccount}</span>}
            </div>
          </div>
        )}
      </div>
    </footer>
  )
}
