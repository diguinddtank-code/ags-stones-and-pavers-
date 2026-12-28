import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { useReveal } from '../lib/useReveal';
import { cities } from '../lib/cities';
import { localPageUrl } from '../lib/localPages';
import { BUSINESS } from '../lib/business';

const LINKS = [
  { prefix: 'driveway-pavers', label: 'Driveways' },
  { prefix: 'stone-patios', label: 'Patios' },
  { prefix: 'retaining-walls', label: 'Walls' },
];

// Areas we serve that don't have their own local pages (yet).
const extraAreas = BUSINESS.areaServed
  .map((a) => a.name)
  .filter((name) => name !== 'Atlanta' && !cities.some((c) => c.name === name));

/** "Near me" proof: every city we serve, linked to its local service pages. */
export const ServiceAreasStrip: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  useReveal(ref);

  return (
    <section ref={ref} id="service-areas" className="scroll-mt-20 bg-paper py-20 text-soot md:py-28">
      <div className="mx-auto grid max-w-[1560px] gap-12 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2 data-split className="h-section !text-[clamp(2.6rem,4.8vw,4.6rem)]">Local paver contractor for Metro Atlanta.</h2>
          <p data-reveal className="mt-6 max-w-lg text-lg leading-relaxed text-slate-600">
            Our crews work out of {BUSINESS.address.city}, {BUSINESS.address.region}. If you are in one of these cities, we can be at your property for a free estimate.
          </p>
          {extraAreas.length > 0 && <p data-reveal className="mt-3 max-w-lg text-lg leading-relaxed text-slate-600">We also serve {extraAreas.join(', ')}.</p>}
          <Link to="/service-areas" className="link-line mt-7 inline-block">All service areas</Link>
        </div>
        <ul className="border-t-2 border-soot">
          {cities.map((c) => (
            <li key={c.id} className="group flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1 border-b border-joint py-3.5 transition-colors hover:bg-[#e6decf] md:px-3">
              <h3 className="font-display text-[1.9rem] font-bold uppercase leading-none md:text-[2.4rem]">
                {c.name} <span className="ml-1 font-sans text-sm font-normal normal-case text-slate-500">{c.county}</span>
              </h3>
              <div className="flex gap-5">
                {LINKS.map((l) => <Link key={l.prefix} to={localPageUrl(l.prefix, c.id)} className="py-1.5 font-semibold underline decoration-joint decoration-2 underline-offset-[5px] transition-colors hover:text-clay hover:decoration-clay">{l.label}</Link>)}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};
