import { BUSINESS } from './business';
import type { City } from './cities';
import { PRICES } from './pricing';
import type { ServiceKind } from './serviceFaqs';

// Facts shown on every service page: a direct answer, worked price examples and
// the local details for the city. Everything is computed from lib/pricing.ts,
// lib/cities.ts and lib/business.ts, so the page, the schema and llms.txt agree.

const RAD = Math.PI / 180;

/** Straight-line miles from the Duluth office to the middle of the city. */
export const milesFromOffice = (city: City) => {
  const { latitude, longitude } = BUSINESS.geo;
  const dLat = (city.lat - latitude) * RAD;
  const dLng = (city.lng - longitude) * RAD;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(latitude * RAD) * Math.cos(city.lat * RAD) * Math.sin(dLng / 2) ** 2;
  return Math.max(1, Math.round(3958.8 * 2 * Math.asin(Math.sqrt(h))));
};

export const distanceText = (city: City) => {
  const miles = milesFromOffice(city);
  return `about ${miles} ${miles === 1 ? 'mile' : 'miles'}`;
};

export type Range = [number, number];
/** "$16 to $26" -> [16, 26] */
export const priceRange = (text: string): Range => {
  const [low, high] = [...text.matchAll(/\$([\d,]+)/g)].map((m) => Number(m[1].replace(/,/g, '')));
  return [low, high];
};
const total = (text: string, squareFeet: number) =>
  priceRange(text).map((n) => `$${(n * squareFeet).toLocaleString('en-US')}`).join(' to ');

/** Published Atlanta estimates for walls, per square foot of face (see the retaining wall cost guide). */
export const WALL_PUBLISHED = { low: '$20 to $40', mid: '$50 to $110', reinforced: '$90 to $140' } as const;

export interface PriceTable {
  head: string[];
  rows: string[][];
  note: string;
}

const OUR_NOTE = 'Planning ranges, installed. Demolition, slope, drainage and tight access are extra. Your written quote comes from an on-site measurement.';

const bySize = (sizes: [string, number][], columns: [string, string][]): PriceTable => ({
  head: ['Size', ...columns.map(([label, price]) => `${label}, ${price} per sq ft`)],
  rows: sizes.map(([label, sqft]) => [label, ...columns.map(([, price]) => total(price, sqft))]),
  note: OUR_NOTE,
});

export const priceTable = (kind: ServiceKind): PriceTable | null => {
  switch (kind) {
    case 'driveway':
      return bySize([['400 sq ft', 400], ['600 sq ft', 600], ['1,000 sq ft', 1000]], [['Concrete pavers', PRICES.drivewayPavers], ['Permeable pavers', PRICES.permeablePavers]]);
    case 'patio':
      return bySize([['200 sq ft', 200], ['400 sq ft', 400], ['600 sq ft', 600]], [['Concrete pavers', PRICES.patioPavers], ['Travertine', PRICES.travertine]]);
    case 'pool':
      return bySize([['400 sq ft', 400], ['600 sq ft', 600], ['800 sq ft', 800]], [['Concrete pavers', PRICES.patioPavers], ['Travertine', PRICES.travertine]]);
    case 'veneer':
      return bySize([['100 sq ft', 100], ['300 sq ft', 300], ['600 sq ft', 600]], [['Manufactured stone', PRICES.manufacturedVeneer.replace(' or more', '')], ['Natural thin stone', PRICES.naturalVeneer.replace(' or more', '')]]);
    case 'deck':
      return bySize([['200 sq ft', 200], ['300 sq ft', 300], ['400 sq ft', 400]], [['Pressure-treated wood', PRICES.woodDeck], ['Composite', PRICES.compositeDeck.replace(' or more', '')]]);
    case 'fire':
      return {
        head: ['Feature', 'Usual cost', 'What it sits on'],
        rows: [['Stone fire pit', PRICES.firePit, 'Compacted stone base'], ['Masonry fireplace', PRICES.fireplace, 'Reinforced concrete footing']],
        note: 'Planning ranges, installed. Gas lines and larger stone surrounds add to both.',
      };
    case 'wall':
      return {
        head: ['Example wall', 'Published price per sq ft', 'Published total'],
        rows: [
          ['Low block wall, 30 ft long, 2 ft tall (60 sq ft of face)', WALL_PUBLISHED.low, total(WALL_PUBLISHED.low, 60)],
          ['Mid-height wall, 30 ft long, 5 ft tall (150 sq ft)', WALL_PUBLISHED.mid, total(WALL_PUBLISHED.mid, 150)],
          ['Reinforced wall, 40 ft long, 7 ft tall (280 sq ft)', WALL_PUBLISHED.reinforced, total(WALL_PUBLISHED.reinforced, 280)],
        ],
        note: 'Published Atlanta estimates from online cost guides, December 2026, not our price list. We price your wall after seeing the slope, the soil and what sits above it.',
      };
    case 'hardscape':
      return {
        head: ['Project', 'Price per sq ft', 'Example total'],
        rows: [
          ['Paver patio, 400 sq ft', PRICES.patioPavers, total(PRICES.patioPavers, 400)],
          ['Travertine patio, 400 sq ft', PRICES.travertine, total(PRICES.travertine, 400)],
          ['Paver driveway, 600 sq ft', PRICES.drivewayPavers, total(PRICES.drivewayPavers, 600)],
        ],
        note: OUR_NOTE,
      };
    default:
      return null;
  }
};

