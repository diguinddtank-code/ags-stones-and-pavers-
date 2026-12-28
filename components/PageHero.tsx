import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { BUSINESS } from '../lib/business';
import { Img } from './ui/Img';

const at = (d: number) => ({ '--d': `${d}s` }) as React.CSSProperties;

/** Opening of every inner page: photo above, headline sitting on a course of block. */
export const PageHero: React.FC<{ image: string; title: React.ReactNode; text: React.ReactNode; note?: string; points?: string[] }> = ({ image, title, text, note, points }) => (
  <section className="on-dark relative flex flex-col justify-end overflow-hidden bg-soot text-white">
    <Img src={image} alt="" sizes="100vw" loading="eager" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover" />
    <div className="absolute inset-0 bg-gradient-to-b from-soot/60 via-soot/30 to-soot/95" />
    <div className="relative mx-auto w-full max-w-[1560px] px-5 pb-10 pt-28 sm:px-8 md:pt-36 lg:pb-14 lg:pt-48 short:!pb-8 short:!pt-36">
      <h1 style={at(0.1)} className="hero-in max-w-[17ch] font-display text-[clamp(2.75rem,12vw,4.6rem)] font-bold uppercase leading-[0.87] tracking-[-0.015em] lg:text-[clamp(3.6rem,6.6vw,7.4rem)]">{title}</h1>
      <div className="mt-6 grid gap-8 lg:mt-9 lg:grid-cols-[1fr_auto] lg:items-end lg:gap-16">
        <div style={at(0.25)} className="hero-in max-w-2xl">
          <p className="text-[17px] leading-relaxed text-white/90 lg:text-xl">{text}</p>
          {points && <p className="mt-3 text-white/75">{points.join('. ')}.</p>}
        </div>
        <div style={at(0.35)} className="hero-in">
          <div className="flex flex-col gap-[5px] sm:flex-row">
            <Link to="/quote" className="btn btn-gold">Get my free estimate <ArrowRight size={18} aria-hidden="true" /></Link>
            <a href={BUSINESS.phoneHref} className="btn btn-line">Call {BUSINESS.phoneDisplay}</a>
          </div>
          <p className="mt-3 text-[15px] text-white/75">{note ? `${note}. ` : ''}{BUSINESS.hours.display}</p>
        </div>
      </div>
    </div>
    <div className="course relative" aria-hidden="true" />
  </section>
);
