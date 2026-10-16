import { PortableText, type PortableTextComponents } from 'next-sanity'

import { SmartLink } from './SmartLink'

const components: PortableTextComponents = {
  block: {
    normal: ({ children }) => <p>{children}</p>,
    h3: ({ children }) => <h3 className="mt-8 text-2xl font-medium text-olive-900">{children}</h3>,
    blockquote: ({ children }) => (
      <blockquote className="border-l-4 border-ochre-500 pl-5 font-display text-xl text-olive-800 italic">{children}</blockquote>
    ),
  },
  list: {
    bullet: ({ children }) => <ul className="list-disc space-y-1 pl-6 marker:text-ochre-500">{children}</ul>,
    number: ({ children }) => <ol className="list-decimal space-y-1 pl-6 marker:text-ochre-600">{children}</ol>,
  },
  marks: {
    strong: ({ children }) => <strong className="font-bold text-ink">{children}</strong>,
    link: ({ children, value }) => (
      <SmartLink href={value?.href} className="font-semibold text-olive-700 underline underline-offset-4 hover:text-ochre-600">
        {children}
      </SmartLink>
    ),
  },
}

/** Formátovaný text ze Studia (pole typu blockContent). */
export function RichText({ value, className = '' }: { value: unknown; className?: string }) {
  if (!Array.isArray(value) || !value.length) return null
  return (
    <div className={`space-y-4 leading-relaxed ${className}`}>
      <PortableText value={value} components={components} />
    </div>
  )
}
