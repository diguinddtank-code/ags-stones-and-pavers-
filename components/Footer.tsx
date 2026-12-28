import React from 'react';
import { Link } from 'react-router-dom';
import { BUSINESS } from '../lib/business';

const COMPANY = [
  ['/services', 'Our Services'], ['/about-us', 'About Us'], ['/service-areas', 'Service Areas'], ['/blog', 'Blog & Guides'], ['/design-your-yard', '3D Yard Studio'],
  ['/service/driveway-pavers', 'Paver Driveway Installation'], ['/service/retaining-wall-installation', 'Retaining Wall Installation'], ['/service/outdoor-patio-builders', 'Outdoor Patio Installation'],
];
const EXPLORE = [
  ['/service/driveway-pavers', 'Driveways'], ['/service/outdoor-patio-builders', 'Patios'], ['/service/retaining-wall-installation', 'Retaining walls'], ['/service/pool-deck-pavers', 'Pool decks'],
  ['/service/masonry-fireplaces', 'Stonework & outdoor kitchens'], ['/service-areas', 'All service areas'],
];
const linkCls = 'inline-block py-1 transition-colors hover:text-brand-gold';

/** The page ends where a wall does: at the bottom course, on red clay. */
export const Footer: React.FC = () => (
  <footer className="on-dark bg-soot text-white" role="contentinfo">
    <div className="course" aria-hidden="true" />
    <div className="mx-auto max-w-[1560px] px-5 pb-14 pt-14 sm:px-8 md:pt-20">
      <div className="grid gap-8 border-b border-white/20 pb-12 lg:grid-cols-[1fr_auto] lg:items-end">
        <div>
          <p className="font-display text-3xl font-bold uppercase leading-none text-white/70">Free on-site estimates</p>
          <a href={BUSINESS.phoneHref} className="mt-2 inline-block font-display text-[clamp(3.6rem,11vw,10rem)] font-bold leading-[0.85] tracking-[-0.02em] transition-colors hover:text-brand-gold">{BUSINESS.phoneDisplay}</a>
          <p className="mt-3 text-white/70">Licensed &amp; insured paver contractor · {BUSINESS.hours.display}</p>
        </div>
        <Link to="/quote" className="btn btn-gold justify-self-start">Get a quote</Link>
      </div>

      <div className="grid gap-12 pt-12 text-white/75 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1.1fr]">
        <div>
          <img src="/brand/ags-logo.png" alt="AGS Stones and Pavers" width={140} height={56} loading="lazy" className="mb-6 h-14 w-auto brightness-0 invert" />
          <p className="max-w-sm leading-relaxed">Paver driveways, patios, retaining walls and outdoor living, built by our own crews for homeowners across Metro Atlanta.</p>
          <p className="mt-4">Licensed &amp; insured in Georgia</p>
          <div className="mt-5 flex gap-6">
            <a href="https://www.instagram.com/agsstonesandpavers" target="_blank" rel="noreferrer" className="link-line text-white" aria-label="Follow AGS Stones on Instagram">Instagram</a>
            <a href="https://www.facebook.com/profile.php?id=61594750743609" target="_blank" rel="noreferrer" className="link-line text-white" aria-label="Follow AGS Stones on Facebook">Facebook</a>
          </div>
        </div>
        <div>
          <h3 className="mb-4 font-display text-2xl font-bold uppercase leading-none text-white">Company &amp; Services</h3>
          <ul>{COMPANY.map(([to, label]) => <li key={to}><Link to={to} className={linkCls}>{label}</Link></li>)}</ul>
        </div>
        <div>
          <h3 className="mb-4 font-display text-2xl font-bold uppercase leading-none text-white">Explore Services</h3>
          <ul>{EXPLORE.map(([to, label]) => <li key={to}><Link to={to} className={linkCls}>{label}</Link></li>)}</ul>
          <h4 className="mt-6 font-semibold text-white">Service Areas</h4>
          <p className="mt-1 text-sm leading-relaxed">{BUSINESS.areaServed.map((area) => area.name).join(' · ')}</p>
        </div>
        <div>
          <h3 className="mb-4 font-display text-2xl font-bold uppercase leading-none text-white">Contact Us</h3>
          <address className="space-y-4 not-italic">
            <p>{BUSINESS.address.street}<br />{BUSINESS.address.city}, {BUSINESS.address.region} {BUSINESS.address.postalCode}</p>
            <p><a href={BUSINESS.phoneHref} className="text-lg font-semibold text-white hover:text-brand-gold">{BUSINESS.phoneDisplay}</a><span className="block text-sm">Available Mon-Fri</span></p>
            <p><a href={`mailto:${BUSINESS.email}`} className="link-line break-all text-white">{BUSINESS.email}</a></p>
          </address>
        </div>
      </div>
    </div>
    <div className="bg-clay text-white">
      <div className="mx-auto flex max-w-[1560px] flex-col justify-between gap-3 px-5 pb-6 pt-5 text-sm sm:px-8 md:flex-row">
        <p>&copy; {new Date().getFullYear()} AGS Stones and Pavers LLC. All rights reserved.</p>
        <div className="flex flex-wrap gap-x-6">
          <Link to="/privacy-policy" className="py-1 hover:underline">Privacy Policy</Link>
          <Link to="/terms-of-service" className="py-1 hover:underline">Terms of Service</Link>
          <a href="/sitemap.xml" className="py-1 hover:underline">Sitemap</a>
        </div>
      </div>
    </div>
  </footer>
);
