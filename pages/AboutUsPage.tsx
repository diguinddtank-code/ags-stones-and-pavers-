import React, { useEffect, useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { SEO } from '../components/SEO';
import { PageHero } from '../components/PageHero';
import { Contact } from '../components/Contact';
import { CtaBand } from '../components/CtaBand';
import { Img } from '../components/ui/Img';
import { BUSINESS, activePlatforms } from '../lib/business';
import { cities } from '../lib/cities';
import { useReveal } from '../lib/useReveal';

const fieldScenes = [
  {
    image: '/images/fieldwork-excavation-truck.jpg',
    alt: 'Illustrative driveway excavation with a mini excavator, service truck and paver materials',
    label: 'Prepare the site',
    detail: 'Old material comes out. We check access and read the grade before any new work starts.',
  },
  {
    image: '/images/fieldwork-base-compaction.jpg',
    alt: 'Illustrative paver crew compacting aggregate and checking the patio grade',
    label: 'Build the base',
    detail: 'The base is shaped, compacted and pitched for water, so the surface stays flat on Georgia clay.',
  },
  {
    image: '/images/fieldwork-paver-setting.jpg',
    alt: 'Illustrative close view of an installer setting pavers by hand',
    label: 'Set each paver',
    detail: 'Pattern, borders, cuts and transitions are fitted to the space and the surfaces around it.',
  },
];

const HERO_POINTS = [
  'Licensed & insured in Georgia',
  'In-house crews, no subcontractors',
  'Free on-site estimate with a written quote',
];

const TRUST = [
  { title: 'Licensed & insured', text: 'Covered for the work on your property.' },
  { title: 'In-house crews', text: 'Our own installers. No subcontractors.' },
  { title: 'Free on-site estimate', text: 'Measured on site, quoted in writing.' },
  { title: 'Open Mon–Fri', text: BUSINESS.hours.display.replace(/^Mon–Fri:\s*/, '') },
];

const CHECKS = [
  { title: 'Insurance', text: 'Ask for the current certificate, sent by the insurance agent, before work starts.' },
  { title: 'The written scope', text: 'Base depth, drainage, materials, cleanup and payment stages belong in the quote. If something is missing, ask us to add it.' },
  { title: 'Permits', text: 'Ask who files the permit and the HOA request for your address, and have the answer written into the contract.' },
  { title: 'Warranty', text: 'Ask what is covered, for how long, and whether settling is included. The terms are the ones in your signed contract.' },
];

const SERVICE_LINKS = [
  { to: '/service/driveway-pavers', label: 'Driveway pavers' },
  { to: '/service/outdoor-patio-builders', label: 'Paver & stone patios' },
  { to: '/service/retaining-wall-installation', label: 'Retaining walls' },
  { to: '/service/pool-deck-pavers', label: 'Pool deck pavers' },
  { to: '/service/masonry-fireplaces', label: 'Outdoor kitchens & fireplaces' },
  { to: '/service/stone-veneer', label: 'Stone veneer' },
  { to: '/service/deck-builders', label: 'Decks' },
  { to: '/service/landscape-design', label: 'Landscape design' },
];

const linkClass = 'font-semibold text-[#1b1c1d] underline decoration-[#9c4a2c]/50 underline-offset-4 transition-colors hover:text-[#9c4a2c]';

export const AboutUsPage: React.FC = () => {
  const mainRef = useRef<HTMLElement>(null);
  useReveal(mainRef);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const { street, city, region, postalCode } = BUSINESS.address;

  return (
    <div className="flex min-h-screen flex-col bg-white font-sans text-brand-dark antialiased">
      <SEO
        title="About AGS Stones and Pavers | Paver Contractor in Duluth, GA"
        description="Licensed & insured paver and patio contractor based in Duluth, GA. In-house crews, free on-site estimates and written quotes across Metro Atlanta."
        breadcrumbs={[{ name: 'About Us', path: '/about-us' }]}
        schema={[{ '@type': 'AboutPage', '@id': 'https://www.agsstonesandpavers.com/about-us#about', url: 'https://www.agsstonesandpavers.com/about-us', name: 'About AGS Stones and Pavers', about: { '@id': 'https://www.agsstonesandpavers.com/#business' } }]}
      />

      <Header />

      <main ref={mainRef} className="flex-grow">
        <PageHero
          image="/images/fieldwork-retaining-wall.jpg"
          title={<>Paver &amp; patio contractor based in {city}, GA</>}
          text="AGS Stones and Pavers installs paver driveways, patios, retaining walls and outdoor living spaces across Metro Atlanta. We quote it, plan it and build it with our own crews."
          points={HERO_POINTS}
        />

        {/* Trust strip */}
        <section aria-label="Why homeowners hire AGS" className="bg-soot text-white">
          <ul className="mx-auto grid max-w-[1560px] grid-cols-2 gap-x-6 gap-y-5 px-5 py-7 sm:px-8 lg:grid-cols-4">
            {TRUST.map(({ title, text }) => (
              <li key={title}>
                <span className="block font-display text-xl font-bold uppercase leading-none sm:text-2xl">{title}</span>
                <span className="mt-1 block text-[15px] leading-snug text-white/70">{text}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Who we are */}
        <section className="bg-[#f8f4ec] px-5 py-20 sm:px-8 md:py-28">
          <div className="mx-auto grid max-w-[1496px] items-center gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16">
            <div className="min-w-0">
              <h2 data-split className="h-section !text-[clamp(2.6rem,5vw,4.8rem)]">
                Local. Hands-on. Accountable for the work.
              </h2>
              <div data-reveal className="mt-6 space-y-4 text-base leading-relaxed text-slate-600 sm:text-lg">
                <p>
                  AGS Stones and Pavers is a licensed and insured hardscape contractor based in {city}, Georgia. We work with homeowners across Metro Atlanta on{' '}
                  <Link className={linkClass} to="/service/driveway-pavers">paver driveways</Link>,{' '}
                  <Link className={linkClass} to="/service/outdoor-patio-builders">patio installation</Link> and{' '}
                  <Link className={linkClass} to="/service/retaining-wall-installation">retaining walls</Link>, plus pool decks, outdoor kitchens and stonework.
                </p>
                <p>
                  We do not hand your project to a subcontractor. The team that quotes your job is the team accountable for building it.
                </p>
                <p>
                  Every project starts the same way: a free visit to your property, real measurements and a written quote you can review before you decide.
                </p>
              </div>

              <dl data-reveal className="mt-10 grid gap-x-8 gap-y-5 border-t-2 border-soot pt-6 sm:grid-cols-2">
                <div className="min-w-0">
                  <dt className="text-slate-500">Office</dt>
                  <dd className="mt-1 font-semibold text-[#1b1c1d]">
                    <a href={BUSINESS.mapUrl} target="_blank" rel="noopener noreferrer" className="hover:text-[#9c4a2c]">
                      {street}, {city}, {region} {postalCode}
                    </a>
                  </dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-slate-500">Hours</dt>
                  <dd className="mt-1 font-semibold text-[#1b1c1d]">{BUSINESS.hours.display}</dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-slate-500">Phone</dt>
                  <dd className="mt-1 font-semibold text-[#1b1c1d]">
                    <a href={BUSINESS.phoneHref} className="hover:text-[#9c4a2c]">{BUSINESS.phoneDisplay}</a>
                  </dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-slate-500">Service area</dt>
                  <dd className="mt-1 font-semibold text-[#1b1c1d]">
                    <Link to="/service-areas" className="hover:text-[#9c4a2c]">{cities.length} cities in Metro Atlanta</Link>
                  </dd>
                </div>
              </dl>
            </div>

            <figure className="min-w-0">
              <div data-clip className="overflow-hidden rounded-xl bg-[#e5e1d8] ">
                <Img
                  src="/images/fieldwork-paver-cutting.jpg"
                  alt="Illustrative installer trimming a paver to fit the edge of an outdoor patio"
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            </figure>
          </div>
        </section>

        {/* How we build */}
        <section className="bg-[#f1ece2] px-5 py-20 sm:px-8 md:py-28" aria-labelledby="fieldwork-heading">
          <div className="mx-auto max-w-[1496px]">
            <div className="mb-10 grid gap-5 md:mb-14 md:grid-cols-[1fr_0.8fr] md:items-end md:gap-12">
              <div className="min-w-0">
                <h2 id="fieldwork-heading" data-split className="h-section !text-[clamp(2.6rem,5vw,4.8rem)]">
                  A paver job is won or lost under the surface.
                </h2>
              </div>
              <p data-reveal className="max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                Pavers are only as good as the base under them. On Georgia red clay that means proper excavation, a compacted base and a plan for water.
              </p>
            </div>

            <ol data-reveal-stagger className="grid gap-[5px] md:grid-cols-[5fr_4fr_3fr]">
              {fieldScenes.map((scene, i) => (
                <li key={scene.label} className="flex flex-col bg-[#d9cfbe]">
                  <Img src={scene.image} alt={scene.alt} sizes="(min-width: 768px) 42vw, 100vw" className="aspect-[4/3] w-full object-cover md:aspect-auto md:h-[380px]" />
                  <div className="p-5 md:p-7">
                    <h3 className="font-display text-[1.9rem] font-bold uppercase leading-[0.95]">{i + 1}. {scene.label}</h3>
                    <p className="mt-2 leading-relaxed text-soot/80">{scene.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-4 text-slate-500">Field photos are illustrative.</p>
          </div>
        </section>

        {/* Free estimate */}
        <section className="bg-[#f8f4ec] px-5 py-20 sm:px-8 md:py-28">
          <div className="mx-auto grid max-w-[1496px] gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
            <div className="min-w-0 lg:sticky lg:top-32 lg:self-start">
              <h2 data-split className="h-section !text-[clamp(2.6rem,5vw,4.8rem)]">
                What you get before you sign anything.
              </h2>
              <p data-reveal className="mt-6 max-w-lg text-base leading-relaxed text-slate-600 sm:text-lg">
                A good estimate should leave you with fewer questions, not more. Here is how ours works.
              </p>
              <div data-reveal className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  to="/quote"
                  className="group inline-flex items-center justify-center gap-2 rounded-md bg-brand-gold px-7 py-4 font-display text-lg font-bold uppercase tracking-wide text-brand-dark transition-colors hover:bg-brand-goldHover"
                >
                  Request an estimate <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </Link>
                <a
                  href={BUSINESS.phoneHref}
                  className="inline-flex items-center justify-center gap-2 rounded-md border-2 border-[#1b1c1d] px-7 py-4 font-display text-lg font-bold uppercase tracking-wide text-[#1b1c1d] transition-colors hover:bg-[#1b1c1d] hover:text-white"
                >
                  {BUSINESS.phoneDisplay}
                </a>
              </div>
            </div>

            <ol className="border-t-2 border-soot">
              <li className="grid grid-cols-[3rem_1fr] gap-x-4 border-b border-joint py-6 md:grid-cols-[5rem_1fr] md:py-8">
                <span aria-hidden="true" className="row-span-2 font-display text-5xl font-bold leading-[0.85] text-clay md:text-6xl">1</span>
                <h3 className="font-display text-[1.8rem] font-bold uppercase leading-[0.95]">We walk the site with you</h3>
                <p className="mt-2 leading-relaxed text-slate-600">Grade, drainage, access and nearby structures. We measure and talk through how you plan to use the space.</p>
              </li>
              <li className="grid grid-cols-[3rem_1fr] gap-x-4 border-b border-joint py-6 md:grid-cols-[5rem_1fr] md:py-8">
                <span aria-hidden="true" className="row-span-2 font-display text-5xl font-bold leading-[0.85] text-clay md:text-6xl">2</span>
                <h3 className="font-display text-[1.8rem] font-bold uppercase leading-[0.95]">Materials and layout</h3>
                <p className="mt-2 leading-relaxed text-slate-600">
                  Compare colors, patterns, edging and upkeep for{' '}
                  <Link className={linkClass} to="/service/driveway-pavers">driveways</Link>,{' '}
                  <Link className={linkClass} to="/service/outdoor-patio-builders">patios</Link> and{' '}
                  <Link className={linkClass} to="/service/retaining-wall-installation">retaining walls</Link>.
                </p>
              </li>
              <li className="grid grid-cols-[3rem_1fr] gap-x-4 border-b border-joint py-6 md:grid-cols-[5rem_1fr] md:py-8">
                <span aria-hidden="true" className="row-span-2 font-display text-5xl font-bold leading-[0.85] text-clay md:text-6xl">3</span>
                <h3 className="font-display text-[1.8rem] font-bold uppercase leading-[0.95]">A written quote</h3>
                <p className="mt-2 leading-relaxed text-slate-600">Scope, materials and price in writing. Take the time you need to review it. No obligation and no pressure.</p>
              </li>
              <li className="grid grid-cols-[3rem_1fr] gap-x-4 border-b border-joint py-6 md:grid-cols-[5rem_1fr] md:py-8">
                <span aria-hidden="true" className="row-span-2 font-display text-5xl font-bold leading-[0.85] text-clay md:text-6xl">4</span>
                <h3 className="font-display text-[1.8rem] font-bold uppercase leading-[0.95]">Our crew builds it</h3>
                <p className="mt-2 leading-relaxed text-slate-600">If you go ahead, the work is done by AGS installers, not a subcontractor you never met.</p>
              </li>
            </ol>
          </div>
        </section>

        {/* Check the company */}
        <section className="bg-paper px-5 py-20 sm:px-8 md:py-28" aria-labelledby="check-us">
          <div className="mx-auto grid max-w-[1496px] gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
            <div className="min-w-0">
              <h2 id="check-us" className="h-section !text-[clamp(2.6rem,5vw,4.8rem)]">Check us before you hire us.</h2>
              <p className="mt-6 max-w-lg text-lg leading-relaxed text-slate-600">
                Several companies in Georgia use the initials AGS. We are {BUSINESS.legalName}, the outdoor paver, patio and retaining wall contractor in {city}. We are not a kitchen countertop or cabinet store.
              </p>
            </div>
            <dl className="border-t-2 border-soot">
              {CHECKS.map(({ title, text }) => (
                <div key={title} className="grid gap-2 border-b border-joint py-6 sm:grid-cols-[0.8fr_1fr] sm:gap-8">
                  <dt className="font-display text-[1.9rem] font-bold uppercase leading-[0.95]">{title}</dt>
                  <dd className="leading-relaxed text-slate-600">{text}</dd>
                </div>
              ))}
              <div className="grid gap-2 border-b border-joint py-6 sm:grid-cols-[0.8fr_1fr] sm:gap-8">
                <dt className="font-display text-[1.9rem] font-bold uppercase leading-[0.95]">Our profiles</dt>
                <dd className="flex flex-wrap gap-x-6 gap-y-2">
                  {activePlatforms().filter((p) => p.url).map((p) => <a key={p.id} href={p.url} target="_blank" rel="noopener noreferrer" className={linkClass}>{p.name}</a>)}
                </dd>
              </div>
            </dl>
          </div>
        </section>

        {/* What we build + where */}
        <section className="bg-[#1b1c1d] px-5 py-20 text-white sm:px-8 md:py-28">
          <div className="mx-auto grid max-w-[1496px] gap-12 lg:grid-cols-2 lg:gap-16">
            <div className="min-w-0">
              <h2 data-split className="h-section !text-[clamp(2.4rem,4vw,3.8rem)]">
                Hardscape services for Metro Atlanta homes
              </h2>
              <ul data-reveal-stagger className="mt-8 grid gap-x-8 sm:grid-cols-2">
                {SERVICE_LINKS.map((s) => (
                  <li key={s.to}>
                    <Link
                      to={s.to}
                      className="flex min-h-[52px] items-center border-b border-white/20 font-semibold transition-colors hover:text-brand-gold"
                    >
                      {s.label}
                    </Link>
                  </li>
                ))}
              </ul>
              <Link to="/services" className="link-line mt-7 inline-block text-white">
                All services
              </Link>
            </div>

            <div className="min-w-0">
              <h2 data-split className="h-section !text-[clamp(2.4rem,4vw,3.8rem)]">
                {cities.length} cities around our {city} base
              </h2>
              <p data-reveal className="mt-5 max-w-lg text-base leading-relaxed text-white/70 sm:text-lg">
                If your home is in one of these cities, we can come out for a free on-site estimate.
              </p>
              <ul data-reveal-stagger className="mt-6 flex flex-wrap gap-x-6 gap-y-1">
                {cities.map((c) => (
                  <li key={c.id} className="font-display text-2xl font-bold uppercase">
                    {c.name}
                  </li>
                ))}
              </ul>
              <Link to="/service-areas" className="link-line mt-7 inline-block text-white">
                See service areas
              </Link>
            </div>
          </div>
        </section>

        <CtaBand
          title="Let's walk your property."
          text="Call or request a free estimate. We will measure, talk through options and put the quote in writing. No obligation."
          image="/images/service-hero-driveway.webp"
        />

        <Contact />
      </main>

      <Footer />
    </div>
  );
};
