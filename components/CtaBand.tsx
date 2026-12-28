import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useReveal } from '../lib/useReveal';
import { BUSINESS } from '../lib/business';
import { Img } from './ui/Img';

interface CtaBandProps {
  title?: string;
  text?: string;
  image?: string;
}

/** Full-bleed closing call to action, reused on every page type. */
export const CtaBand: React.FC<CtaBandProps> = ({
  title = 'Ready to price your project?',
  text = 'Tell us what you want to build. We will come out, measure, talk through options and put a clear quote in writing. Free and no obligation.',
  image = '/images/service-hero-pool-deck.webp',
}) => {
  const ref = useRef<HTMLElement>(null);
  useReveal(ref);

  return (
    <section ref={ref} className="on-dark bg-soot text-white">
      <div className="grid lg:grid-cols-[1.1fr_1fr]">
        <div className="px-5 py-20 sm:px-8 md:py-28 lg:pl-[max(2rem,calc((100vw-1560px)/2+2rem))] lg:pr-16">
          <h2 data-split className="h-section">{title}</h2>
          <p data-reveal className="mt-6 max-w-xl text-lg leading-relaxed text-white/80">{text}</p>
          <div className="mt-9 flex flex-col gap-[5px] sm:flex-row">
            <Link to="/quote" className="btn btn-gold">Get my free estimate <ArrowRight size={18} aria-hidden="true" /></Link>
            <a href={BUSINESS.phoneHref} className="btn btn-line">Call {BUSINESS.phoneDisplay}</a>
          </div>
          <p className="mt-6 text-white/70">{BUSINESS.hours.display}. Licensed &amp; insured.</p>
        </div>
        <div aria-hidden="true" className="relative min-h-[280px] overflow-hidden lg:min-h-0">
          <div data-parallax="0.12" className="absolute -inset-y-[8%] inset-x-0">
            <Img src={image} alt="" sizes="(min-width: 1024px) 50vw, 100vw" className="h-full w-full object-cover" />
          </div>
        </div>
      </div>
    </section>
  );
};
