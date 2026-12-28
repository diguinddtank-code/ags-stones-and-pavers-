import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { SEO } from '../components/SEO';
import { PageHero } from '../components/PageHero';
import { Contact } from '../components/Contact';
import { CtaBand } from '../components/CtaBand';
import { serviceDataDb, CORE_SERVICE_IDS } from '../lib/serviceData';
import { absoluteUrl, BUSINESS, BUSINESS_ID } from '../lib/business';
import { cities } from '../lib/cities';
import { localPageUrl } from '../lib/localPages';
import { useReveal } from '../lib/useReveal';
import { Img } from '../components/ui/Img';

const servicesItemList = {
  '@type': 'ItemList',
  '@id': absoluteUrl('/services') + '#services',
  name: 'Hardscape Services',
  itemListElement: CORE_SERVICE_IDS.map((id, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    item: {
      '@type': 'Service',
      name: serviceDataDb[id].name,
      url: absoluteUrl(`/service/${id}`),
      provider: { '@id': BUSINESS_ID },
    },
  })),
};

interface ServiceCard {
  id: string;
  title: string;
  image: string;
  text: string;
  points: string[];
  local: { name: string; url: string }[];
}

// Local links mirror the ones the shared Services grid exposes, so /services keeps them.
const SERVICES: ServiceCard[] = [
  {
    id: 'driveway-pavers',
    title: 'Driveway Pavers',
    image: '/images/service-hero-driveway.webp',
    text: 'Interlocking paver driveways built on a base sized for vehicle traffic.',
    points: ['Excavation and compacted base', 'Permeable and standard pavers', 'Patterns, borders and colors'],
    local: [
      { name: 'Alpharetta', url: '/pavers-alpharetta-ga' },
      { name: 'Atlanta', url: '/driveway-pavers-atlanta' },
    ],
  },
  {
    id: 'outdoor-patio-builders',
    title: 'Patio Installation',
    image: '/images/service-hero-patio.webp',
    text: 'Paver and natural stone patios for dining, relaxing and everyday use.',
    points: ['Paver and natural stone', 'Steps, borders and transitions', 'Drainage planned in'],
    local: [
      { name: 'Johns Creek', url: '/patio-installation-johns-creek' },
      { name: 'Duluth', url: '/paver-patio-duluth-ga' },
    ],
  },
  {
    id: 'retaining-wall-installation',
    title: 'Retaining Walls',
    image: '/images/service-hero-retaining-wall.webp',
    text: 'Walls that hold a slope and make more of the yard usable.',
    points: ['Grade and slope planning', 'Block and stone wall systems', 'Drainage behind the wall'],
    local: [
      { name: 'Atlanta', url: '/retaining-walls-atlanta' },
      { name: 'Roswell', url: '/hardscape-roswell-ga' },
    ],
  },
  {
    id: 'masonry-fireplaces',
    title: 'Outdoor Kitchens & Fireplaces',
    image: '/images/service-hero-outdoor-kitchen.webp',
    text: 'Stone and masonry for outdoor kitchens, fireplaces, fire pits and columns.',
    points: ['Outdoor kitchen layouts', 'Fireplaces and fire features', 'Stone and masonry finishes'],
    local: [
      { name: 'Alpharetta', url: '/stone-patio-contractors-alpharetta-ga' },
      { name: 'Smyrna', url: '/hardscaping-smyrna' },
    ],
  },
  {
    id: 'pool-deck-pavers',
    title: 'Pool Deck Pavers',
    image: '/images/service-hero-pool-deck.webp',
    text: 'Paver and stone pool surrounds with matching coping and clean transitions.',
    points: ['Paver and stone options', 'Pool coping choices', 'Drainage and edge details'],
    local: [
      { name: 'Atlanta', url: '/pool-deck-pavers-atlanta' },
      { name: 'Roswell', url: '/paving-stone-contractor-roswell' },
    ],
  },
  {
    id: 'stone-veneer',
    title: 'Stone Veneer',
    image: '/images/service-hero-stone-veneer.webp',
    text: 'Stone veneer for exterior walls, entry columns, fireplaces and accents.',
    points: ['Facades, columns and accents', 'Stone style and finish choices', 'Clean installation details'],
    local: [
      { name: 'Alpharetta', url: '/pavers-alpharetta-ga' },
      { name: 'Johns Creek', url: '/paver-patio-johns-creek-ga' },
    ],
  },
  {
    id: 'deck-builders',
    title: 'Decks',
    image: '/images/service-hero-deck.webp',
    text: 'Decks built to connect with your patio, steps and the rest of the yard.',
    points: ['Wood and composite options', 'Deck-to-patio transitions', 'Layout for your yard'],
    local: [
      { name: 'Duluth', url: '/paver-patio-duluth-ga' },
      { name: 'Johns Creek', url: '/outdoor-kitchen-johns-creek-ga' },
    ],
  },
  {
    id: 'landscape-design',
    title: 'Landscape Design',
    image: '/images/service-hero-landscape-design.webp',
    text: 'Plan the layout, materials and grades before anything is built.',
    points: ['Layout planning', 'Material coordination', 'Site and access review'],
    local: [
      { name: 'Atlanta', url: '/hardscape-installation-atlanta' },
      { name: 'Roswell', url: '/hardscape-roswell-ga' },
    ],
  },
];

