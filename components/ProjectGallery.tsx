import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Img } from './ui/Img';
import { useReveal } from '../lib/useReveal';

type Category = 'driveways' | 'patios' | 'walls' | 'pools' | 'living' | 'field';
type Shape = 'feature' | 'tall' | 'wide' | 'std';

interface Shot {
  src: string;
  title: string;
  cat: Category;
  shape?: Shape;
  /** Shown in the curated "All" view. */
  pick?: boolean;
}

const CATEGORIES: { id: Category | 'all'; label: string; service?: { to: string; label: string } }[] = [
  { id: 'all', label: 'All' },
  { id: 'driveways', label: 'Driveways', service: { to: '/service/driveway-pavers', label: 'Driveway pavers' } },
  { id: 'patios', label: 'Patios', service: { to: '/service/outdoor-patio-builders', label: 'Paver patios' } },
  { id: 'walls', label: 'Retaining walls', service: { to: '/service/retaining-wall-installation', label: 'Retaining walls' } },
  { id: 'pools', label: 'Pool decks', service: { to: '/service/pool-deck-pavers', label: 'Pool decks' } },
  { id: 'living', label: 'Outdoor living', service: { to: '/service/masonry-fireplaces', label: 'Kitchens & fire features' } },
  { id: 'field', label: 'In the field', service: { to: '/about-us', label: 'How we work' } },
];

const SHOTS: Shot[] = [
  { src: '/images/service-hero-driveway.webp', title: 'Paver driveway', cat: 'driveways', shape: 'feature', pick: true },
  { src: '/images/service-hero-patio.webp', title: 'Paver patio', cat: 'patios', shape: 'tall', pick: true },
  { src: '/images/project-pool-surround.webp', title: 'Pool surround and lounge', cat: 'pools', pick: true },
  { src: '/images/fieldwork-paver-setting.jpg', title: 'Setting pavers by hand', cat: 'field', pick: true },
  { src: '/images/project-retaining-wall-steps.webp', title: 'Retaining wall with steps', cat: 'walls', shape: 'wide', pick: true },
  { src: '/images/service-hero-outdoor-kitchen.webp', title: 'Outdoor kitchen', cat: 'living', shape: 'tall', pick: true },
  { src: '/images/home-hero-poster.webp', title: 'Patio steps and stone veneer', cat: 'patios', shape: 'tall', pick: true },
  { src: '/images/project-outdoor-fireplace.webp', title: 'Stone outdoor fireplace', cat: 'living', shape: 'wide', pick: true },
  { src: '/images/fieldwork-retaining-wall-crew.jpg', title: 'Building on the slope', cat: 'field', shape: 'wide', pick: true },
  { src: '/images/service-hero-pool-deck.webp', title: 'Pool deck pavers', cat: 'pools', pick: true },

  { src: '/images/fieldwork-bright-driveway.jpg', title: 'Driveway install underway', cat: 'driveways', pick: true },
  { src: '/images/project-patio-pergola.webp', title: 'Patio with pergola', cat: 'patios', shape: 'wide' },
  { src: '/images/service-hero-retaining-wall.webp', title: 'Retaining wall', cat: 'walls', shape: 'tall' },
  { src: '/images/fieldwork-retaining-wall.jpg', title: 'Wall and finished grade', cat: 'walls' },
  { src: '/images/fieldwork-pool-deck.jpg', title: 'Setting poolside stone', cat: 'pools', shape: 'wide' },
  { src: '/images/service-hero-stone-veneer.webp', title: 'Stone veneer', cat: 'living' },
  { src: '/images/service-hero-deck.webp', title: 'Deck and patio', cat: 'living' },
  { src: '/images/project-deck-living.webp', title: 'Deck living space', cat: 'living' },
  { src: '/images/service-hero-landscape-design.webp', title: 'Landscape and hardscape', cat: 'living', shape: 'wide' },
  { src: '/images/fieldwork-excavation-truck.jpg', title: 'Excavation and access', cat: 'field', shape: 'tall' },
  { src: '/images/fieldwork-base-compaction.jpg', title: 'Compacting the base', cat: 'field' },
  { src: '/images/fieldwork-paver-cutting.jpg', title: 'Cutting pavers to fit', cat: 'field' },
  { src: '/images/fieldwork-outdoor-kitchen.jpg', title: 'Building a masonry island', cat: 'field' },
  { src: '/images/fieldwork-stone-veneer.jpg', title: 'Fitting stone veneer by hand', cat: 'field' },
  { src: '/images/fieldwork-deck-build.jpg', title: 'Installing deck boards', cat: 'field' },
];

