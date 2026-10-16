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

export const CAMP_REGISTRATION_PAGE_QUERY = defineQuery(`{
  "season": *[_type == "campSeason" && registrationOpen == true] | order(year desc)[0]{
    year, theme, summary, startDate, endDate, place, ageRange, capacity, childQuestion,
    pricing{ price, earlyPrice, earlyPriceUntil, siblingDiscount, note }
  },
  "settings": *[_type == "siteSettings" && _id == "siteSettings"][0]{
    registrationForm,
    "bankAccount": organization.bankAccount,
    "contactEmail": contact.email,
    "contactPhone": contact.phone
  }
}`)

const galleryFields = /* groq */ `
  _key, asset, hotspot, crop, alt, caption
`

const fileFields = /* groq */ `
  _key, title, "url": file.asset->url, "size": file.asset->size, "extension": file.asset->extension
`

export const CAMP_PAGE_QUERY = defineQuery(`{
  "page": *[_type == "campPage" && _id == "campPage"][0]{
    hero{ eyebrow, title, text, image{ ${imageFields} } },
    seoDescription,
    currentSection, infoSection, packingSection, pastSection,
    infoBlocks[]{ _key, title, text, image{ ${imageFields} } },
    packingList[]{ _key, title, items },
    packingNote
  },
  "current": *[_type == "campSeason"] | order(year desc)[0]{
    year, theme, status, summary, description, startDate, endDate, place, ageRange, registrationOpen,
    pricing{ price, earlyPrice, earlyPriceUntil, siblingDiscount, note },
    coverImage{ ${imageFields} },
    documents[]{ ${fileFields} },
    gallery[]{ ${galleryFields} }
  },
  "past": *[_type == "campSeason"] | order(year desc)[1...100]{
    _id, year, theme, status, summary,
    coverImage{ ${imageFields} },
    gallery[]{ ${galleryFields} }
  },
  "closedTitle": *[_type == "siteSettings" && _id == "siteSettings"][0].registrationForm.closedTitle
}`)

const erasmusFields = /* groq */ `
  _id, role, status, city, startDate, endDate, ageRange, participants, applicationsOpen, applicationDeadline,
  "title": title.cs, "country": country.cs, "summary": summary.cs, "costInfo": costInfo.cs,
  partners[]{ _key, name, country, url },
  coverImage{ ${imageFields} },
  gallery[]{ ${galleryFields} }
`

export const ERASMUS_PAGE_QUERY = defineQuery(`{
  "page": *[_type == "erasmusPage" && _id == "erasmusPage"][0]{
    hero{ eyebrow, title, text, image{ ${imageFields} } },
    seoDescription, about, euNotice, emptyText,
    currentSection, hostingSection, sendingSection
  },
  "current": *[_type == "erasmusProject" && status in ["planned", "open", "full"]] | order(startDate asc){ ${erasmusFields} },
  "hosting": *[_type == "erasmusProject" && role == "hosting" && status == "finished"] | order(startDate desc){ ${erasmusFields} },
  "sending": *[_type == "erasmusProject" && role == "sending" && status == "finished"] | order(startDate desc){ ${erasmusFields} }
}`)

const adultEventFields = /* groq */ `
  _id, kind, status, title, startDate, endDate, place, summary, description, price, priceNote, capacity, registrationOpen,
  coverImage{ ${imageFields} },
  gallery[]{ ${galleryFields} }
`

export const ADULTS_PAGE_QUERY = defineQuery(`{
  "page": *[_type == "adultsPage" && _id == "adultsPage"][0]{
    hero{ eyebrow, title, text, image{ ${imageFields} } },
    seoDescription, retreatSection, campSection, emptyText
  },
  "events": *[_type == "adultEvent" && status != "cancelled"] | order(startDate desc){ ${adultEventFields} }
}`)

export const ABOUT_PAGE_QUERY = defineQuery(`{
  "page": *[_type == "aboutPage" && _id == "aboutPage"][0]{
    hero{ eyebrow, title, text, image{ ${imageFields} } },
    seoDescription, storySection, story, storyImage{ ${imageFields} },
    milestones[]{ _key, year, text },
    teamSection
  },
  "team": *[_type == "teamMember" && active != false] | order(order asc, name asc){
    _id, name, nickname, role, quote, sections,
    photo{ ${imageFields} }
  }
}`)

export const CONTACT_PAGE_QUERY = defineQuery(`{
  "page": *[_type == "contactPage" && _id == "contactPage"][0]{
    hero{ eyebrow, title, text, image{ ${imageFields} } },
    seoDescription, formSection, formSuccess, mapSection, location, directions
  },
  "settings": *[_type == "siteSettings" && _id == "siteSettings"][0]{
    contact, organization,
    socialLinks[]{ _key, platform, url }
  }
}`)
