// Metro Atlanta locations used to build city-specific service links and FAQs.

export interface City {
  id: string;
  name: string;
  county: string;
  /** Retaining wall permit rule from the city or county's own page (checked December 2026). */
  wallPermit?: string;
}

export const cities: City[] = [
  { id: 'alpharetta', name: 'Alpharetta', county: 'Fulton County' },
  { id: 'johns-creek', name: 'Johns Creek', county: 'Fulton County', wallPermit: 'The City of Johns Creek lists retaining walls 48 inches or higher as work that needs a permit.' },
  { id: 'sandy-springs', name: 'Sandy Springs', county: 'Fulton County', wallPermit: 'The City of Sandy Springs generally does not require a permit for a wall of 4 feet or less, measured from the bottom of the footing, that carries no extra load. Walls 6 feet or taller need an engineered design.' },
  { id: 'buckhead', name: 'Buckhead', county: 'Fulton County' },
  { id: 'roswell', name: 'Roswell', county: 'Fulton County', wallPermit: 'The City of Roswell requires an engineer’s design for retaining walls over 4 feet, measured from the bottom of the foundation to the top of the wall.' },
  { id: 'atlanta', name: 'Atlanta', county: 'Fulton and DeKalb Counties' },
  { id: 'cumming', name: 'Cumming', county: 'Forsyth County', wallPermit: 'Forsyth County’s residential permit form (July 2024) requires a permit and an engineered design for retaining walls over 6 feet, measured from the bottom of the footing. Inside the Cumming city limits, check with the city.' },
  { id: 'duluth', name: 'Duluth', county: 'Gwinnett County' },
  { id: 'milton', name: 'Milton', county: 'Fulton County' },
  { id: 'suwanee', name: 'Suwanee', county: 'Gwinnett County' },
  { id: 'marietta', name: 'Marietta', county: 'Cobb County' },
  { id: 'smyrna', name: 'Smyrna', county: 'Cobb County' },
];

/** Answer to "do I need a permit for a retaining wall in <city>?". */
export const wallPermitAnswer = (city: City) =>
  `${city.wallPermit ?? `Many Metro Atlanta cities start requiring one at about 4 feet, measured from the bottom of the footing. We did not find a published height for ${city.name}, so confirm with the building department.`} A wall that supports a driveway, pool, building or steep slope can need one at any height.`;

export const cityById = (id: string) => cities.find((city) => city.id === id);
