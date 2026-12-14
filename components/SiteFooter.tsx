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
      <Treeline seed={11} className="text-olive-800" />
      <div className="bg-olive-800 text-sand-100">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-4">
              {settings?.logo?.asset && (
                <SanityImage image={settings.logo} width={192} sizes="80px" className="size-20 rounded-full" />
              )}
              <p className="font-display text-2xl font-semibold text-sand-50">{settings?.title}</p>
            </div>
            {settings?.footerText && <p className="mt-5 max-w-md text-sand-200">{settings.footerText}</p>}
            {!!settings?.socialLinks?.length && (
              <ul className="mt-6 flex gap-3">
                {settings.socialLinks.map((social) => (
                  <li key={social._key}>
                    <a
                      href={social.url ?? undefined}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="grid size-11 place-items-center rounded-full bg-sand-50/10 transition hover:bg-sand-50 hover:text-olive-900"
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
            <div className="md:col-span-2 lg:col-span-3">
              {settings?.footerContactHeading && (
                <h2 className="font-display text-xl text-ochre-100">{settings.footerContactHeading}</h2>
              )}
              <div className="mt-3 grid gap-8 sm:grid-cols-2">
                {[contact, settings?.erasmusContact].map((item, index) =>
                  item && (item.person || item.phone || item.email) ? (
                    <ul key={index} className="space-y-1.5">
                      {item.label && <li className="font-display text-lg text-sand-50">{item.label}</li>}
                      {item.role && <li className="text-sm text-sand-200/80">{item.role}</li>}
                      {item.person && <li className="font-semibold text-sand-50">{item.person}</li>}
                      {item.phone && (
                        <li>
                          <a href={`tel:${item.phone.replace(/\s/g, '')}`} className="hover:text-ochre-100">
                            {item.phone}
                          </a>
                        </li>
                      )}
                      {item.email && (
                        <li>
                          <a href={`mailto:${item.email}`} className="break-all hover:text-ochre-100">
                            {item.email}
                          </a>
                        </li>
                      )}
                      {index === 0 && contact?.address && <li className="whitespace-pre-line text-sand-200">{contact.address}</li>}
                    </ul>
                  ) : null,
                )}
              </div>
            </div>
          )}

          {!!settings?.footerNavigation?.length && (
            <div>
              {settings?.footerLinksHeading && (
                <h2 className="font-display text-xl text-ochre-100">{settings.footerLinksHeading}</h2>
              )}
              <ul className="mt-3 space-y-2">
                {settings.footerNavigation.map((link) => (
                  <li key={link._key}>
                    <SmartLink href={link.href} className="underline-offset-4 hover:text-ochre-100 hover:underline">
                      {link.label}
                    </SmartLink>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {org && (
          <div className="border-t border-sand-50/10">
            <div className="mx-auto flex max-w-7xl flex-wrap gap-x-6 gap-y-1 px-4 py-5 text-sm text-sand-200/80 sm:px-6">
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
