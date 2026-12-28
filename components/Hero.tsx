import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowLeft, Loader2, Check } from 'lucide-react';
import { Img } from './ui/Img';
import { BUSINESS } from '../lib/business';
import { trackLead } from '../lib/tracking';

// Values are sent to Web3Forms unchanged (Service_Interested_In).
// `span` lays the choices in running bond: the joints of one row never meet the next.
const PROJECTS = [
  { value: 'Driveway Pavers', label: 'Driveway', span: 'col-span-5' },
  { value: 'Patio Installation', label: 'Patio', span: 'col-span-7' },
  { value: 'Retaining Wall', label: 'Retaining wall', span: 'col-span-7 order-first' },
  { value: 'Pool Deck', label: 'Pool deck', span: 'col-span-5 order-first' },
  { value: 'Other', label: 'Something else', span: 'col-span-12' },
];

const inputClass =
  'w-full border border-joint bg-white px-3.5 py-3.5 text-base text-soot placeholder-slate-500 outline-none transition-colors focus:border-soot focus:ring-1 focus:ring-soot';

// Leads with the terms people actually search ("paver contractor", "patio", "Atlanta").
const HEADLINE: { text: string; gold?: boolean }[] = [
  { text: 'Atlanta' },
  { text: 'Paver', gold: true },
  { text: 'Contractor', gold: true },
  { text: 'for' },
  { text: 'Driveways,' },
  { text: 'Patios' },
  { text: '&' },
  { text: 'Retaining' },
  { text: 'Walls' },
];

const HERO_POINTS = [
  'Free on-site estimate and written quote',
  'In-house crews, no subcontractors',
  'Base and drainage built for Georgia clay',
];

