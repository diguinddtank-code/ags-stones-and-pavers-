// Metro Atlanta locations used to build city-specific service links and FAQs.

export interface City {
  id: string;
  name: string;
  county: string;
  /** Middle of the city (Census Bureau 2024 Gazetteer; Buckhead by hand), for distance and terrain. */
  lat: number;
  lng: number;
  /** Median year homes were built: Census Bureau, ACS 2020-2024, table B25035. Buckhead uses the City of Atlanta. */
  yearBuilt: number;
  /** % of land within 3 miles that slopes 10% or more, and feet from low to high ground: scripts/city-terrain.mjs. */
  steep: number;
  relief: number;
  /** Main ZIP codes homeowners there use. */
  zips: string[];
  /** Official page behind wallPermit. */
  permitUrl?: string;
  /** Retaining wall permit rule from the city or county's own page (checked December 2026). */
  wallPermit?: string;
}

export const cities: City[] = [
  { id: 'alpharetta', name: 'Alpharetta', county: 'Fulton County', lat: 34.0709, lng: -84.2727, yearBuilt: 1996, steep: 27, relief: 200, zips: ['30004', '30005', '30009', '30022'] },
  { id: 'johns-creek', name: 'Johns Creek', county: 'Fulton County', lat: 34.0327, lng: -84.2038, yearBuilt: 1995, steep: 31, relief: 280, zips: ['30005', '30022', '30024', '30097'], permitUrl: 'https://johnscreekga.gov/departments/community-development/building-permitting/do-i-need-a-permit', wallPermit: 'The City of Johns Creek lists retaining walls 48 inches or higher as work that needs a permit.' },
  { id: 'sandy-springs', name: 'Sandy Springs', county: 'Fulton County', lat: 33.9315, lng: -84.3689, yearBuilt: 1989, steep: 47, relief: 330, zips: ['30328', '30342', '30350'], permitUrl: 'https://www.sandyspringsga.gov/retaining-wall-permits', wallPermit: 'The City of Sandy Springs generally does not require a permit for a wall of 4 feet or less, measured from the bottom of the footing, that carries no extra load. Walls 6 feet or taller need an engineered design.' },
  { id: 'buckhead', name: 'Buckhead', county: 'Fulton County', lat: 33.8384, lng: -84.3797, yearBuilt: 1989, steep: 44, relief: 220, zips: ['30305', '30326', '30327', '30342'] },
  { id: 'roswell', name: 'Roswell', county: 'Fulton County', lat: 34.0395, lng: -84.3509, yearBuilt: 1989, steep: 33, relief: 320, zips: ['30075', '30076'], permitUrl: 'https://roswellgov.com/home/showpublisheddocument/992/638592258135000000', wallPermit: 'The City of Roswell requires an engineer’s design for retaining walls over 4 feet, measured from the bottom of the foundation to the top of the wall.' },
  { id: 'atlanta', name: 'Atlanta', county: 'Fulton and DeKalb Counties', lat: 33.7629, lng: -84.4227, yearBuilt: 1989, steep: 26, relief: 240, zips: ['30305', '30306', '30307', '30309', '30318', '30327'] },
  { id: 'cumming', name: 'Cumming', county: 'Forsyth County', lat: 34.2061, lng: -84.1338, yearBuilt: 1998, steep: 48, relief: 510, zips: ['30028', '30040', '30041'], permitUrl: 'https://www.forsythco.com/DepartmentsOffices/BuildingLicensing/Permitting', wallPermit: 'Forsyth County’s residential permit form (July 2024) requires a permit and an engineered design for retaining walls over 6 feet, measured from the bottom of the footing. Inside the Cumming city limits, check with the city.' },
  { id: 'duluth', name: 'Duluth', county: 'Gwinnett County', lat: 34.0015, lng: -84.1505, yearBuilt: 1994, steep: 32, relief: 210, zips: ['30096', '30097'], permitUrl: 'https://www.gwinnettcounty.gov/static/departments/planning/pdf/BPR-11_retaining_wall_guidelines.pdf', wallPermit: 'Gwinnett County requires a permit for retaining walls over 4 feet, measured from the top of the footing, and sealed engineering drawings over 6 feet (guidelines dated August 2017). Inside the Duluth city limits the city issues the permit, so confirm the height with its building department.' },
  { id: 'milton', name: 'Milton', county: 'Fulton County', lat: 34.1443, lng: -84.3142, yearBuilt: 2002, steep: 45, relief: 270, zips: ['30004'] },
  { id: 'suwanee', name: 'Suwanee', county: 'Gwinnett County', lat: 34.0511, lng: -84.0659, yearBuilt: 2003, steep: 41, relief: 240, zips: ['30024'], permitUrl: 'https://www.gwinnettcounty.gov/static/departments/planning/pdf/BPR-11_retaining_wall_guidelines.pdf', wallPermit: 'Gwinnett County requires a permit for retaining walls over 4 feet, measured from the top of the footing, and sealed engineering drawings over 6 feet (guidelines dated August 2017). Inside the Suwanee city limits the city issues the permit, so confirm the height with its building department.' },
  { id: 'marietta', name: 'Marietta', county: 'Cobb County', lat: 33.9536, lng: -84.5425, yearBuilt: 1987, steep: 27, relief: 410, zips: ['30008', '30060', '30062', '30064', '30066', '30067', '30068'] },
  { id: 'smyrna', name: 'Smyrna', county: 'Cobb County', lat: 33.8626, lng: -84.5161, yearBuilt: 1990, steep: 42, relief: 280, zips: ['30080', '30082'] },
];

/** Answer to "do I need a permit for a retaining wall in <city>?". */
export const wallPermitAnswer = (city: City) =>
  `${city.wallPermit ?? `Many Metro Atlanta cities start requiring one at about 4 feet, measured from the bottom of the footing. We did not find a published height for ${city.name}, so confirm with the building department.`} A wall that supports a driveway, pool, building or steep slope can need one at any height.`;

export const cityById = (id: string) => cities.find((city) => city.id === id);
