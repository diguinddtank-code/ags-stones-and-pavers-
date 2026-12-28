import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, CheckCircle2, Clock, Loader2, Lock, Phone } from 'lucide-react';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { SEO } from '../components/SEO';
import { Img } from '../components/ui/Img';
import { BUSINESS } from '../lib/business';
import { trackLead } from '../lib/tracking';
import { cities } from '../lib/cities';
import { useReveal } from '../lib/useReveal';
import { clearHandoff, readHandoff, type Handoff } from '../lib/yardDesign';

// `id` is what gets sent to Web3Forms ("Selected Service: <id>") — keep these values as they are.
const servicesOptions = [
  { id: 'driveway', label: 'Driveway Pavers' },
  { id: 'patio', label: 'Outdoor Patio' },
  { id: 'retaining', label: 'Retaining Wall' },
  { id: 'pool', label: 'Pool Deck' },
  { id: 'fire', label: 'Fire Features' },
  { id: 'other', label: 'Other/Custom' },
];

const inputClass =
  'w-full border border-joint bg-[#fbf9f4] p-3.5 text-base text-soot placeholder-slate-500 outline-none transition-colors focus:border-soot focus:bg-white focus:ring-1 focus:ring-soot';
const labelClass = 'mb-1 block text-[15px] font-semibold text-soot';

const PROMISES = ['We come out and measure', 'Written estimate', 'No obligation'];

const NEXT_STEPS = [
  {
    title: 'We call you back',
    text: 'A quick conversation about what you want to build and a time that works for the site visit.',
  },
  {
    title: 'We visit and measure',
    text: 'We walk the property with you, take measurements and look at grade, access and drainage.',
  },
  {
    title: 'You get a written estimate',
    text: 'A clear scope and price in writing. Free, and no obligation to move forward.',
  },
];

const TRUST = [
  { title: 'Licensed & insured', text: 'Georgia hardscape contractor' },
  { title: 'In-house crews', text: 'No subcontractors on your project' },
  { title: `Based in ${BUSINESS.address.city}, GA`, text: `${BUSINESS.address.street}` },
  { title: 'Office hours', text: BUSINESS.hours.display },
];

/** Stores the picture of a 3D design (api/design-image.ts) and returns its address, or null: a request never waits long or fails because of it. */
const storePicture = async (h: Handoff): Promise<string | null> => {
  try {
    const { designSheet } = await import('../lib/designSheet');
    const sheet = await designSheet(h);
    if (!sheet) return null;
    const res = await fetch('/api/design-image', { method: 'POST', headers: { 'Content-Type': 'image/jpeg' }, body: sheet, signal: AbortSignal.timeout(12000) });
    const { url } = res.ok ? await res.json() : { url: null };
    return typeof url === 'string' && url.startsWith('https://') ? url : null;
  } catch {
    return null;
  }
};

