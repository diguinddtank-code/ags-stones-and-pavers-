// Single source of truth for NAP (Name, Address, Phone) and business facts.
// Every schema block, meta tag, footer and legal page reads from here so the
// details Google sees are identical across the whole site.

export const SITE_URL = 'https://www.agsstonesandpavers.com';

export const BUSINESS = {
  name: 'AGS Stones and Pavers',
  legalName: 'AGS Stones and Pavers LLC',
  alternateNames: ['AGS Stones', 'AGS Stones & Pavers', 'AGS Pavers'],
  description:
    'Hardscape contractor based in Duluth, GA, installing driveway pavers, paver patios, retaining walls, pool decks, outdoor kitchens and stone masonry across Metro Atlanta.',
  /** Tells search engines and assistants which AGS this is: others share the initials. */
  disambiguation:
    'Outdoor paver, patio and retaining wall contractor in Duluth, Georgia, at (678) 428-7630. Not to be confused with companies named AGS that sell kitchen countertops and cabinets, or with other hardscape companies that use the initials AGS.',
  phone: '+16784287630',
  phoneDisplay: '(678) 428-7630',
  phoneHref: 'tel:6784287630',
  email: 'agstones.pavers@gmail.com',
  address: {
    street: '4579 Abbotts Bridge Rd Suite 10',
    city: 'Duluth',
    region: 'GA',
    postalCode: '30097',
    country: 'US',
  },
  geo: { latitude: 34.0322319, longitude: -84.1795749 },
  mapUrl:
    'https://maps.google.com/?q=AGS+Stones+and+Pavers,+4579+Abbotts+Bridge+Rd+Suite+10,+Duluth,+GA+30097',
  hours: {
    days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    opens: '08:00',
    closes: '18:00',
    display: 'Mon–Fri: 8:00 AM – 6:00 PM',
  },
  logo: `${SITE_URL}/brand/ags-logo-dark.png`,
  defaultImage: `${SITE_URL}/images/service-hero-patio.webp`,
  sameAs: [
    'https://www.google.com/search?kgmid=/g/11yw0y2byp', // Google Business Profile
    'https://www.instagram.com/agsstonesandpavers',
    'https://www.facebook.com/profile.php?id=61594750743609',
  ],
  areaServed: [
    { name: 'Atlanta', wiki: 'https://en.wikipedia.org/wiki/Atlanta' },
    { name: 'Duluth', wiki: 'https://en.wikipedia.org/wiki/Duluth,_Georgia' },
    { name: 'Alpharetta', wiki: 'https://en.wikipedia.org/wiki/Alpharetta,_Georgia' },
    { name: 'Johns Creek', wiki: 'https://en.wikipedia.org/wiki/Johns_Creek,_Georgia' },
    { name: 'Roswell', wiki: 'https://en.wikipedia.org/wiki/Roswell,_Georgia' },
    { name: 'Suwanee', wiki: 'https://en.wikipedia.org/wiki/Suwanee,_Georgia' },
    { name: 'Sandy Springs', wiki: 'https://en.wikipedia.org/wiki/Sandy_Springs,_Georgia' },
    { name: 'Marietta', wiki: 'https://en.wikipedia.org/wiki/Marietta,_Georgia' },
    { name: 'Smyrna', wiki: 'https://en.wikipedia.org/wiki/Smyrna,_Georgia' },
    { name: 'Buckhead', wiki: 'https://en.wikipedia.org/wiki/Buckhead' },
    { name: 'Milton', wiki: 'https://en.wikipedia.org/wiki/Milton,_Georgia' },
    { name: 'Cumming', wiki: 'https://en.wikipedia.org/wiki/Cumming,_Georgia' },
    { name: 'Woodstock', wiki: 'https://en.wikipedia.org/wiki/Woodstock,_Georgia' },
    { name: 'Canton', wiki: 'https://en.wikipedia.org/wiki/Canton,_Georgia' },
    { name: 'Kennesaw', wiki: 'https://en.wikipedia.org/wiki/Kennesaw,_Georgia' },
    { name: 'Acworth', wiki: 'https://en.wikipedia.org/wiki/Acworth,_Georgia' },
    { name: 'Peachtree City', wiki: 'https://en.wikipedia.org/wiki/Peachtree_City,_Georgia' },
    { name: 'Fayetteville', wiki: 'https://en.wikipedia.org/wiki/Fayetteville,_Georgia' },
    { name: 'Newnan', wiki: 'https://en.wikipedia.org/wiki/Newnan,_Georgia' },
    { name: 'Gainesville', wiki: 'https://en.wikipedia.org/wiki/Gainesville,_Georgia' },
    { name: 'Dawsonville', wiki: 'https://en.wikipedia.org/wiki/Dawsonville,_Georgia' },
    { name: 'Jefferson', wiki: 'https://en.wikipedia.org/wiki/Jefferson,_Georgia' },
  ],
};

/**
 * Platforms shown in the homepage logo strip. Only list a platform where the
 * business really has a profile (`listed: true`). Yelp, Nextdoor and Thumbtack
 * profiles exist under the pre-rebrand name, so they show without a link; add
 * the `url` once they carry the AGS name and it also goes into the schema sameAs.
 */
export interface Platform {
  id: 'google' | 'yelp' | 'nextdoor' | 'thumbtack' | 'houzz' | 'facebook' | 'instagram';
  name: string;
  listed: boolean;
  url: string;
}