const SHAPE_CLASS: Record<Shape, string> = {
  feature: 'col-span-2 row-span-2',
  tall: 'row-span-2',
  wide: 'col-span-2',
  std: '',
};

const catLabel = (c: Category) => CATEGORIES.find((x) => x.id === c)?.label ?? '';

export const ProjectGallery: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  useReveal(ref);

  const [filter, setFilter] = useState<Category | 'all'>('all');
  const [open, setOpen] = useState<number | null>(null);

  const shots = useMemo(
    () => (filter === 'all' ? SHOTS.filter((s) => s.pick) : SHOTS.filter((s) => s.cat === filter)),
    [filter]
  );
  const counts = useMemo(() => {
    const c: Record<string, number> = { all: SHOTS.length };
    SHOTS.forEach((s) => (c[s.cat] = (c[s.cat] || 0) + 1));
    return c;
  }, []);

  return (
    <section ref={ref} id="portfolio" className="scroll-mt-20 bg-[#f8f4ec] py-20 text-soot md:py-28">
      <div className="mx-auto max-w-[1560px] px-3 sm:px-8">
        <div className="mb-8 grid gap-5 px-2 sm:px-0 md:mb-10 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <h2 data-split className="h-section">Find the look. We&rsquo;ll build it for your yard.</h2>
          <p data-reveal className="max-w-xl text-lg leading-relaxed text-slate-600 lg:justify-self-end">
            Browse driveway, patio, wall and outdoor living styles, plus a look at how the work gets done. Bring the photos you like to your estimate.
          </p>
        </div>

        <div className="-mx-3 mb-[5px] overflow-x-auto px-3 no-scrollbar sm:mx-0 sm:px-0">
          <div role="group" aria-label="Filter gallery" className="flex w-max gap-[3px]">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                aria-pressed={filter === c.id}
                onClick={() => setFilter(c.id)}
                className={`min-h-[48px] whitespace-nowrap px-5 font-display text-lg font-bold uppercase leading-none transition-colors ${filter === c.id ? 'bg-soot text-white' : 'bg-[#e4dccd] hover:bg-brand-gold'}`}
              >
                {c.label} <span className="ml-1 font-sans text-sm font-medium opacity-70">{counts[c.id]}</span>
              </button>
            ))}
          </div>
        </div>

        <ul className="grid grid-flow-dense auto-rows-[150px] grid-cols-2 gap-[5px] sm:auto-rows-[200px] md:grid-cols-4 lg:auto-rows-[250px]">
          <AnimatePresence mode="popLayout" initial={false}>
            {shots.map((s, i) => (
              <motion.li
                key={s.src}
                initial={{ opacity: 0, y: -26 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.1 } }}
                transition={{ duration: 0.3, ease: [0.55, 0, 1, 0.45], delay: Math.min(i, 10) * 0.03 }}
                className={SHAPE_CLASS[s.shape ?? 'std']}
              >
                <button type="button" onClick={() => setOpen(i)} className="group relative block h-full w-full overflow-hidden bg-[#d9cfbe] text-left" aria-label={`Open photo: ${s.title}`}>
                  <Img
                    src={s.src}
                    alt={s.title}
                    sizes={s.shape === 'feature' || s.shape === 'wide' ? '(min-width: 768px) 50vw, 100vw' : '(min-width: 768px) 25vw, 50vw'}
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                  />
                  <span className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-3 pb-3 pt-12 font-display font-bold uppercase leading-none text-white md:px-5 md:pb-4 ${s.shape === 'feature' ? 'text-2xl md:text-4xl' : 'text-lg md:text-2xl'}`}>{s.title}</span>
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>

        <div className="mt-8 flex flex-col items-start justify-between gap-6 px-2 sm:flex-row sm:items-center sm:px-0">
          <p className="max-w-lg text-slate-600">
            Photos show styles and stages of hardscape work. Final materials and layout depend on your site and goals.
          </p>
          <Link to="/quote" className="btn btn-gold shrink-0">Price out a project like this <ArrowRight size={18} aria-hidden="true" /></Link>
        </div>
      </div>

      <AnimatePresence>
        {open !== null && <Lightbox shots={shots} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />}
      </AnimatePresence>
    </section>
  );
};

const Lightbox: React.FC<{ shots: Shot[]; index: number; onIndex: (i: number) => void; onClose: () => void }> = ({ shots, index, onIndex, onClose }) => {
  const shot = shots[index];
  const service = CATEGORIES.find((c) => c.id === shot.cat)?.service;
  const touchX = useRef<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const go = useCallback((d: number) => onIndex((index + d + shots.length) % shots.length), [index, shots.length, onIndex]);

  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    html.style.overflow = 'hidden';
    return () => {
      html.style.overflow = prevOverflow;
      prevFocus?.focus?.();
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go, onClose]);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={shot.title}
      data-lenis-prevent
      className="fixed inset-0 z-[100] flex flex-col bg-[#121313]/[0.97]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      onClick={onClose}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
        touchX.current = null;
      }}
    >
      <div className="flex items-center justify-between px-4 py-4 text-white md:px-8" onClick={(e) => e.stopPropagation()}>
        <span className="text-base text-white/70">
          {index + 1} of {shots.length}
        </span>
        <button ref={closeRef} onClick={onClose} aria-label="Close gallery" className="flex h-11 w-11 items-center justify-center bg-white/10 transition-colors hover:bg-white/20">
          <X size={20} />
        </button>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 md:px-24">
        <img key={shot.src} src={shot.src.startsWith('/images/') ? shot.src.replace(/^\/images\/([^/]+)\.(?:jpe?g|webp)$/i, '/images/opt/$1-1680.webp') : shot.src.replace(/l\.webp$/, 'h.webp')} alt={shot.title} className="lb-in max-h-full max-w-full object-contain" onClick={(e) => e.stopPropagation()} />
        <button onClick={(e) => { e.stopPropagation(); go(-1); }} aria-label="Previous photo" className="absolute left-3 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center bg-white/10 text-white transition-colors hover:bg-brand-gold hover:text-brand-dark md:left-8 md:flex">
          <ChevronLeft size={22} />
        </button>
        <button onClick={(e) => { e.stopPropagation(); go(1); }} aria-label="Next photo" className="absolute right-3 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center bg-white/10 text-white transition-colors hover:bg-brand-gold hover:text-brand-dark md:right-8 md:flex">
          <ChevronRight size={22} />
        </button>
      </div>

      <div className="flex flex-col items-center gap-3 px-4 pb-8 pt-5 text-center text-white sm:flex-row sm:justify-between sm:px-8 sm:text-left" onClick={(e) => e.stopPropagation()}>
        <div>
          <p className="text-brand-gold">{catLabel(shot.cat)}</p>
          <p className="mt-1 font-serif text-3xl uppercase leading-none">{shot.title}</p>
        </div>
        <div className="flex gap-2">
          {service && (
            <Link to={service.to} onClick={onClose} className="inline-flex items-center gap-1.5 border border-white/40 px-5 py-3 text-sm font-semibold transition-colors hover:border-brand-gold hover:text-brand-gold">
              {service.label} <ArrowUpRight size={15} />
            </Link>
          )}
          <Link to="/quote" onClick={onClose} className="inline-flex items-center gap-1.5 bg-brand-gold px-5 py-3 text-sm font-bold text-brand-dark transition-colors hover:bg-white">
            Free estimate <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </motion.div>
  );
};