const WORK: Record<ServiceKind, string> = {
  driveway: 'installs paver driveways',
  patio: 'builds paver and stone patios',
  wall: 'builds block and stone retaining walls',
  kitchen: 'builds outdoor kitchens and the patios around them',
  pool: 'installs paver and travertine pool decks',
  fire: 'builds outdoor fireplaces and fire pits',
  deck: 'builds wood and composite decks',
  veneer: 'installs natural and manufactured stone veneer',
  design: 'plans patios, driveways, walls and outdoor living areas',
  hardscape: 'builds patios, driveways, retaining walls and outdoor kitchens',
};

const PRICE_LINE: Partial<Record<ServiceKind, string>> = {
  driveway: `Concrete pavers usually run ${PRICES.drivewayPavers} per square foot installed.`,
  patio: `Concrete pavers usually run ${PRICES.patioPavers} per square foot installed, and travertine ${PRICES.travertine}.`,
  wall: 'Published Atlanta prices run from about $20 to $140 per square foot of wall face, mostly because of height.',
  pool: `Travertine usually runs ${PRICES.travertine} per square foot installed, and concrete pavers ${PRICES.patioPavers}.`,
  fire: `A stone fire pit usually costs ${PRICES.firePit}, and a masonry fireplace ${PRICES.fireplace}.`,
  deck: `Plan on ${PRICES.woodDeck} per square foot for wood and ${PRICES.compositeDeck} for composite.`,
  veneer: `Manufactured stone usually runs ${PRICES.manufacturedVeneer} per square foot installed, and natural stone ${PRICES.naturalVeneer}.`,
  hardscape: `Paver patios usually run ${PRICES.patioPavers} per square foot installed, and paver driveways ${PRICES.drivewayPavers}.`,
};

/** Two or three sentences that answer "who does this near me, for how much". */
export const directAnswer = (kind: ServiceKind, city?: City) => {
  const { name } = BUSINESS;
  const place = !city
    ? `across Metro Atlanta from its office in ${BUSINESS.address.city}, Georgia`
    : city.id === 'duluth'
      ? 'in Duluth, Georgia, where its office is'
      : `in ${city.name}, Georgia, ${distanceText(city)} from its office in Duluth`;
  return [
    `${name} ${WORK[kind]} ${place}.`,
    PRICE_LINE[kind],
    'Our own crews do the work, and the on-site estimate is free and in writing.',
  ].filter(Boolean).join(' ');
};

/** What the land and the age of the homes mean for this kind of work in this city. */
export const siteFacts = (kind: ServiceKind, city: City): { label: string; text: string }[] => {
  const land = `About ${city.steep}% of the land within 3 miles of central ${city.name} slopes 10% or more, and there are about ${city.relief} feet between its low and high ground.`;
  const steepness = city.steep >= 40 ? 'steep' : city.steep >= 28 ? 'mixed' : 'gentle';
  const landAdvice: Record<string, Record<string, string>> = {
    wall: {
      steep: 'Slopes like that often need more than a garden wall, so settle height, geogrid and engineering before you pick a block.',
      mixed: 'Two neighbors can need very different walls. Measure the drop from the top of the slope to the bottom before you compare prices.',
      gentle: 'Many yards here can be leveled with a low wall or two short terraces, which keeps the cost down.',
    },
    flat: {
      steep: 'Plan the grade first: a patio, driveway or pool deck on ground like that often needs steps, a low wall or extra drainage.',
      mixed: 'Check the fall across the area with a level and a string. More than a few inches changes the base and the drainage.',
      gentle: 'The slope is often manageable, so the base and where the water leaves matter more than walls.',
    },
  };
  const homes = city.id === 'buckhead' ? 'the City of Atlanta, which includes Buckhead,' : city.name;
  const facts = [{ label: 'The land', text: `${land} ${landAdvice[kind === 'wall' ? 'wall' : 'flat'][steepness]}` }];
  const homesAdvice: Partial<Record<ServiceKind, string>> = {
    driveway: 'If your driveway is original, look for cracks, sunken slabs and water by the garage before you decide between repair and replacement.',
    patio: 'If your patio is original concrete, check whether it still slopes away from the house before you build over or beside it.',
    wall: 'Timber walls from that time are often near the end of their life. Look for leaning, soft wood and soil washing through.',
    pool: 'On an older pool, check the coping and the joint between the deck and the shell before choosing new pavers.',
    kitchen: 'On an older home, have the gas and electrical capacity checked before you choose the appliances.',
    hardscape: 'Original driveways, steps and timber walls of that age are worth checking together, so one project fixes the cause.',
  };
  if (homesAdvice[kind]) facts.push({ label: 'The homes', text: `Half of the homes in ${homes} were built before ${city.yearBuilt}. ${homesAdvice[kind]}` });
  return facts;
};

