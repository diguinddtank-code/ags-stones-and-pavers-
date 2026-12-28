import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useReveal } from '../lib/useReveal';

// Pictures saved from the studio itself, same camera, one per starting style.
const STYLES = [
  { id: 'resort', name: 'Resort', code: '0_1.0.0.0.0.8.8_1.0.0.0.0.4_1.0.0.0.0.22.12.2_1.0.0.0.0.10.5.3_1.0.0.0.0.10_1.0.0.0.0.5.27' },
  { id: 'modern', name: 'Modern', code: '0_1.1.1.1.3.8.8_1.1.3.3.2.4_1.1.1.1.1.22.12.2_1.2.1.2.0.10.5.3_1.2.2.3.0.10_1.2.3.2.0.5.27' },
  { id: 'southern', name: 'Classic Southern', code: '1_1.2.0.2.0.8.8_1.1.2.2.1.4_1.2.2.5.1.22.12.2_1.1.0.1.0.10.5.3_1.1.1.2.0.10_1.1.1.1.0.6.27' },
  { id: 'natural', name: 'Natural Stone', code: '2_1.0.3.4.1.8.8_1.2.0.1.0.4_1.0.3.2.3.22.12.2_1.0.2.5.0.10.5.3_1.0.0.0.3.10_1.0.2.3.0.5.27' },
];
const points = [
  'Three design styles for every area: curves, steps, seat walls, pergolas',
  'Set the real width, depth and wall height, in feet',
  'See it at dusk with landscape lighting switched on',
];

/** Homepage invitation into the 3D Yard Studio: one patio, rebuilt in four styles. */
export const YardStudioTeaser: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  const [on, setOn] = useState(0);
  const [seen, setSeen] = useState([0]);
  useReveal(ref);
  const pick = (i: number) => { setSeen((s) => [...s.filter((q) => q !== i), i]); setOn(i); };

  return (
    <section ref={ref} className="on-dark bg-soot text-white">
      <div className="course" aria-hidden="true" />
      <div className="mx-auto grid max-w-[1560px] gap-x-16 gap-y-8 px-5 pb-10 pt-16 sm:px-8 md:pt-24 lg:grid-cols-[1.35fr_1fr] lg:items-end">
        <h2 data-split className="h-section">Design your yard before we break ground.</h2>
        <div>
          <p data-reveal className="max-w-lg text-lg leading-relaxed text-white/75">
            Step into a full 3D property, open the driveway, patio, pool deck or fire area, and switch styles and stone in real time.
          </p>
          <Link to="/design-your-yard" className="btn btn-gold mt-7">Open the 3D Yard Studio <ArrowRight size={18} aria-hidden="true" /></Link>
        </div>
      </div>
      <figure className="mx-auto max-w-[1560px] sm:px-8">
        <Link to={`/design-your-yard?design=${STYLES[on].code}`} aria-label={`Open the ${STYLES[on].name} design in the 3D Yard Studio`} className="relative block aspect-[4/3] overflow-hidden bg-[#2b2c2d] sm:aspect-[1680/900]">
          {seen.map((i, k) => (
            <img
              key={`${i}-${k === seen.length - 1}`}
              src={`/images/studio/${STYLES[i].id}-1200.webp`}
              srcSet={`/images/studio/${STYLES[i].id}-720.webp 720w, /images/studio/${STYLES[i].id}-1200.webp 1200w, /images/studio/${STYLES[i].id}-1680.webp 1680w`}
              sizes="(min-width: 1560px) 1500px, 100vw"
              alt={`3D concept of a backyard patio in the ${STYLES[i].name} style`}
              width={1680}
              height={1000}
              loading="lazy"
              decoding="async"
              className={`absolute inset-0 h-full w-full object-cover ${k === seen.length - 1 && k > 0 ? 'course-wipe' : ''}`}
            />
          ))}
        </Link>
        <div className="flex flex-wrap items-stretch justify-between gap-x-8 gap-y-3 px-5 sm:px-0">
          <div role="group" aria-label="Show this patio in another style" className="-mx-5 flex w-[calc(100%+2.5rem)] gap-[3px] pt-[3px] sm:mx-0 sm:w-auto">
            {STYLES.map((s, i) => (
              <button key={s.id} type="button" onClick={() => i !== on && pick(i)} aria-pressed={i === on} className={`min-h-[56px] flex-1 px-3 font-display text-base font-bold uppercase leading-[1.05] tracking-wide transition-colors sm:px-7 sm:text-lg ${i === on ? 'bg-brand-gold text-soot' : 'bg-white/10 hover:bg-white/20'}`}>{s.name}</button>
            ))}
          </div>
          <figcaption className="self-center text-sm text-white/60">3D concepts made in the studio, not photos of finished jobs.</figcaption>
        </div>
      </figure>
      <ul className="mx-auto grid max-w-[1560px] gap-x-12 gap-y-3 px-5 pb-20 pt-12 text-white/80 sm:px-8 md:grid-cols-3 md:pb-28">
        {points.map((p) => <li key={p} className="border-t border-white/20 pt-4 leading-relaxed">{p}</li>)}
      </ul>
    </section>
  );
};
