import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useReveal } from '../lib/useReveal';
import { WallBuild } from './WallBuild';

/** The page's centerpiece: what is under and behind the stone, built layer by layer. */
export const BeforeAfter: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  useReveal(ref);
  return (
    <div id="how-its-built">
      <WallBuild
        heading={<h2 className="font-display text-[clamp(2.3rem,4.6vw,4.6rem)] font-bold uppercase leading-[0.9] tracking-[-0.012em]">Built for Georgia red clay, from the base up.</h2>}
      />
      <div ref={ref} className="border-t border-joint bg-paper">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 md:py-20 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
          <p data-reveal className="text-xl leading-relaxed text-soot md:text-2xl md:leading-[1.45]">
            North Georgia’s clay soils and changing weather make site preparation a key part of a paver project. The right base, grading and drainage plan depend on the surface, soil and water flow at your property.
          </p>
          <div>
            <p className="font-display text-2xl font-bold uppercase leading-none">The result starts underneath</p>
            <ul className="mt-4 divide-y divide-joint border-y border-joint text-slate-700">
              {['Review slope and existing drainage', 'Plan a suitable base for the intended use', 'Choose pavers, pattern and edge details together'].map((item) => <li key={item} className="py-3">{item}</li>)}
            </ul>
            <div className="mt-7 flex flex-wrap items-center gap-x-8 gap-y-4">
              <Link to="/service/retaining-wall-installation" className="btn btn-gold">Retaining walls <ArrowRight size={18} aria-hidden="true" /></Link>
              <Link to="/service/driveway-pavers" className="link-line">Learn about driveway pavers</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
