import React, { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { ServiceDynamicContent, ServiceData } from '../components/ServiceDynamicContent';
import { ServiceSeoExtras, LinkItem } from '../components/ServiceSeoExtras';
import { SEO } from '../components/SEO';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { NotFoundPage } from './NotFoundPage';
import { serviceDataDb, CORE_SERVICE_IDS } from '../lib/serviceData';
import { findLocalPage, localPrefixes, localPageUrl } from '../lib/localPages';
import { cities, cityById, City } from '../lib/cities';
import { buildFaqs, kindHub, pageMeta, ServiceKind } from '../lib/serviceFaqs';
import { blogPosts } from '../lib/blogData';
import { BUSINESS_ID, Crumb, absoluteUrl, faqSchema } from '../lib/business';
import { serviceHeroImages } from '../lib/serviceHeroImages';
import { getServiceCopy } from '../lib/serviceCopy';
import { ServicePlanningGuide } from '../components/ServicePlanningGuide';
import { LocalFacts } from '../components/LocalFacts';
import { metaDescriptionFor, priceOffers } from '../lib/localFacts';
import { ServiceFieldworkSection } from '../components/ServiceFieldworkSection';

const coreTitles: Record<string, string> = {
  'driveway-pavers': 'Driveway Paver Contractor Atlanta | Free Estimates',
  'outdoor-patio-builders': 'Patio Contractor Atlanta | Paver & Stone Patios',
  'retaining-wall-installation': 'Retaining Wall Contractor Atlanta | Free Estimates',
  'masonry-fireplaces': 'Outdoor Fireplaces & Fire Pits Atlanta | Masonry',
  'deck-builders': 'Deck Builders in Atlanta, GA',
  'pool-deck-pavers': 'Pool Deck Pavers Atlanta | Travertine Pool Decks',
  'stone-veneer': 'Stone Veneer Installation in Atlanta, GA',
  'landscape-design': '3D Landscape & Hardscape Design in Atlanta, GA',
};

// Landing pages of the Google Ads ad groups ("AGS Pavers - Contractor Intent").
// The H1, title and description repeat the ad group's keyword and the ad's
// promises, so the page matches the search and the ad (Quality Score).
const adLandingOverrides: Record<string, { heroTitle: string; title?: string; description: string }> = {
  'driveway-pavers': {
    heroTitle: 'Driveway Paver Contractor',
    description:
      'Licensed & insured driveway paver contractor in Metro Atlanta. Paver driveway installation and replacement by in-house crews. Free on-site estimate.',
  },
  'outdoor-patio-builders': {
    heroTitle: 'Paver Patio Contractor',
    description:
      'Licensed & insured patio contractor in Metro Atlanta. Custom paver and stone patios built by our own crews. Free on-site estimate and written quote.',
  },
  'retaining-wall-installation': {
    heroTitle: 'Retaining Wall Contractor',
    description:
      'Licensed & insured retaining wall contractor in Metro Atlanta. Stone and block walls built by in-house crews. Free on-site estimate and written quote.',
  },
  'hardscape-installation-atlanta': {
    heroTitle: 'Hardscape Contractor Atlanta',
    title: 'Hardscape Contractor Atlanta, GA | Free Estimates | AGS Stones',
    description:
      'Licensed & insured hardscape contractor in Atlanta. Patios, driveways, retaining walls and outdoor kitchens by in-house crews. Free on-site estimate.',
  },
};

// Which blog guides to surface for each kind of service.
const guidesByKind: Record<ServiceKind, string[]> = {
  driveway: ['paver-driveway-cost-atlanta', 'pavers-vs-concrete-driveway-georgia', 'how-to-choose-paver-contractor-atlanta', 'sinking-pavers-repair-atlanta'],
  patio: ['paver-patio-and-driveway-cost-atlanta', 'stamped-concrete-vs-pavers-atlanta', 'raised-paver-patio-vs-wood-composite-deck-atlanta', 'how-to-choose-paver-contractor-atlanta'],
  wall: ['how-to-choose-retaining-wall-contractor-atlanta', 'retaining-wall-cost-atlanta', 'why-retaining-walls-fail-georgia', 'permits-hoa-rules-hardscaping-atlanta'],
  kitchen: ['outdoor-kitchen-planning-guide', 'paver-patio-and-driveway-cost-atlanta'],
  pool: ['travertine-vs-pavers-pool-deck', 'how-to-clean-and-seal-pavers'],
  fire: ['outdoor-fireplace-vs-fire-pit-atlanta', 'outdoor-kitchen-planning-guide'],
  deck: ['raised-paver-patio-vs-wood-composite-deck-atlanta', 'outdoor-kitchen-planning-guide'],
  veneer: ['natural-vs-manufactured-stone-veneer-atlanta', 'outdoor-kitchen-planning-guide'],
  design: ['paver-patio-and-driveway-cost-atlanta', 'outdoor-kitchen-planning-guide'],
  hardscape: ['how-to-choose-paver-contractor-atlanta', 'paver-patio-and-driveway-cost-atlanta', 'fix-backyard-drainage-georgia-red-clay', 'permits-hoa-rules-hardscaping-atlanta'],
};

const kindToPrefix: Partial<Record<ServiceKind, string>> = {
  driveway: 'driveway-pavers',
  patio: 'stone-patios',
  wall: 'retaining-walls',
  kitchen: 'outdoor-kitchens',
};

interface ResolvedPage {
  data: ServiceData;
  path: string;
  kind: ServiceKind;
  city?: City;
  isCore: boolean;
}

const resolvePage = (id: string | undefined, underServicePath: boolean): ResolvedPage | null => {
  if (!id) return null;
  const isCore = CORE_SERVICE_IDS.includes(id);

  if (underServicePath) {
    return isCore ? { data: serviceDataDb[id], path: `/service/${id}`, kind: pageMeta[id].kind, isCore: true } : null;
  }
  if (isCore) return null; // core hubs only exist under /service/

  if (serviceDataDb[id] && pageMeta[id]) {
    const meta = pageMeta[id];
    return { data: serviceDataDb[id], path: `/${id}`, kind: meta.kind, city: meta.city ? cityById(meta.city) : undefined, isCore: false };
  }

  const local = findLocalPage(id);
  if (local) return { data: local.data, path: `/${local.slug}`, kind: local.prefix.kind, city: local.city, isCore: false };

  return null;
};

interface ServicePageProps {
  idOverride?: string;
  /** 'service' when mounted on /service/:id, 'root' for /:id pages. */
  scope?: 'service' | 'root';
}

export const ServicePage: React.FC<ServicePageProps> = ({ idOverride, scope = 'root' }) => {
  const params = useParams<{ id: string }>();
  const activeId = idOverride || params.id;
  const page = resolvePage(activeId, !idOverride && scope === 'service');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [activeId]);

  if (!page) return <NotFoundPage />;

  const { data, path, kind, city, isCore } = page;
  const pageCopy = getServiceCopy(kind, city?.name, city?.county);
  const heroImage = serviceHeroImages[kind];
  const displayName = data.name.replace(/\s+GA$/, '');
  const adLanding = adLandingOverrides[data.id];
  const title = adLanding?.title
    ?? (isCore
      ? `${coreTitles[data.id] ?? displayName} | AGS Stones`
      : `${displayName}${city ? ', GA' : ''} | Free Estimates | AGS Stones`);
  const description = adLanding?.description ?? metaDescriptionFor(kind, city, data.id);
  const url = absoluteUrl(path);

  const faqs = buildFaqs(kind, city?.name, city?.county);
  const hub = kindHub[kind];
  const offers = priceOffers(kind);

  const breadcrumbs: Crumb[] = [{ name: 'Services', path: '/services' }];
  if (!isCore && hub.path !== '/services') breadcrumbs.push(hub);
  breadcrumbs.push({ name: displayName, path });

  const serviceNode = {
    '@type': 'Service',
    '@id': `${url}#service`,
    name: city ? `${displayName}, GA` : displayName,
    serviceType: hub.name,
    description,
    url,
    image: absoluteUrl(heroImage),
    provider: { '@id': BUSINESS_ID },
    ...(offers ? { offers } : {}),
    areaServed: city
      ? { '@type': 'City', name: `${city.name}, GA`, containedInPlace: { '@type': 'AdministrativeArea', name: `${city.county}, GA` } }
      : cities.map((c) => ({ '@type': 'City', name: `${c.name}, GA` })),
  };

  // Internal links: core hubs link to every city page for the same service;
  // local pages link to the other services in the same city.
  const prefix = kindToPrefix[kind];
  let areaLinks: LinkItem[] = [];
  let areaHeading = 'Service Areas';
  if (isCore && prefix) {
    const label = localPrefixes.find((p) => p.prefix === prefix)!.label;
    areaLinks = cities.map((c) => ({ name: `${label} in ${c.name}`, path: localPageUrl(prefix, c.id) }));
    areaHeading = `${label} Near You`;
  } else if (city) {
    areaLinks = localPrefixes
      .map((p) => ({ name: `${p.label} in ${city.name}`, path: localPageUrl(p.prefix, city.id) }))
      .filter((l) => l.path !== path);
    if (hub.path !== '/services') areaLinks.push({ name: `${hub.name} (all areas)`, path: hub.path });
    areaLinks.push({ name: 'All Service Areas', path: '/service-areas' });
    areaHeading = `More Services in ${city.name}`;
  } else {
    areaLinks = [{ name: 'All Service Areas', path: '/service-areas' }, { name: 'All Services', path: '/services' }];
  }

  const guides: LinkItem[] = guidesByKind[kind]
    .map((slug) => blogPosts.find((p) => p.slug === slug))
    .filter(Boolean)
    .map((p) => ({ name: p!.title, path: `/blog/${p!.slug}` }));

  return (
    <div className="bg-paper min-h-screen relative flex flex-col">
      <SEO
        title={title}
        description={description}
        image={heroImage}
        canonicalPath={path}
        keywords={[displayName.toLowerCase(), `${hub.name.toLowerCase()} ${city ? city.name.toLowerCase() : 'atlanta'}`, 'hardscape contractor', 'AGS Stones']}
        breadcrumbs={breadcrumbs}
        schema={[serviceNode, faqSchema(faqs, url)]}
      />
      <Header />
      <main className="flex-grow">
        <ServiceDynamicContent
          data={{ ...data, ...pageCopy, heroImage, heroTitle: adLanding?.heroTitle }}
          showWallBuild={kind === 'wall'}
          fieldworkSection={<><LocalFacts kind={kind} serviceName={hub.name} city={city} /><ServiceFieldworkSection kind={kind} /></>}
          extraSections={
            <>
              <ServicePlanningGuide kind={kind} serviceName={displayName} />
              <ServiceSeoExtras
                faqs={faqs}
                faqHeading={city ? `${hub.name} Questions in ${city.name}` : `${displayName} Questions`}
                areaHeading={areaHeading}
                areaLinks={areaLinks}
                guides={guides}
              />
            </>
          }
        />
      </main>
      <Footer />
    </div>
  );
};
