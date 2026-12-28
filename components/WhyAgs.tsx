import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useReveal } from '../lib/useReveal';
import { BUSINESS } from '../lib/business';
import { cities } from '../lib/cities';

const REASONS = [
  {
    title: 'Free on-site estimate',
    text: 'We walk the property with you, take measurements and put the scope in writing. No obligation, no pressure.',
  },
  {
    title: 'Our own crews',
    text: 'In-house installers, not subcontractors. The team that quotes your project is the team accountable for building it.',
  },
  {
    title: 'Built from the base up',
    text: 'Excavation, compacted base and drainage planned for Georgia red clay, so pavers stay flat and walls stay put.',
  },
  {
    title: 'Licensed & insured',
    text: 'A Duluth-based Georgia contractor, fully covered for the work on your property.',
  },
];

const STATS = [
  { value: String(cities.length), label: 'Metro Atlanta cities served' },
  { value: '8', label: 'hardscape services under one roof' },
  { value: '16', label: 'paver & stone finishes to preview in 3D' },
  { value: '$0', label: 'for the on-site estimate' },
];

/** Homepage trust section: why hire AGS, in plain contractor terms. */
export const WhyAgs: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  useReveal(ref);

  return (
    <section ref={ref} id="why-ags" className="bg-[#f8f4ec] py-20 text-soot md:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <p data-reveal className="eyebrow mb-4 text-clay">Why homeowners hire AGS</p>
        <h2 data-split className="h-section max-w-[15ch]">A paver contractor you can actually reach.</h2>
        <div className="mt-12 grid gap-12 md:mt-16 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div>
            <p data-reveal className="max-w-md text-lg leading-relaxed text-slate-600">
              Hardscaping is a big investment. You should know who is showing up, what is being built and why. That is how we run every driveway, patio and wall.
            </p>
            <a data-reveal href={BUSINESS.phoneHref} className="mt-8 flex items-center gap-3 font-display text-[clamp(2.6rem,4.4vw,3.6rem)] font-bold leading-none tracking-tight transition-colors hover:text-clay">
              {BUSINESS.phoneDisplay}
            </a>
            <p className="mt-2 text-slate-600">{BUSINESS.hours.display}</p>
            <Link to="/quote" className="btn btn-gold mt-8">Get my free estimate <ArrowRight size={18} aria-hidden="true" /></Link>
          </div>
          <div>
            <dl data-reveal-stagger className="border-t-2 border-soot">
              {REASONS.map(({ title, text }) => (
                <div key={title} className="grid gap-2 border-b border-joint py-6 sm:grid-cols-[0.8fr_1fr] sm:gap-8 md:py-8">
                  <dt className="font-display text-[1.9rem] font-bold uppercase leading-[0.95]">{title}</dt>
                  <dd className="leading-relaxed text-slate-600">{text}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 leading-relaxed text-slate-600">
              {STATS.map((s, i) => <span key={s.label}><strong className="font-semibold text-soot">{s.value}</strong> {s.label}{i < STATS.length - 1 ? '. ' : '.'}</span>)}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
