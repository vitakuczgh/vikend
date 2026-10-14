type Props = { platform: string | null; className?: string }

/** Jednoduché ikony sociálních sítí (bez externích knihoven). */
export function SocialIcon({ platform, className = 'size-5' }: Props) {
  const common = { className, viewBox: '0 0 24 24', fill: 'currentColor', 'aria-hidden': true }

  switch (platform) {
    case 'facebook':
      return (
        <svg {...common}>
          <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21h3Z" />
        </svg>
      )
    case 'instagram':
      return (
        <svg {...common}>
          <path d="M12 7.3a4.7 4.7 0 1 0 0 9.4 4.7 4.7 0 0 0 0-9.4Zm0 7.7a3 3 0 1 1 0-6 3 3 0 0 1 0 6Zm4.9-7.9a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0ZM20 8.2c-.1-1.5-.4-2.8-1.5-3.8-1-1-2.4-1.4-3.8-1.5H9.3c-1.5.1-2.8.4-3.8 1.5-1 1-1.4 2.3-1.5 3.8v7.6c.1 1.5.4 2.8 1.5 3.8 1 1 2.3 1.4 3.8 1.5h5.4c1.5-.1 2.8-.4 3.8-1.5 1-1 1.4-2.3 1.5-3.8V8.2Zm-2 9.4c-.3.8-1 1.4-1.8 1.8-1.2.5-4.1.4-5.4.4-1.3 0-4.2.1-5.4-.4-.8-.3-1.4-1-1.8-1.8-.5-1.2-.4-4.1-.4-5.4 0-1.3-.1-4.2.4-5.4.3-.8 1-1.4 1.8-1.8 1.2-.5 4.1-.4 5.4-.4 1.3 0 4.2-.1 5.4.4.8.3 1.4 1 1.8 1.8.5 1.2.4 4.1.4 5.4 0 1.3.1 4.2-.4 5.4Z" />
        </svg>
      )
    case 'youtube':
      return (
        <svg {...common}>
          <path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4a2.5 2.5 0 0 0-1.8 1.8C2 8.8 2 12 2 12s0 3.2.4 4.8c.2.9.9 1.6 1.8 1.8 1.6.4 7.8.4 7.8.4s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8ZM10 15V9l5.2 3L10 15Z" />
        </svg>
      )
    default:
      return null
  }
}