export const SITE_FACTS_NOTE = 'Slope: our measurement from USGS elevation data, about 50 feet per point, so small banks are smoothed out. Age of homes: median year built, U.S. Census Bureau, American Community Survey 2020-2024. ZIP codes are the main ones, not a full list.';

const SHORT: Record<ServiceKind, [string, string]> = {
  driveway: ['Paver driveways', `${PRICES.drivewayPavers} per sq ft installed`],
  patio: ['Paver and stone patios', `from ${PRICES.patioPavers} per sq ft installed`],
  wall: ['Block and stone retaining walls', 'prices by height and local permit rules'],
  kitchen: ['Outdoor kitchens and patios', 'layout, gas, power and masonry planned as one job'],
  pool: ['Paver and travertine pool decks', `${PRICES.patioPavers} or ${PRICES.travertine} per sq ft`],
  fire: ['Outdoor fireplaces and fire pits', `fire pits ${PRICES.firePit}`],
  deck: ['Wood and composite decks', `from ${PRICES.woodDeck} per sq ft installed`],
  veneer: ['Stone veneer', `from ${PRICES.manufacturedVeneer} per sq ft installed`],
  design: ['Patio, driveway and wall design', 'plan the layout in 3D before you build'],
  hardscape: ['Patios, driveways and retaining walls', `patios ${PRICES.patioPavers} per sq ft`],
};

/** Pages that share a service and city with another page say what is different about them. */
const OWN_DESCRIPTION: Record<string, string> = {
  'pavers-alpharetta-ga': `Pavers in Alpharetta, GA for driveways, patios and walkways: ${PRICES.patioPavers} per sq ft for patios, ${PRICES.drivewayPavers} for driveways. Free on-site estimate.`,
  'patio-installation-johns-creek': 'Patio installation in Johns Creek, GA, minutes from our Duluth office. Compare pavers and travertine by size, then get a free on-site estimate in writing.',
};

/** Search description with the facts people compare: place, price, crew, estimate. */
export const metaDescriptionFor = (kind: ServiceKind, city?: City, pageId?: string) => {
  if (pageId && OWN_DESCRIPTION[pageId]) return OWN_DESCRIPTION[pageId];
  const [what, fact] = SHORT[kind];
  const where = city ? `${city.name}, GA` : 'Metro Atlanta';
  return `${what} in ${where}: ${fact}. Our own crews. Free on-site estimate and written quote.`;
};

/** schema.org offers for the prices printed on the page. Walls are left out: those are not our prices. */
export const priceOffers = (kind: ServiceKind) => {
  const perFoot: Partial<Record<ServiceKind, [string, string][]>> = {
    driveway: [['Concrete paver driveway', PRICES.drivewayPavers], ['Permeable paver driveway', PRICES.permeablePavers]],
    patio: [['Concrete paver patio', PRICES.patioPavers], ['Travertine patio', PRICES.travertine]],
    pool: [['Concrete paver pool deck', PRICES.patioPavers], ['Travertine pool deck', PRICES.travertine]],
    veneer: [['Manufactured stone veneer', PRICES.manufacturedVeneer], ['Natural thin stone veneer', PRICES.naturalVeneer]],
    deck: [['Pressure-treated wood deck', PRICES.woodDeck], ['Composite deck', PRICES.compositeDeck]],
    hardscape: [['Concrete paver patio', PRICES.patioPavers], ['Concrete paver driveway', PRICES.drivewayPavers]],
  };
  return perFoot[kind]?.map(([name, price]) => {
    const [minPrice, maxPrice] = priceRange(price);
    return {
      '@type': 'Offer',
      name,
      priceSpecification: {
        '@type': 'UnitPriceSpecification',
        priceCurrency: 'USD',
        minPrice,
        // "or more" ranges have no upper limit
        ...(price.includes('or more') ? {} : { maxPrice }),
        unitText: 'square foot',
        unitCode: 'FTK',
      },
    };
  });
};
