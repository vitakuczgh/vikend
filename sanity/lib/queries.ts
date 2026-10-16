import { defineQuery } from 'next-sanity'

const imageFields = /* groq */ `
  asset,
  hotspot,
  crop,
  alt,
  "lqip": asset->metadata.lqip,
  "dimensions": asset->metadata.dimensions
`

const linkFields = /* groq */ `label, href`

export const SETTINGS_QUERY = defineQuery(`
  *[_type == "siteSettings" && _id == "siteSettings"][0]{
    title,
    tagline,
    description,
    logo{ ${imageFields} },
    mainNavigation[]{ _key, ${linkFields} },
    headerCta{ ${linkFields} },
    contact,
    organization,
    socialLinks[]{ _key, platform, url },
    footerText,
    footerContactHeading,
    footerLinksHeading,
    footerNavigation[]{ _key, ${linkFields} }
  }
`)

export const HOME_QUERY = defineQuery(`
  *[_type == "homePage" && _id == "homePage"][0]{
    hero{
      eyebrow, title, text,
      primaryCta{ ${linkFields} },
      secondaryCta{ ${linkFields} },
      image{ ${imageFields} }
    },
    highlight{
      eyebrow, title, text,
      facts[]{ _key, label, value },
      cta{ ${linkFields} },
      image{ ${imageFields} }
    },
    pillars{
      title, text,
      cards[]{
        _key, title, text, tone,
        link{ ${linkFields} },
        image{ ${imageFields} }
      }
    },
    about{
      eyebrow, title, text,
      stats[]{ _key, value, label },
      link{ ${linkFields} }
    },
    closingCta{
      title, text,
      cta{ ${linkFields} }
    }
  }
`)
