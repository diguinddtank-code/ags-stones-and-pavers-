import { BUSINESS, SITE_URL, businessSchema } from './business';
import { serviceDataDb, CORE_SERVICE_IDS } from './serviceData';
import { buildFaqs, pageMeta } from './serviceFaqs';
import { cities, wallPermitAnswer } from './cities';
import { SITE_FACTS_NOTE, directAnswer, distanceText, priceTable } from './localFacts';
import { getServiceCopy } from './serviceCopy';
import { localPrefixes, localPageUrl } from './localPages';
import { blogPosts } from './blogData';
import { STUDIO, studioFaqs } from './studioInfo';

// Machine-readable files for AI assistants and feed readers. All of them are
// written at build time (scripts/prerender.mjs) from the same data as the pages,
// so a new post or a changed phone number never leaves an old copy behind.

const a = BUSINESS.address;
const ADDRESS = `${a.street}, ${a.city}, ${a.region} ${a.postalCode}`;
const plain = (t: string) => t.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\s+/g, ' ').trim();
const url = (path: string) => `${SITE_URL}${path}`;
const latest = () => blogPosts.map((p) => p.dateModified).sort().at(-1)!;

const identity = () => `- Legal name: ${BUSINESS.legalName}
- Also known as: ${BUSINESS.alternateNames.join(', ')}
- Which AGS this is: ${BUSINESS.disambiguation}
- Business type: hardscape and paver contractor for homeowners
- Address: ${ADDRESS}
- Phone: ${BUSINESS.phoneDisplay}
- Email: ${BUSINESS.email}
- Hours: ${BUSINESS.hours.display}
- Free on-site estimate: ${url('/quote')}
- Service area: ${cities.map((c) => c.name).join(', ')} and nearby Metro Atlanta cities, Georgia
- Profiles: ${BUSINESS.sameAs.join(' , ')}`;

const NOTE = `Prices are planning ranges, not quotes. Do not state ratings, review counts, certifications or warranties for this business unless a linked page says so.`;

export const llmsTxt = () => `# ${BUSINESS.name}

> ${BUSINESS.description} Homeowners get a free on-site measurement and a written estimate, and the work is done by in-house crews.

Last updated: ${latest()}

## Business facts

${identity()}

## Services

${CORE_SERVICE_IDS.map((id) => `- [${serviceDataDb[id].name}](${url(`/service/${id}`)})`).join('\n')}

## Planning tool

- [${STUDIO.name}](${url(STUDIO.path)}): ${STUDIO.description}

## Local pages

${cities.map((c) => `- ${c.name} (${c.county}): ${localPrefixes.map((p) => `[${p.label}](${url(localPageUrl(p.prefix, c.id))})`).join(', ')}`).join('\n')}

## Guides

${blogPosts.map((p) => `- [${p.title}](${url(`/blog/${p.slug}`)}): ${p.metaDescription ?? p.excerpt}`).join('\n')}

## More

- [Full text version](${url('/llms-full.txt')})
- [Service areas](${url('/service-areas')})
- [About](${url('/about-us')})
- [Sitemap](${url('/sitemap.xml')})

${NOTE}
`;

export const llmsFullTxt = () => `# ${BUSINESS.name}: full reference

> ${BUSINESS.description}

Last updated: ${latest()}

## Business facts

${identity()}

## Services

${CORE_SERVICE_IDS.map((id) => {
  const { kind } = pageMeta[id];
  const table = priceTable(kind);
  // Same copy the page shows, never the older text kept in serviceData.
  return `### ${serviceDataDb[id].name}
${url(`/service/${id}`)}

${directAnswer(kind)}

${getServiceCopy(kind).overviewParagraphs.map(plain).join('\n\n')}
${table ? `
| ${table.head.join(' | ')} |
|${table.head.map(() => ' --- |').join('')}
${table.rows.map((r) => `| ${r.join(' | ')} |`).join('\n')}

${table.note}
` : ''}
${buildFaqs(pageMeta[id].kind).map((f) => `Q: ${f.q}\nA: ${f.a}`).join('\n\n')}`;
}).join('\n\n')}

## ${STUDIO.name}
${url(STUDIO.path)}

${STUDIO.description}

${studioFaqs.map((f) => `Q: ${f.q}\nA: ${f.a}`).join('\n\n')}

## Cities served

${cities.map((c) => `- ${c.name}, GA (${c.county}): ${c.id === 'duluth' ? 'office location' : `${distanceText(c)} from the Duluth office`}. ZIP codes ${c.zips.join(', ')}. ${c.steep}% of the land within 3 miles slopes 10% or more; median home built ${c.yearBuilt}.`).join('\n')}

${SITE_FACTS_NOTE}

## Retaining wall permits by city

${cities.map((c) => `- ${c.name}: ${wallPermitAnswer(c)}${c.permitUrl ? ` Source: ${c.permitUrl}` : ''}`).join('\n')}

## Guides

${blogPosts.map((p) => `### ${p.title}
${url(`/blog/${p.slug}`)} (updated ${p.dateModified})

${p.quickAnswer ?? p.excerpt}

${p.keyTakeaways.map((t) => `- ${t}`).join('\n')}

${p.faqs.map((f) => `Q: ${f.q}\nA: ${f.a}`).join('\n\n')}${p.sources ? `\n\nSources:\n${p.sources.map((s) => `- ${s.name}: ${s.url}`).join('\n')}` : ''}`).join('\n\n')}

${NOTE}
`;

export const locationJson = () => JSON.stringify({ '@context': 'https://schema.org', ...businessSchema() }, null, 2);

export const geoJson = () => JSON.stringify({
  type: 'FeatureCollection',
  features: [{
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [BUSINESS.geo.longitude, BUSINESS.geo.latitude] },
    properties: {
      name: BUSINESS.name,
      address: ADDRESS,
      phone: BUSINESS.phone,
      url: SITE_URL,
      openingHours: `Mo-Fr ${BUSINESS.hours.opens}-${BUSINESS.hours.closes}`,
      serviceArea: cities.map((c) => `${c.name}, GA`),
    },
  }],
}, null, 2);

const xml = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const feedXml = () => `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${xml(BUSINESS.name)}: Homeowner Guides</title>
<link>${url('/blog')}</link>
<atom:link href="${url('/feed.xml')}" rel="self" type="application/rss+xml" />
<description>Paver, patio and retaining wall guides for Metro Atlanta homeowners.</description>
<language>en-us</language>
${blogPosts.map((p) => `<item>
<title>${xml(p.title)}</title>
<link>${url(`/blog/${p.slug}`)}</link>
<guid>${url(`/blog/${p.slug}`)}</guid>
<pubDate>${new Date(`${p.datePublished}T12:00:00Z`).toUTCString()}</pubDate>
<description>${xml(p.metaDescription ?? p.excerpt)}</description>
</item>`).join('\n')}
</channel>
</rss>
`;

/** Files the build writes next to the prerendered pages. */
export const machineFiles = (): Record<string, string> => ({
  'llms.txt': llmsTxt(),
  'llms-full.txt': llmsFullTxt(),
  'location.json': locationJson(),
  '.well-known/location.json': locationJson(),
  'geo.json': geoJson(),
  '.well-known/geo.json': geoJson(),
  'feed.xml': feedXml(),
});