const HERO_POINTS = [
  'Licensed & insured',
  'In-house crews, no subcontractors',
  'Free on-site estimate, written quote',
];

const STEPS = [
  { title: 'Call or request a quote', text: 'Tell us what you want to build and where. It takes a couple of minutes.' },
  { title: 'Free on-site visit', text: 'We walk the property, measure, and look at grade, drainage and access.' },
  { title: 'Written quote', text: 'Scope, materials and price in writing. No obligation, no pressure.' },
  { title: 'Our crew builds it', text: 'AGS installers do the work, from excavation to the last cut paver.' },
];

const LOCAL_GROUPS = [
  { prefix: 'driveway-pavers', label: 'Driveway pavers' },
  { prefix: 'stone-patios', label: 'Patios' },
  { prefix: 'retaining-walls', label: 'Retaining walls' },
  { prefix: 'outdoor-kitchens', label: 'Outdoor kitchens' },
];

export const ServicesIndexPage: React.FC = () => {
  const mainRef = useRef<HTMLElement>(null);
  useReveal(mainRef);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-white font-sans text-brand-dark antialiased">
      <SEO
        title="Paver Installation & Hardscape Services in Atlanta | AGS"
        description="Driveway pavers, patio installation, retaining walls, pool decks and outdoor kitchens by a licensed Duluth, GA contractor. Free on-site estimates."
        breadcrumbs={[{ name: 'Services', path: '/services' }]}
        schema={[servicesItemList]}
      />

      <Header />

      <main ref={mainRef} className="flex-grow">
        <PageHero
          image="/images/service-hero-driveway.webp"
          title={<>Paver installation &amp; hardscape services in Atlanta</>}
          text="Driveway pavers, patios, retaining walls, pool decks, outdoor kitchens and stonework. One local contractor, our own crews, a written quote before any work starts."
          points={HERO_POINTS}
          note={`${BUSINESS.address.city}, ${BUSINESS.address.region}, serving Metro Atlanta`}
        />

        {/* One full course per service, photo and text trading sides */}
        <section id="services" className="bg-paper py-20 md:py-28">
          <div className="mx-auto max-w-[1560px] px-3 sm:px-8">
            <div className="mb-10 grid gap-5 px-2 sm:px-0 md:mb-14 lg:grid-cols-[1.4fr_1fr] lg:items-end">
              <h2 data-split className="h-section">{SERVICES.length} services. One stone &amp; paver contractor.</h2>
              <p data-reveal className="max-w-xl text-lg leading-relaxed text-slate-600 lg:justify-self-end">
                Pick a service to see how we build it and what to plan for. Not sure what you need? Call us and describe the space.
              </p>
            </div>
            <ul className="space-y-[5px]">
              {SERVICES.map((s, i) => (
                <li key={s.id} data-reveal className={`group grid gap-[5px] ${i % 2 ? 'lg:grid-cols-[5fr_7fr]' : 'lg:grid-cols-[7fr_5fr]'}`}>
                  <Link to={`/service/${s.id}`} tabIndex={-1} aria-hidden="true" className={`relative block aspect-[16/10] overflow-hidden lg:aspect-auto lg:min-h-[400px] ${i % 2 ? 'lg:order-2' : ''}`}>
                    <Img src={s.image} alt="" sizes="(min-width: 1024px) 58vw, 100vw" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]" />
                  </Link>
                  <div className={`flex flex-col justify-between gap-8 p-5 sm:p-8 ${['bg-[#d9cfbe]', 'bg-[#e4dccd]', 'bg-[#cbbfab]'][i % 3]}`}>
                    <div>
                      <h3 className="font-display text-[2.6rem] font-bold uppercase leading-[0.9] md:text-5xl"><Link to={`/service/${s.id}`} className="transition-colors hover:text-clay">{s.title}</Link></h3>
                      <p className="mt-3 max-w-[46ch] text-lg leading-relaxed text-soot/85">{s.text}</p>
                      <ul className="mt-5 max-w-md divide-y divide-soot/15 border-y border-soot/15">
                        {s.points.map((p) => <li key={p} className="py-2.5">{p}</li>)}
                      </ul>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
                      <Link to={`/service/${s.id}`} className="btn bg-soot text-white hover:bg-black">See {s.title.toLowerCase()}</Link>
                      <span className="flex gap-5">{s.local.map((l) => <Link key={l.url} to={l.url} className="link-line py-2">{l.name}</Link>)}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <p className="mt-10 px-2 text-lg text-slate-600 sm:px-0">
              Want to see finishes first? <Link to="/design-your-yard" className="link-line text-soot">Preview paver and stone options in 3D</Link>.
            </p>
          </div>
        </section>

        {/* How it works */}
        <section className="bg-[#f8f4ec] px-5 py-20 sm:px-8 md:py-28">
          <div className="mx-auto grid max-w-[1496px] gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
            <div>
              <h2 data-split className="h-section !text-[clamp(2.6rem,5vw,4.8rem)]">From first call to finished patio</h2>
              <Link to="/quote" className="btn btn-gold mt-8">Get my free estimate <ArrowRight size={18} aria-hidden="true" /></Link>
            </div>
            <ol className="border-t-2 border-soot">
              {STEPS.map((step, i) => (
                <li key={step.title} className="grid grid-cols-[3rem_1fr] gap-x-4 border-b border-joint py-6 md:grid-cols-[5rem_1fr] md:py-8">
                  <span aria-hidden="true" className="font-display text-5xl font-bold leading-[0.85] text-clay md:text-6xl">{i + 1}</span>
                  <div>
                    <h3 className="font-display text-[1.8rem] font-bold uppercase leading-[0.95]">{step.title}</h3>
                    <p className="mt-2 leading-relaxed text-slate-600">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Services near you */}
        <section className="bg-paper px-5 py-20 sm:px-8 md:py-28">
          <div className="mx-auto max-w-[1496px]">
            <div className="mb-10 grid gap-5 lg:grid-cols-[1.4fr_1fr] lg:items-end">
              <h2 data-split className="h-section !text-[clamp(2.6rem,5vw,4.8rem)]">Patio &amp; paver contractors near you</h2>
              <p data-reveal className="max-w-xl text-lg leading-relaxed text-slate-600">
                We install in {cities.length} cities around our {BUSINESS.address.city} base. Pick a service and your city. <Link to="/service-areas" className="link-line text-soot">All service areas</Link>
              </p>
            </div>
            <div className="grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
              {LOCAL_GROUPS.map((g) => (
                <div key={g.prefix} className="border-t-2 border-soot pt-4">
                  <h3 className="font-display text-3xl font-bold uppercase leading-none">{g.label}</h3>
                  <ul className="mt-3 grid grid-cols-2 gap-x-3">
                    {cities.map((c) => (
                      <li key={c.id}>
                        <Link to={localPageUrl(g.prefix, c.id)} title={`${g.label} in ${c.name}, GA`} className="block border-b border-joint py-2.5 transition-colors hover:text-clay">
                          {c.name}<span className="sr-only"> {g.label.toLowerCase()}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        <CtaBand
          title="Get a price for your project."
          text="Driveway, patio, wall or something else. We will come out, measure and put the quote in writing. Free and no obligation."
          image="/images/service-hero-pool-deck.webp"
        />

        <Contact />
      </main>

      <Footer />
    </div>
  );
};
