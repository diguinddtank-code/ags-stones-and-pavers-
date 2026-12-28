import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Phone } from 'lucide-react';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { SEO } from '../components/SEO';
import { BUSINESS } from '../lib/business';

const SERVICES = [
  { name: 'Driveway Pavers', path: '/service/driveway-pavers' },
  { name: 'Patios', path: '/service/outdoor-patio-builders' },
  { name: 'Retaining Walls', path: '/service/retaining-wall-installation' },
  { name: 'Pool Decks', path: '/service/pool-deck-pavers' },
  { name: 'Masonry & Fireplaces', path: '/service/masonry-fireplaces' },
  { name: 'All Services', path: '/services' },
];

const MORE = [
  { name: 'Home', path: '/' },
  { name: 'Service Areas', path: '/service-areas' },
  { name: 'Homeowner Guides', path: '/blog' },
];

export const NotFoundPage: React.FC = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#f1ece2] font-sans text-brand-dark">
      <SEO title="Page Not Found | AGS Stones and Pavers" description="The page you are looking for does not exist." noindex />
      <Header forceSolid={true} />
      <main className="flex-grow px-4 pb-16 pt-28 sm:px-6 md:pb-24 md:pt-36 lg:px-8 lg:pt-44">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
            <div>
              <p className="eyebrow mb-4 text-clay">Error 404</p>
              <h1 className="font-display text-[clamp(3rem,12vw,7rem)] font-bold uppercase leading-[0.86] tracking-[-0.015em]">
                This page took a wrong turn
              </h1>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-600">
                The page you are looking for may have moved or no longer exists. Here are the quickest ways to get back on track,
                or reach us directly about your project.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  to="/quote"
                  className="group inline-flex items-center justify-center gap-2 rounded-md bg-brand-gold px-7 py-4 font-display text-lg font-bold uppercase tracking-wide text-brand-dark transition-colors hover:bg-brand-goldHover"
                >
                  Get a free estimate <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
                </Link>
                <a
                  href={BUSINESS.phoneHref}
                  className="inline-flex items-center justify-center gap-2 rounded-md border-2 border-[#1b1c1d] px-7 py-3.5 font-display text-lg font-bold uppercase tracking-wide text-[#1b1c1d] transition-colors hover:bg-[#1b1c1d] hover:text-white"
                >
                  <Phone size={18} /> {BUSINESS.phoneDisplay}
                </a>
              </div>
              <p className="mt-4 text-sm font-medium text-slate-500">{BUSINESS.hours.display}</p>

              <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-1">
                {MORE.map(({ name, path }) => (
                  <li key={path}>
                    <Link to={path} className="inline-flex min-h-[44px] items-center gap-2 font-display text-base font-bold uppercase tracking-wide text-[#1b1c1d] transition-colors hover:text-[#9c4a2c]">
                      {name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <nav aria-label="Popular services" className="self-start bg-[#d9cfbe] p-6 sm:p-8">
              <h2 className="mb-5 font-display text-3xl font-bold uppercase leading-[0.95] text-[#1b1c1d]">What are you planning?</h2>
              <ul className="border-t border-soot/20">
                {SERVICES.map(({ name, path }) => (
                  <li key={path}>
                    <Link
                      to={path}
                      className="flex min-h-[52px] items-center border-b border-soot/20 font-display text-2xl font-bold uppercase leading-none transition-colors hover:text-clay"
                    >
                      {name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};
