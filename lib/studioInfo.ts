import { BUSINESS_ID, SITE_URL } from './business';

/** Facts about the 3D Yard Studio, shared by the page, its schema and llms.txt. */
export const STUDIO = {
  name: '3D Yard Studio',
  path: '/design-your-yard',
  description:
    'Free 3D tool for planning a paver driveway, front walkway, patio, pool deck, fire pit area or retaining wall. Homeowners set sizes in feet, try stone finishes and patterns, and send the design with an estimate request.',
};

export const studioFaqs = [
  {
    q: 'Is the 3D Yard Studio free?',
    a: 'Yes. It runs in your browser on a computer or phone, with nothing to install and no account to create.',
  },
  {
    q: 'What can I design in it?',
    a: 'A driveway, front walkway, back patio, pool deck, fire pit and outdoor kitchen area, and a retaining wall. For each one you choose the shape, the size in feet and the stone finish, and most have paver patterns and borders to try.',
  },
  {
    q: 'Does it show my own house?',
    a: 'No. It is a sample property for comparing materials, shapes and sizes. We measure your yard, slope and drainage during the free on-site visit.',
  },
  {
    q: 'Is the design a quote?',
    a: 'No. Sizes and stone colors are approximate. Send the design with your estimate request and we use it as the starting point for a written estimate after seeing the property.',
  },
];

export const studioSchema = {
  '@type': 'WebApplication',
  '@id': `${SITE_URL}${STUDIO.path}#app`,
  name: STUDIO.name,
  url: `${SITE_URL}${STUDIO.path}`,
  description: STUDIO.description,
  applicationCategory: 'DesignApplication',
  operatingSystem: 'Any',
  browserRequirements: 'Requires JavaScript and WebGL',
  image: `${SITE_URL}/images/studio/share.jpg`,
  isAccessibleForFree: true,
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  provider: { '@id': BUSINESS_ID },
};