export const PLATFORMS: Platform[] = [
  { id: 'google', name: 'Google', listed: true, url: BUSINESS.sameAs[0] },
  { id: 'yelp', name: 'Yelp', listed: true, url: '' },
  { id: 'nextdoor', name: 'Nextdoor', listed: true, url: '' },
  { id: 'thumbtack', name: 'Thumbtack', listed: true, url: '' },
  { id: 'houzz', name: 'Houzz', listed: false, url: '' },
  { id: 'facebook', name: 'Facebook', listed: true, url: BUSINESS.sameAs[2] },
  { id: 'instagram', name: 'Instagram', listed: true, url: BUSINESS.sameAs[1] },
];

export const activePlatforms = () => PLATFORMS.filter((p) => p.listed);

export const BUSINESS_ID = `${SITE_URL}/#business`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

export const absoluteUrl = (path = '/') => {
  if (path.startsWith('http')) return path;
  const clean = path.split(/[?#]/)[0].replace(/\/+$/, '');
  if (!clean) return `${SITE_URL}/`;
  return `${SITE_URL}${clean.startsWith('/') ? clean : `/${clean}`}`;
};

/** Full LocalBusiness entity. Emitted once per page inside the @graph. */
export const businessSchema = () => ({
  '@type': ['HomeAndConstructionBusiness', 'GeneralContractor', 'LocalBusiness'],
  '@id': BUSINESS_ID,
  name: BUSINESS.name,
  legalName: BUSINESS.legalName,
  alternateName: BUSINESS.alternateNames,
  description: BUSINESS.description,
  disambiguatingDescription: BUSINESS.disambiguation,
  url: SITE_URL,
  logo: { '@type': 'ImageObject', url: BUSINESS.logo, width: 1024, height: 512 },
  image: BUSINESS.defaultImage,
  telephone: BUSINESS.phone,
  email: BUSINESS.email,
  currenciesAccepted: 'USD',
  hasMap: BUSINESS.mapUrl,
  address: {
    '@type': 'PostalAddress',
    streetAddress: BUSINESS.address.street,
    addressLocality: BUSINESS.address.city,
    addressRegion: BUSINESS.address.region,
    postalCode: BUSINESS.address.postalCode,
    addressCountry: BUSINESS.address.country,
  },
  geo: {
    '@type': 'GeoCoordinates',
    latitude: BUSINESS.geo.latitude,
    longitude: BUSINESS.geo.longitude,
  },
  openingHoursSpecification: [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: BUSINESS.hours.days,
      opens: BUSINESS.hours.opens,
      closes: BUSINESS.hours.closes,
    },
  ],
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'customer service',
    telephone: BUSINESS.phone,
    email: BUSINESS.email,
    areaServed: 'US-GA',
    availableLanguage: 'English',
  },
  knowsAbout: [
    { '@type': 'Thing', name: 'Hardscape', sameAs: 'https://en.wikipedia.org/wiki/Hardscape' },
    { '@type': 'Thing', name: 'Retaining wall', sameAs: 'https://en.wikipedia.org/wiki/Retaining_wall' },
    { '@type': 'Thing', name: 'Interlocking concrete pavers', sameAs: 'https://en.wikipedia.org/wiki/Paver_(flooring)' },
    'Driveway pavers',
    'Outdoor patio installation',
    'Retaining wall installation',
    'Pool deck pavers',
    'Stone veneer and masonry',
    'Decks and hardscape layout',
  ],
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Hardscaping & Stone Masonry Services',
    itemListElement: [
      ['Driveway Pavers', 'driveway-pavers'],
      ['Outdoor Patio Installation', 'outdoor-patio-builders'],
      ['Retaining Wall Installation', 'retaining-wall-installation'],
      ['Masonry and Fireplaces', 'masonry-fireplaces'],
      ['Deck Builders', 'deck-builders'],
      ['Pool Deck Pavers', 'pool-deck-pavers'],
      ['Stone Veneer', 'stone-veneer'],
      ['Landscape Design', 'landscape-design'],
    ].map(([name, slug]) => ({
      '@type': 'Offer',
      itemOffered: {
        '@type': 'Service',
        name,
        url: `${SITE_URL}/service/${slug}`,
        provider: { '@id': BUSINESS_ID },
        areaServed: BUSINESS.areaServed.map((city) => `${city.name}, GA`),
      },
    })),
  },
  areaServed: [
    ...BUSINESS.areaServed.map((c) => ({
      '@type': 'City',
      name: `${c.name}, GA`,
      sameAs: c.wiki,
    })),
  ],
  sameAs: Array.from(new Set([...BUSINESS.sameAs, ...PLATFORMS.filter((p) => p.url).map((p) => p.url)])),
});

export const websiteSchema = () => ({
  '@type': 'WebSite',
  '@id': WEBSITE_ID,
  url: SITE_URL,
  name: BUSINESS.name,
  alternateName: BUSINESS.alternateNames,
  inLanguage: 'en-US',
  publisher: { '@id': BUSINESS_ID },
});

export interface Crumb {
  name: string;
  path: string;
}

export const breadcrumbSchema = (crumbs: Crumb[], pageUrl: string) => ({
  '@type': 'BreadcrumbList',
  '@id': `${pageUrl}#breadcrumb`,
  itemListElement: crumbs.map((c, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: c.name,
    item: absoluteUrl(c.path),
  })),
});

export const faqSchema = (faqs: { q: string; a: string }[], pageUrl: string) => ({
  '@type': 'FAQPage',
  '@id': `${pageUrl}#faq`,
  mainEntity: faqs.map((f) => ({
    '@type': 'Question',
    name: f.q,
    acceptedAnswer: { '@type': 'Answer', text: f.a },
  })),
});

/** Strips [text](url) markdown and trims to a SERP-friendly meta description. */
export const toMetaDescription = (text: string, max = 158) => {
  const plain = text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\s+/g, ' ').trim();
  if (plain.length <= max) return plain;
  const cut = plain.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(' '))}…`;
};
