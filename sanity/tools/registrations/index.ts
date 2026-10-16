import { ClipboardIcon } from '@sanity/icons'
import type { Tool } from 'sanity'

import { RegistrationsTool } from './RegistrationsTool'

/** Nástroj ve Studiu: přehled přihlášek a plateb pro tábor i akce pro dospělé. */
export const registrationsTool: Tool = {
  name: 'prihlasky',
  title: 'Přihlášky',
  icon: ClipboardIcon,
  component: RegistrationsTool,
}
