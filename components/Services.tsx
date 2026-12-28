import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { gsap, ScrollTrigger, useGSAP, MOTION_OK } from '../lib/motion';
import { Img } from './ui/Img';

interface Service {
  id: string;
  /** Block width on desktop. Joints never line up from one course to the next. */
  span: string;
  title: string;
  description: string;
  image: string;
  localLinks: { name: string; url: string }[];
}

const services: Service[] = [
  {
    id: 'driveway-pavers',
    span: 'lg:col-span-5 lg:order-2',
    title: 'Driveway Pavers',
    description: 'Interlocking paver driveways planned around your home, vehicle use and site conditions.',
    image: '/images/service-hero-driveway.webp',
    localLinks: [
      { name: 'Alpharetta', url: '/pavers-alpharetta-ga' },
      { name: 'Atlanta', url: '/driveway-pavers-atlanta' }
    ]
  },
  {
    id: 'outdoor-patio-builders',
    span: 'lg:col-span-4 lg:order-3',
    title: 'Outdoor Patio Builders',
    description: 'Paver and natural stone patios planned for dining, relaxing and everyday outdoor use.',
    image: '/images/project-patio-pergola.webp',
    localLinks: [
      { name: 'Johns Creek', url: '/patio-installation-johns-creek' },
      { name: 'Duluth', url: '/paver-patio-duluth-ga' }
    ]
  },
  {
    id: 'retaining-wall-installation',
    span: 'order-first lg:col-span-7',
    title: 'Retaining Wall Installation',
    description: 'Retaining wall projects planned with attention to grade, drainage, access and how the yard needs to work.',
    image: '/images/project-retaining-wall-steps.webp',
    localLinks: [
      { name: 'Atlanta', url: '/retaining-walls-atlanta' },
      { name: 'Roswell', url: '/hardscape-roswell-ga' }
    ]
  },
  {
    id: 'masonry-fireplaces',
    span: 'lg:col-span-3 lg:order-5',
    title: 'Masonry & Fireplaces',
    description: 'Stonework for outdoor kitchens, fireplaces, fire features, columns and architectural details.',
    image: '/images/project-outdoor-fireplace.webp',
    localLinks: [
      { name: 'Alpharetta', url: '/stone-patio-contractors-alpharetta-ga' },
      { name: 'Smyrna', url: '/hardscaping-smyrna' }
    ]
  },
  {
    id: 'deck-builders',
    span: 'lg:col-span-5 lg:order-6',
    title: 'Deck Builders',
    description: 'Decks designed to connect with patios, steps and the rest of your outdoor space.',
    image: '/images/project-deck-living.webp',
    localLinks: [
      { name: 'Duluth', url: '/paver-patio-duluth-ga' },
      { name: 'Johns Creek', url: '/outdoor-kitchen-johns-creek-ga' }
    ]
  },
  {
    id: 'pool-deck-pavers',
    span: 'lg:col-span-5 lg:order-4',
    title: 'Pool Deck Pavers',
    description: 'Paver and natural stone pool surrounds with coordinated coping and clear transitions.',
    image: '/images/project-pool-surround.webp',
    localLinks: [
      { name: 'Atlanta', url: '/pool-deck-pavers-atlanta' },
      { name: 'Roswell', url: '/paving-stone-contractor-roswell' }
    ]
  },
  {
    id: 'stone-veneer',
    span: 'lg:col-span-3 lg:order-7',
    title: 'Stone Veneer',
    description: 'Stone veneer for exterior facades, entry columns, fireplaces and other architectural features.',
    image: '/images/service-hero-stone-veneer.webp',
    localLinks: [
      { name: 'Alpharetta', url: '/pavers-alpharetta-ga' },
      { name: 'Johns Creek', url: '/paver-patio-johns-creek-ga' }
    ]
  },
  {
    id: 'landscape-design',
    span: 'lg:col-span-4 lg:order-8',
    title: 'Landscape Design',
    description: 'Plan hardscape layout, materials and site relationships before installation begins.',
    image: '/images/service-hero-landscape-design.webp',
    localLinks: [
      { name: 'Atlanta', url: '/hardscape-installation-atlanta' },
      { name: 'Roswell', url: '/hardscape-roswell-ga' }
    ]
  }
];

/** Every service as a block in a dry-laid wall. */
export const Services: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        gsap.set('[data-block]', { y: -46, autoAlpha: 0 });
        ScrollTrigger.batch('[data-block]', {
          start: 'top 94%',
          once: true,
          onEnter: (b) => gsap.to(b, { y: 0, autoAlpha: 1, duration: 0.4, ease: 'power2.in', stagger: 0.09, overwrite: true }),
        });
      });
    },
    { scope: ref }
  );

  return (
    <section ref={ref} id="services" className="bg-paper py-16 text-soot md:py-24">
      <div className="mx-auto max-w-[1560px] px-3 sm:px-8">
        <div className="mb-8 grid gap-5 px-2 sm:px-0 md:mb-12 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <h2 className="h-section">Paver &amp; Hardscape Services</h2>
          <p className="max-w-xl text-lg leading-relaxed text-slate-600 lg:justify-self-end">
            Driveways, patios, walls, pool decks and outdoor living, installed by our own crews across Duluth and Metro Atlanta.
          </p>
        </div>
        <div role="list" className="grid gap-[5px] sm:grid-cols-2 lg:grid-cols-12">
          {services.map((s) => (
            <article key={s.id} data-block role="listitem" itemScope itemType="https://schema.org/Service" className={`group relative flex h-[270px] sm:h-[340px] flex-col justify-end overflow-hidden bg-soot text-white lg:h-[430px] ${s.span}`}>
              <Img src={s.image} alt={s.title} sizes="(min-width: 1024px) 45vw, (min-width: 640px) 50vw, 100vw" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]" />
              <div className="relative bg-gradient-to-t from-black/85 via-black/60 to-transparent px-5 pb-5 pt-24 md:px-7 md:pb-6">
                <h3 className="font-display text-[2rem] font-bold uppercase leading-[0.92] md:text-[2.5rem]">
                  <Link to={`/service/${s.id}`} className="after:absolute after:inset-0">{s.title}</Link>
                </h3>
                <p className="mt-2 max-w-[52ch] text-[15px] leading-snug text-white/85">{s.description}</p>
                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-semibold">
                  <span className="inline-flex items-center gap-2 text-brand-gold">Explore <ArrowRight size={16} aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-1.5" /></span>
                  {s.localLinks.map((l) => <Link key={l.url} to={l.url} className="relative z-10 py-1 text-white/85 underline decoration-white/40 underline-offset-4 hover:text-brand-gold">{l.name}</Link>)}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