export const QuotePage: React.FC = () => {
  const [selectedService, setSelectedService] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const asideRef = useRef<HTMLElement>(null);
  // Design carried over from the 3D Yard Studio in this browser tab, if there is one.
  const [handoff, setHandoff] = useState<Handoff | null>(null);
  const pictureUrl = useRef<string | null>(null);
  const detailsRef = useRef<HTMLTextAreaElement>(null);
  useReveal(asideRef);

  useEffect(() => {
    window.scrollTo(0, 0);
    const h = readHandoff();
    if (!h) return;
    setHandoff(h);
    setSelectedService(h.quoteId);
    if (detailsRef.current && !detailsRef.current.value)
      detailsRef.current.value = `${h.summary}\nOpen it in 3D: https://www.agsstonesandpavers.com/design-your-yard?design=${h.code}\n\nAnything else: `;
  }, []);
  const dropHandoff = () => {
    clearHandoff();
    pictureUrl.current = null;
    setHandoff(null);
    if (detailsRef.current) detailsRef.current.value = '';
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);

    // Extract form data
    const formData = new FormData(e.currentTarget);
    const data = {
        access_key: "faed6a10-57e8-4faa-b1ec-74c37345ea30",
        name: formData.get('fullName'),
        phone: formData.get('phone'),
        email: formData.get('email'),
        subject: `New Quote Request: ${formData.get('fullName')}`,
        message: `Zip Code: ${formData.get('zip')}\nSelected Service: ${selectedService || 'Unspecified'}\n\nProject Details:\n${formData.get('details')}`
    };

    try {
      if (handoff?.image) {
        pictureUrl.current ??= await storePicture(handoff);
        if (pictureUrl.current) data.message = `Picture of the 3D design: ${pictureUrl.current}\n\n${data.message}`;
      }
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        },
        body: JSON.stringify(data)
      });

      const resData = await response.json().catch(() => ({}));

      if (response.ok && (resData.success === "true" || resData.success === true)) {
        setIsSuccess(true);
        trackLead('quote-page', selectedService || undefined);
      } else {
        console.error("Form delivery issue:", resData);
        setErrorMessage(resData.message || `There was a problem submitting the form. Please try again or call us at ${BUSINESS.phoneDisplay}.`);
      }
    } catch (err) {
      console.error(err);
      setErrorMessage("Network error. Please check your connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#f1ece2] font-sans text-brand-dark">
      <SEO
        title="Free Paver & Hardscape Estimate | AGS Stones and Pavers"
        description="Request a free on-site estimate for driveway pavers, patios, retaining walls or pool decks in Metro Atlanta. We measure and put your quote in writing."
        breadcrumbs={[{ name: "Free Estimate", path: "/quote" }]}
        schema={[{ "@type": "ContactPage", "@id": "https://www.agsstonesandpavers.com/quote#contact", url: "https://www.agsstonesandpavers.com/quote", name: "Request a Free Estimate", about: { "@id": "https://www.agsstonesandpavers.com/#business" } }]}
      />
      <Header forceSolid={true} />

      <main className="flex-grow">
        {/* Intro band: headline, promise and a big tap-to-call */}
        <section className="relative overflow-hidden bg-brand-dark pb-20 pt-24 text-white md:pb-28 md:pt-32 lg:pt-40 short:!pt-32">
          <div className="absolute inset-0" aria-hidden="true">
            <Img
              src="/images/service-hero-patio.webp"
              alt=""
              sizes="100vw"
              loading="eager"
              fetchPriority="high"
              className="hero-photo h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-brand-dark/85 via-brand-dark/80 to-brand-dark/95 md:bg-gradient-to-r md:from-brand-dark/95 md:via-brand-dark/85 md:to-brand-dark/50" />
          </div>

          <div className="relative mx-auto max-w-[1560px] px-5 sm:px-8">
            <div className="grid items-end gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-12">
              <div>
                <h1 style={{ '--d': '0.12s' } as React.CSSProperties} className="hero-in font-display text-[clamp(2.7rem,12vw,4.6rem)] font-bold uppercase leading-[0.87] tracking-[-0.015em] lg:text-[clamp(3.6rem,6vw,6.6rem)]">
                  Get a free paver &amp; hardscape estimate
                </h1>
                <p style={{ '--d': '0.22s' } as React.CSSProperties} className="hero-in mt-4 max-w-2xl text-base font-medium leading-relaxed text-white/85 md:mt-5 md:text-xl">
                  Tell us what you want to build. We come out, measure and give you a written quote. No cost, no obligation.
                </p>
                <ul style={{ '--d': '0.3s' } as React.CSSProperties} className="hero-in mt-5 hidden flex-wrap gap-x-6 gap-y-2 sm:flex">
                  {PROMISES.map((p) => (
                    <li key={p} className="flex items-center gap-2 text-[15px] font-semibold text-white">
                      <span aria-hidden="true" className="h-[7px] w-[14px] shrink-0 bg-brand-gold" />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>

              <div style={{ '--d': '0.3s' } as React.CSSProperties} className="hero-in">
                <a href={BUSINESS.phoneHref} className="block bg-brand-gold p-4 text-soot transition-colors hover:bg-[#f0b551] md:p-5">
                  <span className="block text-[15px] font-semibold">Rather talk? Tap to call</span>
                  <span className="block font-display text-[2.4rem] font-bold leading-none">{BUSINESS.phoneDisplay}</span>
                </a>
                <p className="mt-2 text-[15px] text-white/75">{BUSINESS.hours.display}</p>
              </div>
            </div>
          </div>
        </section>

        {/* Form + what happens next */}
        <section className="relative pb-16 md:pb-24">
          <div className="mx-auto max-w-[1560px] px-5 sm:px-8">
            <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-12">
              <div
                id="estimate-form"
                data-lead-form
                style={{ '--d': '0.35s' } as React.CSSProperties}
                className="hero-in hero-in--card relative z-10 -mt-12 rounded-xl border-t-[10px] border-soot bg-white p-5 sm:p-8 md:-mt-16 lg:p-10"
              >
                {isSuccess ? (
                  <div className="py-10 text-center animate-fade-up md:py-16" role="status">
                    <CheckCircle2 className="mx-auto mb-5 h-11 w-11 text-clay" aria-hidden="true" />
                    <h2 className="mb-3 font-display text-4xl font-bold uppercase leading-[0.95] text-brand-dark">Request received</h2>
                    <p className="mx-auto mb-8 max-w-md text-lg leading-relaxed text-slate-600">
                      Thank you. We will get in touch to talk through your project and schedule your free on-site estimate.
                    </p>
                    <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
                      <a
                        href={BUSINESS.phoneHref}
                        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-brand-gold px-7 py-4 font-display text-lg font-bold uppercase tracking-wide text-brand-dark transition-colors hover:bg-brand-goldHover"
                      >
                        <Phone size={18} /> Call {BUSINESS.phoneDisplay}
                      </a>
                      <button
                        type="button"
                        onClick={() => setIsSuccess(false)}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-md border-2 border-[#1b1c1d] px-7 py-3.5 font-display text-lg font-bold uppercase tracking-wide text-[#1b1c1d] transition-colors hover:bg-[#1b1c1d] hover:text-white"
                      >
                        Submit another request
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit}>
                    <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-sm font-semibold text-slate-500">
                        <Clock size={13} /> Takes about a minute
                      </span>
                    </div>
                    <h2 className="mb-6 font-display text-3xl font-bold uppercase leading-[0.95] text-[#1b1c1d] md:text-4xl">
                      Tell us about your project
                    </h2>

                    {handoff && (
                      <div className="mb-7 border-l-4 border-brand-gold bg-[#f1ece2] sm:flex">
                        {handoff.image && <img src={handoff.image} alt="Your design in the 3D Yard Studio" className="aspect-[8/5] w-full object-cover sm:w-56" />}
                        <div className="p-4 sm:p-5">
                          <p className="font-display text-xl font-bold uppercase leading-none">Your 3D design is attached</p>
                          <p className="mt-2 text-[14px] leading-relaxed text-slate-700">Shapes, stone and sizes are written into the project details below. Change anything you like. We confirm real measurements on site.</p>
                          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-[14px] font-bold">
                            <Link to={`/design-your-yard?design=${handoff.code}`} className="underline underline-offset-4 hover:text-[#9c4a2c]">Edit the design</Link>
                            <button type="button" onClick={dropHandoff} className="text-slate-600 underline underline-offset-4 hover:text-brand-dark">Remove it</button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 1. Project type */}
                    <fieldset className="mb-7">
                      <legend className="mb-3 flex items-center gap-2.5 font-display text-2xl font-bold uppercase leading-none text-[#1b1c1d]">
                        <span aria-hidden="true" className="text-clay">1.</span>
                        What are you planning?
                      </legend>
                      <div className="grid grid-cols-2 gap-[4px] sm:grid-cols-3">
                        {servicesOptions.map(({ id, label }) => {
                          const active = selectedService === id;
                          return (
                            <button
                              key={id}
                              type="button"
                              aria-pressed={active}
                              onClick={() => setSelectedService(active ? null : id)}
                              className={`flex min-h-[60px] items-center justify-between gap-2 px-4 text-left font-display text-xl font-bold uppercase leading-none transition-colors ${
                                active
                                  ? 'bg-brand-gold text-soot'
                                  : 'bg-[#e4dccd] hover:bg-[#d3c7b2]'
                              }`}
                            >
                              <span className="min-w-0">{label}</span>
                              {active && <Check size={18} strokeWidth={3} aria-hidden="true" className="shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                    </fieldset>

                    {/* 2. Contact details */}
                    <fieldset className="mb-7">
                      <legend className="mb-3 flex items-center gap-2.5 font-display text-2xl font-bold uppercase leading-none text-[#1b1c1d]">
                        <span aria-hidden="true" className="text-clay">2.</span>
                        How do we reach you?
                      </legend>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label htmlFor="q-name" className={labelClass}>Full name</label>
                          <input id="q-name" type="text" name="fullName" required autoComplete="name" placeholder="Jane Smith" className={inputClass} />
                        </div>
                        <div>
                          <label htmlFor="q-phone" className={labelClass}>Phone</label>
                          <input id="q-phone" type="tel" name="phone" required autoComplete="tel" inputMode="tel" placeholder="(555) 555-5555" className={inputClass} />
                        </div>
                        <div>
                          <label htmlFor="q-email" className={labelClass}>Email</label>
                          <input id="q-email" type="email" name="email" required autoComplete="email" placeholder="you@example.com" className={inputClass} />
                        </div>
                        <div>
                          <label htmlFor="q-zip" className={labelClass}>Project zip code</label>
                          <input id="q-zip" type="text" name="zip" required autoComplete="postal-code" inputMode="numeric" placeholder="30097" className={inputClass} />
                        </div>
                      </div>
                    </fieldset>

                    {/* 3. Details */}
                    <fieldset className="mb-6">
                      <legend className="mb-3 flex items-center gap-2.5 font-display text-2xl font-bold uppercase leading-none text-[#1b1c1d]">
                        <span aria-hidden="true" className="text-clay">3.</span>
                        Project details
                      </legend>
                      <label htmlFor="q-details" className="sr-only">Project details</label>
                      <textarea
                        id="q-details"
                        ref={detailsRef}
                        rows={handoff ? 9 : 4}
                        name="details"
                        required
                        placeholder="Rough size, materials you like, anything we should know (slope, drainage, timing)..."
                        className={`${inputClass} resize-y`}
                      ></textarea>
                    </fieldset>

                    {errorMessage && (
                      <div className="mb-5 flex flex-col gap-1 rounded-lg border border-red-200 bg-red-50 p-4 text-[14px] text-red-800" role="alert">
                        <span className="block font-bold text-red-900">Error Submitting</span>
                        <p className="leading-relaxed opacity-95">{errorMessage}</p>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="group flex w-full items-center justify-center gap-2 rounded-md bg-brand-gold px-7 py-4 font-display text-xl font-bold uppercase tracking-wide text-brand-dark shadow-brand-gold/20 transition-all hover:bg-brand-goldHover disabled:opacity-70"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 size={20} className="animate-spin" /> Sending...
                        </>
                      ) : (
                        <>
                          Get my free estimate <ArrowRight size={20} className="transition-transform group-hover:translate-x-1" />
                        </>
                      )}
                    </button>

                    <p className="mt-4 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center text-sm text-slate-500">
                      <Lock size={12} className="text-slate-400" /> No obligation. We never sell your information.
                      <Link to="/privacy-policy" className="font-semibold text-slate-600 underline underline-offset-2 hover:text-[#9c4a2c]">
                        Privacy policy
                      </Link>
                    </p>
                  </form>
                )}
              </div>

              {/* What happens next, trust and coverage */}
              <aside ref={asideRef} className="space-y-6 lg:sticky lg:top-28 lg:-mt-16" aria-label="About your estimate">
                <div data-reveal className="bg-[#d9cfbe] p-6 md:p-7">
                  <h2 className="mb-5 font-display text-2xl font-bold uppercase leading-[0.95] text-[#1b1c1d] md:text-3xl">
                    Three simple steps
                  </h2>
                  <ol className="space-y-5">
                    {NEXT_STEPS.map(({ title, text }, i) => (
                      <li key={title} className="relative flex gap-4">
                        <div>
                          <h3 className="font-display text-2xl font-bold uppercase leading-none text-[#1b1c1d]">
                            <span className="text-[#9c4a2c]">{i + 1}.</span> {title}
                          </h3>
                          <p className="mt-1 text-[15px] leading-relaxed text-slate-600">{text}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>

                <div data-reveal className="rounded-xl bg-[#1b1c1d] p-6 text-white md:p-7">
                  <p className="eyebrow mb-4 text-brand-gold">Who you are hiring</p>
                  <ul className="space-y-4">
                    {TRUST.map(({ title, text }) => (
                      <li key={title} className="flex items-start gap-3.5">
                        <span className="leading-tight">
                          <span className="block font-display text-lg font-bold uppercase">{title}</span>
                          <span className="block text-sm text-white/65">{text}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div data-reveal className="border-t-2 border-soot pt-5">
                  <h2 className="mb-4 font-display text-2xl font-bold uppercase leading-[0.95] text-[#1b1c1d]">
                    {cities.length} Metro Atlanta cities
                  </h2>
                  <ul className="flex flex-wrap gap-x-5 gap-y-1">
                    {cities.map((c) => (
                      <li key={c.id} className="font-semibold text-slate-700">
                        {c.name}
                      </li>
                    ))}
                  </ul>
                  <Link
                    to="/service-areas"
                    className="mt-5 inline-flex min-h-[44px] items-center gap-2 font-display text-base font-bold uppercase tracking-wide text-[#1b1c1d] transition-colors hover:text-[#9c4a2c]"
                  >
                    See all service areas <ArrowRight size={16} className="text-[#9c4a2c]" />
                  </Link>
                </div>
              </aside>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};
