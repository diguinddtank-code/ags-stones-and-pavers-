import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Phone, ArrowRight } from 'lucide-react';
import { BUSINESS } from '../lib/business';

interface HeaderProps {
  isHidden?: boolean;
  forceSolid?: boolean;
}

const navLinks = [
  { name: 'Services', href: '/services', isRoute: true },
  { name: 'Gallery', href: '/#portfolio', isRoute: false },
  { name: 'Service Areas', href: '/service-areas', isRoute: true },
  { name: 'About', href: '/about-us', isRoute: true },
  { name: '3D Studio', href: '/design-your-yard', isRoute: true },
  { name: 'Blog', href: '/blog', isRoute: true },
];

export const Header: React.FC<HeaderProps> = ({ isHidden = false, forceSolid = false }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isTucked, setIsTucked] = useState(false);
  const location = useLocation();
  const progressRef = useRef<HTMLSpanElement>(null);

  // One rAF-throttled passive listener: solid state, hide-on-scroll-down /
  // show-on-scroll-up, and the reading-progress line (written straight to the DOM).
  useEffect(() => {
    let lastY = window.scrollY;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      setIsScrolled(y > 50);
      if (Math.abs(y - lastY) > 6) {
        setIsTucked(y > lastY && y > 480);
        lastY = y;
      }
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  const solid = forceSolid || isScrolled || isMobileMenuOpen;
  const linkTone = solid ? 'text-brand-dark' : 'text-white';

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-transform duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] ${
        isHidden ? '-translate-y-full pointer-events-none' : isTucked && !isMobileMenuOpen ? '-translate-y-full' : 'translate-y-0'
      }`}
    >
      {/* Trust bar: collapses once the page scrolls */}
      <div className={`hidden overflow-hidden bg-soot text-white/80 transition-[max-height] duration-300 lg:block ${isScrolled ? 'max-h-0' : 'max-h-10'}`}>
        <div className="mx-auto flex h-9 max-w-[1560px] items-center justify-between px-8 text-[13px]">
          <span>Licensed &amp; insured paver contractor</span>
          <span>Duluth, GA · Serving Metro Atlanta</span>
          <span>{BUSINESS.hours.display}</span>
        </div>
      </div>

      <div className={`relative transition-[background-color,padding] duration-300 ${solid ? 'border-b border-joint bg-paper py-2' : 'bg-gradient-to-b from-soot/70 to-transparent py-3.5'}`}>
        <div className="mx-auto flex max-w-[1560px] items-center justify-between gap-4 px-5 sm:px-8">
          <a href="/" className="z-50 flex shrink-0 items-center" aria-label={`${BUSINESS.name} home`}>
            <img src="/brand/ags-logo.png" alt="AGS Stones and Pavers" width={120} height={48} className={`h-10 w-auto object-contain md:h-12 ${solid ? 'brightness-0' : 'brightness-0 invert'}`} />
          </a>

          <nav className="hidden items-center gap-5 lg:flex xl:gap-8" aria-label="Main">
            {navLinks.map((link) => {
              const cls = `border-b-[3px] border-transparent py-2 font-display text-[17px] font-semibold uppercase tracking-[0.03em] transition-colors hover:border-brand-gold ${location.pathname === link.href ? '!border-clay' : ''} ${linkTone}`;
              return link.isRoute ? (
                <Link key={link.name} to={link.href} className={cls} aria-current={location.pathname === link.href ? 'page' : undefined}>{link.name}</Link>
              ) : (
                <a key={link.name} href={link.href} className={cls}>{link.name}</a>
              );
            })}
          </nav>

          <div className="hidden items-center gap-6 md:ml-auto md:flex lg:ml-0">
            <a href={BUSINESS.phoneHref} className={`font-display text-2xl font-bold leading-none transition-colors ${linkTone}`}>{BUSINESS.phoneDisplay}</a>
            <Link to="/quote" className="btn btn-gold !px-6 !py-3.5 whitespace-nowrap">Get a Quote</Link>
          </div>

          {/* Mobile */}
          <div className="flex items-center gap-1 md:hidden">
            <a href={BUSINESS.phoneHref} className="flex min-h-[44px] items-center gap-2 bg-brand-gold px-4 font-display text-lg font-bold uppercase leading-none text-soot" aria-label={`Call ${BUSINESS.phoneDisplay}`}>
              <Phone size={16} aria-hidden="true" /> Call
            </a>
            <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className={`-mr-2 p-2.5 ${linkTone}`} aria-label="Toggle menu" aria-expanded={isMobileMenuOpen}>
              {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
            </button>
          </div>

          {/* Tablet: phone + menu */}
          <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className={`hidden p-2 md:block lg:hidden ${linkTone}`} aria-label="Toggle menu" aria-expanded={isMobileMenuOpen}>
            {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>

        <span aria-hidden="true" className={`pointer-events-none absolute inset-x-0 -bottom-px h-[3px] ${solid ? 'opacity-100' : 'opacity-0'}`}>
          <span ref={progressRef} className="block h-full origin-left scale-x-0 bg-clay" />
        </span>

        {/* Mobile / tablet menu */}
        <div
          className={`absolute left-0 top-full w-full origin-top overflow-hidden border-t border-joint bg-paper text-soot transition-all duration-300 lg:hidden ${
            isMobileMenuOpen ? 'max-h-[calc(100svh-4rem)] overflow-y-auto overscroll-contain opacity-100' : 'pointer-events-none invisible max-h-0 opacity-0'
          }`}
        >
          <div className="flex flex-col px-6 pb-8 pt-4">
            {[...navLinks, { name: 'Contact', href: '/quote', isRoute: true }].map((link) =>
              link.isRoute ? (
                <Link key={link.name} to={link.href} onClick={() => setIsMobileMenuOpen(false)} className="flex items-center justify-between border-b border-joint py-3 font-display text-2xl font-bold uppercase leading-none">
                  {link.name} <ArrowRight size={18} aria-hidden="true" className="text-clay" />
                </Link>
              ) : (
                <a key={link.name} href={link.href} onClick={() => setIsMobileMenuOpen(false)} className="flex items-center justify-between border-b border-joint py-3 font-display text-2xl font-bold uppercase leading-none">
                  {link.name} <ArrowRight size={18} aria-hidden="true" className="text-clay" />
                </a>
              )
            )}
            <div className="mt-6 grid grid-cols-2 gap-[4px]">
              <a href={BUSINESS.phoneHref} className="flex items-center justify-center gap-2 bg-soot py-4 font-display text-lg font-bold uppercase text-white">
                <Phone size={16} className="text-brand-gold" /> Call now
              </a>
              <Link to="/quote" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center justify-center gap-2 bg-brand-gold py-4 font-display text-lg font-bold uppercase text-soot">
                Free quote
              </Link>
            </div>
            <p className="mt-4 text-sm text-slate-600">{BUSINESS.hours.display} · Licensed &amp; insured</p>
          </div>
        </div>
      </div>
    </header>
  );
};
