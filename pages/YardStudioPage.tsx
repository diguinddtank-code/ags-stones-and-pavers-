import React, { Suspense, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { SEO } from '../components/SEO';
import { BUSINESS, SITE_URL, faqSchema } from '../lib/business';
import { STUDIO, studioFaqs, studioSchema } from '../lib/studioInfo';

// three.js + the scene are only fetched in the browser, on this page.
const YardStudio = React.lazy(() => import('../components/yard/YardStudio'));

const StudioPlaceholder = () => (
  <div className="flex h-full items-center justify-center bg-[#1b1c1d]" aria-hidden="true">
    <span className="font-display text-2xl uppercase tracking-wide text-white/70">Loading the 3D yard</span>
  </div>
);

const steps = [
  { title: 'Pick an area', text: 'Driveway, walkway, patio, pool deck, fire pit lounge or retaining wall.' },
  { title: 'Try finishes', text: 'Switch between paver patterns, natural stone and wall blocks in real time.' },
  { title: 'Bring it to us', text: 'Share the look you like and we will plan it around your real property.' },
];

export const YardStudioPage: React.FC = () => {
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    window.scrollTo(0, 0);
    setMounted(true);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-brand-dark font-sans text-white">
      <SEO
        title="3D Yard Studio: Design Your Patio or Driveway | AGS Stones"
        description="Free 3D tool to try paver patterns, natural stone and retaining wall blocks. Set the size of your patio, driveway or wall in feet, then request an estimate."
        image="/images/studio/share.jpg"
        schema={[studioSchema, faqSchema(studioFaqs, `${SITE_URL}${STUDIO.path}`)]}
        canonicalPath="/design-your-yard"
        breadcrumbs={[{ name: '3D Yard Studio', path: '/design-your-yard' }]}
      />
      <Header />

      <main className="flex-grow">
        <section className="relative h-[100svh] min-h-[320px] portrait:min-h-[540px] pt-[var(--studio-top)] [--studio-top:64px] lg:[--studio-top:104px]">
          {mounted ? (
            <Suspense fallback={<StudioPlaceholder />}>
              <YardStudio onActive={setOpen} />
            </Suspense>
          ) : (
            <StudioPlaceholder />
          )}
          <div className={`pointer-events-none absolute left-4 top-[calc(var(--studio-top)+16px)] z-10 max-w-[13rem] transition-opacity duration-500 [text-shadow:0_1px_18px_rgba(0,0,0,.55)] sm:left-7 sm:max-w-md lg:top-[calc(var(--studio-top)+28px)] ${open ? 'opacity-0' : ''}`}>
            <h1 className="font-display text-[1.7rem] font-bold uppercase leading-[0.95] min-[360px]:text-4xl sm:text-5xl lg:text-6xl [@media(max-height:520px)]:text-3xl">Design your yard in 3D.</h1>
          </div>
        </section>

        <section className="bg-paper px-5 py-20 text-soot sm:px-8 md:py-28">
          <div className="mx-auto grid max-w-[1496px] gap-12 lg:grid-cols-[1fr_1fr] lg:gap-20">
            <div>
              <h2 className="h-section">From a sample yard to your property.</h2>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-600">
                Click any part of the property to zoom in, then switch between paver patterns, natural stone and wall
                finishes. A quick way to picture the look before we walk your site.
              </p>
              <div className="mt-8 flex flex-col gap-[5px] sm:flex-row">
                <Link to="/quote" className="btn btn-gold">Request a free estimate <ArrowRight size={18} aria-hidden="true" /></Link>
                <a href={BUSINESS.phoneHref} className="btn btn-line">Call {BUSINESS.phoneDisplay}</a>
              </div>
            </div>
            <ol className="self-end border-t-2 border-soot">
              {steps.map((s, i) => (
                <li key={s.title} className="grid grid-cols-[3rem_1fr] gap-x-4 border-b border-joint py-6 md:grid-cols-[5rem_1fr] md:py-8">
                  <span aria-hidden="true" className="font-display text-5xl font-bold leading-[0.85] text-clay md:text-6xl">{i + 1}</span>
                  <div>
                    <h3 className="font-display text-[1.8rem] font-bold uppercase leading-[0.95]">{s.title}</h3>
                    <p className="mt-2 leading-relaxed text-slate-600">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="mx-auto mt-20 max-w-[1496px] md:mt-28">
            <h2 className="h-section">Questions about the studio</h2>
            <dl className="mt-10 grid border-t-2 border-soot md:grid-cols-2 md:gap-x-20">
              {studioFaqs.map((f) => (
                <div key={f.q} className="border-b border-joint py-6 md:py-8">
                  <dt className="font-display text-[1.6rem] font-bold uppercase leading-none">{f.q}</dt>
                  <dd className="mt-3 max-w-[60ch] leading-relaxed text-slate-600">{f.a}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};