export const Hero: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [videoSrc, setVideoSrc] = useState<{ webm?: string; mp4: string } | null>(null);
  const [videoReady, setVideoReady] = useState(false);

  // Background video: never competes with the first paint. The poster photo is
  // the LCP image; the clip is requested only after the page has loaded, and
  // skipped for reduced-motion and data-saver users.
  useEffect(() => {
    const conn = (navigator as any).connection;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (conn?.saveData || /(^|-)2g$/.test(conn?.effectiveType || '')) return;
    const pick = () =>
      setVideoSrc(
        window.matchMedia('(max-width: 767px)').matches
          ? { webm: '/videos/home-hero-mobile.webm', mp4: '/videos/home-hero-mobile.mp4' }
          : { webm: '/videos/home-hero-1080.webm', mp4: '/videos/home-hero-1080.mp4' }
      );
    if (document.readyState === 'complete') {
      const t = window.setTimeout(pick, 400);
      return () => window.clearTimeout(t);
    }
    const onLoad = () => window.setTimeout(pick, 400);
    window.addEventListener('load', onLoad, { once: true });
    return () => window.removeEventListener('load', onLoad);
  }, []);

  // Scroll choreography loads after first paint (GSAP is not in the main chunk):
  // the photo drifts slower than the page.
  useEffect(() => {
    let revert = () => {};
    let cancelled = false;
    import('../lib/motion').then(({ gsap, MOTION_OK }) => {
      const el = sectionRef.current;
      if (cancelled || !el) return;
      const ctx = gsap.context(() => {
        gsap.matchMedia().add(MOTION_OK, () => {
          const st = { trigger: el, start: 'top top', end: 'bottom top', scrub: true };
          // No extra zoom on phones: the portrait clip is already framed tight.
          const wide = window.matchMedia('(min-width: 768px)').matches;
          gsap.to('[data-hero-photo]', { yPercent: wide ? 14 : 8, ease: 'none', scrollTrigger: st });
        });
      }, el);
      revert = () => ctx.revert();
    });
    return () => {
      cancelled = true;
      revert();
    };
  }, []);
  
  // Form State
  const [formStatus, setFormStatus] = useState<'IDLE' | 'LOADING' | 'SUCCESS' | 'ERROR'>('IDLE');
  const [heroErrorMsg, setHeroErrorMsg] = useState<string>('');
  // Two short steps feel lighter than five fields at once: pick the project, then contact details.
  const [step, setStep] = useState<0 | 1>(0);
  const firstFieldRef = useRef<HTMLInputElement>(null);

  const chooseProject = (value: string) => {
    setFormData((d) => ({ ...d, service: value }));
    setStep(1);
    // Focus without scrolling the page on phones.
    window.setTimeout(() => firstFieldRef.current?.focus({ preventScroll: true }), 60);
  };
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    service: 'Driveway Pavers' 
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormStatus('LOADING');
    setHeroErrorMsg('');

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { 
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        },
        body: JSON.stringify({
          access_key: "c879d724-5d51-46ab-ae9b-cb378051ad3f", 
          from_name: "Hero Section Form - AGS Stones",
          subject: "New Quote Request via Website",
          First_Name: formData.firstName,
          Last_Name: formData.lastName,
          Phone: formData.phone,
          Email: formData.email,
          Service_Interested_In: formData.service,
        })
      });

      const json = await response.json();
      if (response.status === 200) {
        setFormStatus('SUCCESS');
        trackLead('home-hero', formData.service);
      } else {
        setFormStatus('ERROR');
        setHeroErrorMsg(json.message);
      }
    } catch (error) {
      setFormStatus('ERROR');
      setHeroErrorMsg("Network error. Please try calling us instead.");
    }
  };

  const at = (d: number) => ({ '--d': `${d}s` }) as React.CSSProperties;

  return (
    <section ref={sectionRef} className="relative flex w-full flex-col justify-end overflow-hidden bg-soot text-white lg:min-h-[min(100svh,54rem)]">
      <div className="absolute inset-0 z-0 overflow-hidden">
        <div data-hero-photo className="absolute inset-0 will-change-transform">
          {/* Portrait crop for phones, landscape for everything wider. */}
          <picture>
            <source media="(max-width: 767px)" srcSet="/images/home-hero-poster-mobile.webp" />
            <Img
              src="/images/home-hero-poster.webp"
              alt="Stone paver patio with steps, stone veneer and landscaped lawn"
              fetchPriority="high"
              loading="eager"
              sizes="100vw"
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
          </picture>
          {videoSrc && (
            <video
              className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-[1.2s] ease-out ${videoReady ? 'opacity-100' : 'opacity-0'}`}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              poster={videoSrc.mp4.includes('mobile') ? '/images/home-hero-poster-mobile.webp' : '/images/opt/home-hero-poster-1200.webp'}
              aria-hidden="true"
              tabIndex={-1}
              onPlaying={() => setVideoReady(true)}
              ref={(el) => {
                // React sets `muted` as a property only; iOS needs the attribute to autoplay.
                if (el && !el.hasAttribute('muted')) {
                  el.muted = true;
                  el.setAttribute('muted', '');
                  el.play().catch(() => {});
                }
              }}
            >
              {videoSrc.webm && <source src={videoSrc.webm} type="video/webm" />}
              <source src={videoSrc.mp4} type="video/mp4" />
            </video>
          )}
        </div>
        {/* Even shade on phones, where text covers the whole photo. On desktop the photo stays clear at the top. */}
        <div className="absolute inset-0 bg-gradient-to-b from-soot/70 via-soot/50 to-soot/90 lg:from-soot/50 lg:via-soot/25" />
        <div className="absolute inset-0 hidden bg-gradient-to-r from-soot/80 via-soot/35 to-transparent lg:block" />
      </div>

      <div className="relative z-10 mx-auto grid w-full max-w-[1560px] grid-cols-1 gap-8 px-5 pb-10 pt-24 sm:px-8 md:pt-28 lg:my-auto lg:grid-cols-[minmax(0,1fr)_minmax(360px,430px)] lg:items-center lg:gap-10 lg:pb-12 lg:pt-36 xl:gap-14 short:!pb-8 short:!pt-[120px]">
        <div data-hero-copy>
          <h1 className="font-display text-[clamp(2.75rem,12.6vw,4.6rem)] font-bold uppercase leading-[0.86] tracking-[-0.015em] lg:text-[clamp(3.4rem,min(6.9vw,13.2vh),8rem)]">
            {HEADLINE.map((w, i) => (
              <React.Fragment key={i}>
                <span className="hero-mask">
                  {/* bottom words land first, like the first course */}
                  <span className={`hero-word${w.gold ? ' text-brand-gold' : ''}`} style={at(0.1 + (HEADLINE.length - 1 - i) * 0.05)}>{w.text}</span>
                </span>{i < HEADLINE.length - 1 ? ' ' : ''}
              </React.Fragment>
            ))}
          </h1>
          <div className="mt-5 grid gap-x-12 gap-y-5 lg:mt-8 xl:grid-cols-[minmax(0,30rem)_auto]">
            <p style={at(0.5)} className="hero-in max-w-xl text-[17px] leading-relaxed text-white/90 lg:text-xl">
              Based in Duluth and serving Alpharetta, Johns Creek, Roswell, Smyrna and all of Metro Atlanta. We plan it, prep it and build it with our own crew.
            </p>
            <ul style={at(0.6)} className="hero-in hidden space-y-1.5 self-end text-[16px] text-white/90 sm:block">
              {HERO_POINTS.map((p) => <li key={p} className="flex gap-3"><span aria-hidden="true" className="mt-[0.55em] h-[7px] w-[14px] shrink-0 bg-brand-gold" />{p}</li>)}
            </ul>
          </div>
          <p style={at(0.65)} className="hero-in mt-4 font-semibold text-white sm:hidden">Licensed &amp; insured in Georgia. In-house crews.</p>
        </div>

        <div style={at(0.35)} className="hero-in hero-in--card w-full" data-lead-form>
          <div className="bg-paper p-5 text-soot sm:p-7">
            {formStatus === 'SUCCESS' ? (
              <div className="py-10" role="status">
                <Check className="h-10 w-10 text-clay" aria-hidden="true" />
                <h2 className="mt-4 font-display text-4xl font-bold uppercase leading-none">Quote Requested!</h2>
                <p className="mt-3 text-slate-600">We'll text you shortly with your estimate.</p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between gap-3 text-sm text-slate-600">
                  <span>Free estimate, step {step + 1} of 2</span>
                  {step === 1 && (
                    <button type="button" onClick={() => setStep(0)} className="-my-2 inline-flex min-h-[40px] items-center gap-1.5 font-semibold text-soot">
                      <ArrowLeft size={15} aria-hidden="true" /> Back
                    </button>
                  )}
                </div>
                {step === 0 ? (
                  <div key="s0" className="hero-step">
                    <h2 className="mt-1 font-display text-[2.1rem] font-bold uppercase leading-[0.95]">What are you planning?</h2>
                    <p className="mb-4 mt-1.5 text-slate-600">Pick one to start. It takes about 30 seconds.</p>
                    <div className="grid grid-cols-12 gap-[4px]" role="group" aria-label="Project type">
                      {PROJECTS.map(({ value, label, span }) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() => chooseProject(value)}
                          className={`min-h-[60px] bg-[#d9cfbe] px-4 text-left font-display text-[1.3rem] font-bold uppercase leading-none transition-colors duration-150 hover:bg-brand-gold active:translate-y-[2px] ${span}`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <form key="s1" onSubmit={handleSubmit} className="hero-step space-y-2.5">
                    <h2 className="mt-1 font-display text-[2.1rem] font-bold uppercase leading-[0.95]">Where should we send it?</h2>
                    <p className="!mb-4 text-slate-600">
                      {PROJECTS.find((p) => p.value === formData.service)?.label ?? 'Your project'} estimate. We'll follow up to talk it through.
                    </p>
                    <div className="grid grid-cols-2 gap-2.5">
                      <input ref={firstFieldRef} type="text" name="firstName" placeholder="First name" aria-label="First name" autoComplete="given-name" required value={formData.firstName} onChange={handleInputChange} className={inputClass} />
                      <input type="text" name="lastName" placeholder="Last name" aria-label="Last name" autoComplete="family-name" required value={formData.lastName} onChange={handleInputChange} className={inputClass} />
                    </div>
                    <input type="tel" name="phone" placeholder="Phone number" aria-label="Phone number" autoComplete="tel" inputMode="tel" required value={formData.phone} onChange={handleInputChange} className={inputClass} />
                    <input type="email" name="email" placeholder="Email address" aria-label="Email address" autoComplete="email" required value={formData.email} onChange={handleInputChange} className={inputClass} />
                    <button type="submit" disabled={formStatus === 'LOADING'} className="btn btn-gold w-full disabled:opacity-70">
                      {formStatus === 'LOADING' ? <Loader2 className="animate-spin" size={18} /> : <>Get My Free Quote <ArrowRight size={18} aria-hidden="true" /></>}
                    </button>
                    <p className="text-sm text-slate-600">No obligation. Privacy protected.</p>
                    {formStatus === 'ERROR' && (
                      <div role="alert" className="border-l-4 border-red-700 bg-red-50 p-3 text-sm text-red-800">
                        <span className="font-bold">Error Submitting</span>
                        <p className="leading-relaxed">{heroErrorMsg || 'Something went wrong. Please check details and try again.'}</p>
                      </div>
                    )}
                  </form>
                )}
                <a href={BUSINESS.phoneHref} className="mt-5 flex flex-wrap items-baseline justify-between gap-x-4 border-t border-joint pt-4 transition-colors hover:text-clay">
                  <span className="text-slate-600">Prefer to talk?</span>
                  <span className="font-display text-[1.75rem] font-bold leading-none">{BUSINESS.phoneDisplay}</span>
                </a>
              </>
            )}
          </div>
          {/* A joint below the form: the 3D studio, kept quieter than the form's own buttons. */}
          <Link to="/design-your-yard" className="group mt-[5px] flex h-[52px] items-stretch bg-paper text-soot transition-colors hover:bg-brand-gold">
            <img src="/images/studio/resort-720.webp" alt="" width={72} height={52} className="hidden w-[72px] shrink-0 object-cover min-[360px]:block" />
            <span className="flex min-w-0 flex-1 items-center gap-2 px-3 sm:gap-2.5 sm:px-4">
              <span className="text-[15px] font-semibold text-clay transition-colors group-hover:text-soot">New</span>
              <span className="truncate font-display text-[1.1rem] font-bold min-[360px]:text-[1.2rem] uppercase leading-none sm:text-[1.3rem]">Design your yard in 3D</span>
              <ArrowRight size={18} aria-hidden="true" className="ml-auto shrink-0 transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
        </div>
      </div>
      <div className="course relative z-10" aria-hidden="true" />
    </section>
  );
};
