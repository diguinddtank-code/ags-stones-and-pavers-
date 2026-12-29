import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { SEO } from '../components/SEO';
import { PageHero } from '../components/PageHero';
import { Contact } from '../components/Contact';
import { CtaBand } from '../components/CtaBand';
import { localPageUrl } from '../lib/localPages';
import { cities } from '../lib/cities';
import { distanceText } from '../lib/localFacts';
import { BUSINESS } from '../lib/business';
import { useReveal } from '../lib/useReveal';

/** One plain-language line per city: what homeowners there usually call us for. */
const CITY_COPY: Record<string, string> = {
  alpharetta: 'Paver driveways, patio installation and retaining walls for Alpharetta homes. If the lot slopes, we plan the wall, grade and drainage together.',
  'johns-creek': 'Patios, outdoor kitchens and pool decks for Johns Creek homes, right next door to our Duluth office.',
  'sandy-springs': 'Paver patios, driveways and retaining walls planned around the grade and access of your Sandy Springs lot.',
  buckhead: 'Paver driveways, stone patios and stone features for Buckhead homes, with layouts fitted to the property.',
  roswell: 'Driveway pavers, patios, retaining walls and stonework for Roswell homeowners.',
  atlanta: 'Patio installation, paver driveways and retaining walls for homes in and around the City of Atlanta.',
  cumming: 'Paver driveways, patios, retaining walls and outdoor features in Cumming and across Forsyth County.',
  duluth: 'Our home base. Paver patios, driveways and walls for Duluth homeowners, close to our office.',
  milton: 'Driveways, patios, retaining walls and outdoor living spaces for Milton homes.',
  suwanee: 'Patios, driveways, retaining walls and outdoor living features for Suwanee homes, next door to Duluth.',
  marietta: 'Paver patios, driveways and retaining walls for Marietta and Cobb County homeowners.',
  smyrna: 'Retaining walls, paver patios and masonry for Smyrna homes. Ask about walls for sloped backyards.',
};

const SERVICE_PREFIXES = [
  { prefix: 'driveway-pavers', label: 'Driveway pavers' },
  { prefix: 'stone-patios', label: 'Patios' },
  { prefix: 'retaining-walls', label: 'Retaining walls' },
  { prefix: 'outdoor-kitchens', label: 'Outdoor kitchens' },
];

/** Most-searched local projects (Search Console), each linked to its local page. */
const POPULAR = [
  { prefix: 'stone-patios', city: 'atlanta', label: 'Patio installation in Atlanta' },
  { prefix: 'driveway-pavers', city: 'atlanta', label: 'Driveway pavers in Atlanta' },
  { prefix: 'retaining-walls', city: 'smyrna', label: 'Retaining walls in Smyrna' },
  { prefix: 'retaining-walls', city: 'alpharetta', label: 'Retaining walls in Alpharetta' },
  { prefix: 'outdoor-kitchens', city: 'johns-creek', label: 'Outdoor kitchens in Johns Creek' },
  { prefix: 'stone-patios', city: 'duluth', label: 'Paver patios in Duluth' },
];

const HERO_POINTS = [
  'Licensed & insured',
  'In-house crews, no subcontractors',
  'Free on-site estimate, written quote',
];

const REASONS = [
  { title: 'We come to you', text: 'A free on-site estimate anywhere in our service area. We measure, look at grade and drainage, and put the quote in writing.' },
  { title: 'Same crew, every city', text: 'Our own installers do the work, whether you are in Duluth or Marietta. No subcontractors.' },
  { title: 'Built for Georgia clay', text: 'Excavation, compacted base and drainage planned for local soil, so pavers stay flat and walls stay put.' },
  { title: 'Licensed & insured', text: 'A Georgia hardscape contractor, covered for the work on your property.' },
];

export const LocationsPage: React.FC = () => {
  const mainRef = useRef<HTMLElement>(null);
  useReveal(mainRef);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const { city: homeCity, region } = BUSINESS.address;

  return (
    <div className="flex min-h-screen flex-col bg-white font-sans text-brand-dark antialiased">
      <SEO
        title="Paver & Patio Contractor Near Me | Metro Atlanta Service Areas"
        description="Duluth-based paver and patio contractor serving Alpharetta, Johns Creek, Roswell, Smyrna, Marietta, Atlanta and more. Free on-site estimates."
        breadcrumbs={[{ name: 'Service Areas', path: '/service-areas' }]}
      />

      <Header />

      <main ref={mainRef} className="flex-grow">
        <PageHero
          image="/images/service-hero-patio.webp"
          title={<>Paver &amp; patio contractor near you in Metro Atlanta</>}
          text={`Based in ${homeCity}, ${region}. Our own crews install paver driveways, patios, retaining walls and outdoor kitchens in ${cities.length} cities across Metro Atlanta. Find your city below.`}
          points={HERO_POINTS}
        />

        {/* Jump to a city */}
        <nav aria-label="Jump to your city" className="bg-soot text-white">
          <ul className="mx-auto flex max-w-[1560px] flex-wrap gap-x-7 px-5 py-5 sm:px-8 lg:justify-between lg:gap-x-4">
            {cities.map((c) => <li key={c.id}><a href={`#${c.id}`} className="inline-flex min-h-[44px] items-center font-display text-xl font-bold uppercase transition-colors hover:text-brand-gold">{c.name}</a></li>)}
          </ul>
        </nav>

        {/* City directory */}
        <section id="local-coverage" className="bg-paper px-5 py-20 sm:px-8 md:py-28">
          <div className="mx-auto max-w-[1496px]">
            <div className="mb-10 grid gap-5 md:mb-14 lg:grid-cols-[1.4fr_1fr] lg:items-end">
              <h2 data-split className="h-section">Local pavers contractor in {cities.length} Atlanta-area cities</h2>
              <p data-reveal className="max-w-xl text-lg leading-relaxed text-slate-600 lg:justify-self-end">
                Pick your city to see driveway, patio, retaining wall and outdoor kitchen work near you. Every estimate is free, on site and in writing.
              </p>
            </div>
            <ul className="border-t-2 border-soot">
              {cities.map((c) => (
                <li key={c.id} id={c.id} className="grid scroll-mt-20 gap-x-12 gap-y-4 border-b border-joint py-7 md:py-9 lg:grid-cols-[1fr_1.1fr_1fr]">
                  <div>
                    <h3 className="font-display text-[2.8rem] font-bold uppercase leading-[0.86] md:text-6xl">{c.name}, GA</h3>
                    <p className="mt-2 text-slate-500">{c.county}, {c.id === 'duluth' ? 'home base' : `${distanceText(c)} from our office`}</p>
                    <p className="mt-1 text-slate-500">ZIP {c.zips.join(', ')}</p>
                  </div>
                  <p className="max-w-[52ch] text-[17px] leading-relaxed text-slate-600">{CITY_COPY[c.id] ?? `Paver driveways, patios and retaining walls for ${c.name} homes.`}</p>
                  <ul className="grid grid-cols-2 gap-x-6">
                    {SERVICE_PREFIXES.map(({ prefix, label }) => (
                      <li key={prefix}>
                        <Link to={localPageUrl(prefix, c.id)} title={`${label} in ${c.name}, GA`} className="inline-flex min-h-[44px] items-center font-semibold underline decoration-joint decoration-2 underline-offset-[5px] transition-colors hover:text-clay hover:decoration-clay">
                          {label}<span className="sr-only"> in {c.name}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
            <div className="mt-12 flex flex-col gap-5 bg-[#d9cfbe] p-6 md:flex-row md:items-center md:justify-between md:p-10">
              <div>
                <h3 className="font-display text-4xl font-bold uppercase leading-[0.92]">Not sure we cover your street?</h3>
                <p className="mt-2 text-lg text-soot/80">Call and give us your address. We will tell you straight away.</p>
              </div>
              <a href={BUSINESS.phoneHref} className="font-display text-5xl font-bold leading-none transition-colors hover:text-clay">{BUSINESS.phoneDisplay}</a>
            </div>
          </div>
        </section>

        {/* Popular local projects */}
        <section className="bg-soot px-3 py-20 text-white sm:px-8 md:py-28">
          <div className="mx-auto max-w-[1496px]">
            <h2 data-split className="h-section mb-10 px-2 sm:px-0">What homeowners call us for most</h2>
            <ul data-reveal-stagger className="grid gap-[5px] text-soot sm:grid-cols-2 lg:grid-cols-12">
              {POPULAR.map((p, i) => (
                <li key={`${p.prefix}-${p.city}`} className={['lg:col-span-5', 'lg:col-span-4', 'lg:col-span-3', 'lg:col-span-3', 'lg:col-span-5', 'lg:col-span-4'][i]}>
                  <Link to={localPageUrl(p.prefix, p.city)} className="flex h-full min-h-[96px] items-end bg-[#cbbfab] p-5 font-display text-[1.7rem] font-bold uppercase leading-[0.95] transition-colors hover:bg-brand-gold lg:min-h-[150px] lg:text-3xl">{p.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Why a local contractor */}
        <section className="bg-[#f8f4ec] px-5 py-20 sm:px-8 md:py-28">
          <div className="mx-auto grid max-w-[1496px] gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
            <div>
              <h2 data-split className="h-section !text-[clamp(2.6rem,5vw,4.8rem)]">A patio company near you, not a call center.</h2>
              <p data-reveal className="mt-6 max-w-lg text-lg leading-relaxed text-slate-600">
                We work out of {homeCity}, {region}. When you call, you reach the company that will be at your property.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
                <Link to="/quote" className="btn btn-gold">Get my free estimate <ArrowRight size={18} aria-hidden="true" /></Link>
                <Link to="/services" className="link-line">Our services</Link>
              </div>
            </div>
            <dl className="border-t-2 border-soot">
              {REASONS.map(({ title, text }) => (
                <div key={title} className="grid gap-2 border-b border-joint py-6 sm:grid-cols-[0.8fr_1fr] sm:gap-8">
                  <dt className="font-display text-[1.9rem] font-bold uppercase leading-[0.95]">{title}</dt>
                  <dd className="leading-relaxed text-slate-600">{text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <CtaBand
          title="Free estimate in your city."
          text="Tell us where you are and what you want to build. We will come out, measure and send a written quote. No obligation."
          image="/images/service-hero-outdoor-kitchen.webp"
        />

        <Contact />
      </main>

      <Footer />
    </div>
  );
};
