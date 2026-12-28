import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, ChevronDown, Loader2 } from 'lucide-react';
import { BUSINESS } from '../lib/business';
import { CtaBand } from './CtaBand';
import { trackLead } from '../lib/tracking';
import { Img } from './ui/Img';
import { WallBuild } from './WallBuild';

// Call clicks are tracked once, app-wide, by the tel: listener in <App />.
// Lead conversions go through lib/tracking.ts.
const triggerConversionEvents = (leadData: { serviceOrMaterial: string }) =>
  trackLead('service-page', leadData.serviceOrMaterial);

const formatPhoneNumber = (value: string) => {
  if (!value) return value;
  const phoneNumber = value.replace(/[^\d]/g, '');
  const len = phoneNumber.length;
  if (len < 4) return phoneNumber;
  if (len < 7) {
    return `(${phoneNumber.slice(0, 3)}) ${phoneNumber.slice(3)}`;
  }
  return `(${phoneNumber.slice(0, 3)}) ${phoneNumber.slice(3, 6)}-${phoneNumber.slice(6, 10)}`;
};

export interface ProcessStep {
  title: string;
  description: string;
}

export interface ServiceData {
  id: string;
  name: string;
  /** H1 text when it should differ from `name` (e.g. to match the ad keyword). */
  heroTitle?: string;
  heroImage: string;
  heroSubtitle: string;
  overviewHeading: string;
  overviewParagraphs: string[];
  parallaxImage: string;
  parallaxQuote: string;
  process: ProcessStep[];
}

interface Props {
  data: ServiceData;
  /** Service-specific jobsite gallery shown after the overview. */
  fieldworkSection?: React.ReactNode;
  /** Retaining wall pages open with the wall being built layer by layer. */
  showWallBuild?: boolean;
  /** Rendered before the final CTA (FAQ, local links, guides). */
  extraSections?: React.ReactNode;
}

const renderParagraphWithLinks = (text: string) => {
  const regex = /\[([^\]]+)\]\(([^)]+)\)/g;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    const matchIndex = match.index;
    if (matchIndex > lastIndex) {
      parts.push(text.substring(lastIndex, matchIndex));
    }
    
    const anchorText = match[1];
    const url = match[2];

    const isExternal = url.startsWith('http') || url.startsWith('tel:') || url.startsWith('mailto:');
    if (isExternal) {
      parts.push(
        <a 
          key={matchIndex} 
          href={url} 
          target={url.startsWith('tel:') ? undefined : "_blank"}
          rel={url.startsWith('tel:') ? undefined : "noopener noreferrer"}
          className="link-line text-soot"
        >
          {anchorText}
        </a>
      );
    } else {
      parts.push(
        <Link 
          key={matchIndex} 
          to={url} 
          className="link-line text-soot"
        >
          {anchorText}
        </Link>
      );
    }
    
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.substring(lastIndex));
  }

  return parts.length > 0 ? parts : text;
};

export const ServiceDynamicContent: React.FC<Props> = ({ data, fieldworkSection, extraSections, showWallBuild }) => {
  // Form State
  const [formStatus, setFormStatus] = useState<'IDLE' | 'LOADING' | 'SUCCESS' | 'ERROR'>('IDLE');
  const [formErrorMsg, setFormErrorMsg] = useState('');
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    zipOrCity: '',
    serviceOrMaterial: data.name || 'Driveway Paver Installation',
    notes: '',
  });

  // Keep selected service in sync with current page service
  useEffect(() => {
    if (data?.name) {
      setFormData((prev) => ({
        ...prev,
        serviceOrMaterial: data.name,
      }));
    }
  }, [data?.name]);

  const scrollToForm = () => {
    const formEl = document.getElementById('hero-service-form');
    if (formEl) {
      formEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => {
        const inputEl = formEl.querySelector('input') as HTMLInputElement | null;
        if (inputEl) inputEl.focus();
      }, 450);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormStatus('LOADING');
    setFormErrorMsg('');

    try {
      // 1. Send to local backend /api/lead
      const apiPromise = fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          pageUrl: typeof window !== 'undefined' ? window.location.href : '',
        }),
      }).catch((err) => {
        console.warn('Backend /api/lead notice:', err);
      });

      // 2. Direct Web3Forms submission for redundant email delivery
      const web3Promise = fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: 'faed6a10-57e8-4faa-b1ec-74c37345ea30',
          subject: `New Quote Request: ${formData.fullName} - ${formData.serviceOrMaterial}`,
          name: formData.fullName,
          phone: formData.phone,
          message: `Service/Material: ${formData.serviceOrMaterial}\nZIP/City: ${formData.zipOrCity}\nProject Notes: ${formData.notes || 'None'}\nPage URL: ${typeof window !== 'undefined' ? window.location.href : ''}`,
        }),
      });

      const [_, web3Res] = await Promise.all([apiPromise, web3Promise]);
      const resData = await web3Res.json().catch(() => ({}));

      if (web3Res.ok || resData.success) {
        setFormStatus('SUCCESS');
        triggerConversionEvents(formData);
      } else {
        setFormStatus('ERROR');
        setFormErrorMsg(resData.message || 'Unable to submit right now. Please call us directly at (678) 428-7630.');
      }
    } catch (error) {
      console.error('Submission error:', error);
      setFormStatus('ERROR');
      setFormErrorMsg('Connection error. Please call us directly at (678) 428-7630.');
    }
  };

  const shortName = data.name.replace(/\s+GA$/, '');
  const inputCls =
    'w-full border border-joint bg-white px-3.5 py-3 text-base text-soot short:!py-2 placeholder-slate-500 outline-none transition-colors focus:border-soot focus:ring-1 focus:ring-soot';
  const labelCls = 'mb-1 block text-[15px] short:!mb-0.5 font-semibold text-soot';
  const at = (d: number) => ({ '--d': `${d}s` }) as React.CSSProperties;

  return (
    <div className="bg-paper text-soot">
      {/* 1. HERO: offer on the left, estimate form on the right (stacked on phones) */}
      <section className="relative flex w-full flex-col justify-end overflow-hidden bg-soot text-white">
        <Img src={data.heroImage} alt={data.name} loading="eager" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-soot/75 via-soot/55 to-soot/90 lg:from-soot/55 lg:via-soot/20" />
        <div className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-soot/85 via-soot/40 to-transparent lg:block" />

        <div className="relative z-10 mx-auto grid w-full max-w-[1560px] grid-cols-1 gap-8 px-5 pb-10 pt-24 sm:px-8 md:pt-28 lg:grid-cols-[minmax(0,1fr)_minmax(400px,460px)] lg:items-center lg:gap-14 lg:pb-12 lg:pt-36 short:!pb-6 short:!pt-[120px]">
          <div>
            <h1 className="font-display text-[clamp(2.9rem,13vw,4.8rem)] font-bold uppercase leading-[0.86] tracking-[-0.015em] lg:text-[clamp(3.6rem,min(7vw,13vh),8rem)]">
              <span className="hero-mask"><span className="hero-word" style={at(0.15)}>{data.heroTitle ?? data.name}</span></span>
            </h1>
            {data.heroSubtitle && <p style={at(0.4)} className="hero-in mt-4 text-lg font-semibold text-brand-gold lg:text-xl">{data.heroSubtitle}</p>}
            <p style={at(0.45)} className="hero-in mt-3 max-w-xl text-[17px] leading-relaxed text-white/90 lg:text-xl">
              Planned, prepped and installed by AGS, a licensed paver contractor based in Duluth. Get a clear written quote before any work starts.
            </p>
            <ul style={at(0.55)} className="hero-in mt-5 hidden space-y-1.5 text-white/90 sm:block">
              {['Licensed & insured in Georgia', 'In-house crews, no subcontractors', 'Free on-site estimate and written quote'].map((p) => (
                <li key={p} className="flex gap-3"><span aria-hidden="true" className="mt-[0.55em] h-[7px] w-[14px] shrink-0 bg-brand-gold" />{p}</li>
              ))}
            </ul>
            <div style={at(0.6)} className="hero-in mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
              <a href={BUSINESS.phoneHref} className="btn btn-gold w-full sm:w-auto">Call {BUSINESS.phoneDisplay}</a>
              <span className="text-white/75">{BUSINESS.hours.display}</span>
            </div>
          </div>

          {/* Estimate form */}
          <div id="hero-service-form" data-lead-form style={at(0.35)} className="hero-in hero-in--card w-full scroll-mt-28">
              <div className="bg-paper p-5 text-soot sm:p-7 short:!px-6 short:!py-5">
                {formStatus === 'SUCCESS' ? (
                  <div className="py-8" role="status">
                    <Check className="mb-4 h-10 w-10 text-clay" aria-hidden="true" />
                    <h3 className="mb-2 font-display text-4xl font-bold uppercase leading-none">Request received!</h3>
                    <p className="mb-6 text-sm leading-relaxed text-slate-600 sm:text-base">
                      Thank you. We will call or text you to set up your free estimate.
                    </p>
                    <div className="mb-6 space-y-1 border-y border-joint py-4">
                      <p><strong>Name:</strong> {formData.fullName}</p>
                      <p><strong>Phone:</strong> {formData.phone}</p>
                      <p><strong>Service:</strong> {formData.serviceOrMaterial}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setFormStatus('IDLE');
                        setFormData({
                          fullName: '',
                          phone: '',
                          zipOrCity: '',
                          serviceOrMaterial: data.name || 'Driveway Paver Installation',
                          notes: '',
                        });
                      }}
                      className="link-line"
                    >
                      Submit another project request
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="mb-1 flex items-center justify-between gap-2">
                      <h2 className="font-display text-[2rem] font-bold uppercase leading-none">
                        Get your free estimate
                      </h2>
                      <span className="shrink-0 text-sm text-slate-600">No obligation</span>
                    </div>
                    <p className="mb-4 mt-1.5 leading-snug text-slate-600 short:!mb-2.5 short:!mt-1 short:!text-sm">
                      Tell us about the property. We will reach out to schedule a visit.
                    </p>

                    <form onSubmit={handleSubmit} className="space-y-3 short:!space-y-2">
                      <div>
                        <label htmlFor="svc-name" className={labelCls}>Full name <span className="text-clay">*</span></label>
                        <input id="svc-name" type="text" required autoComplete="name" placeholder="John Smith" value={formData.fullName} onChange={(e) => setFormData({ ...formData, fullName: e.target.value })} className={inputCls} />
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label htmlFor="svc-phone" className={labelCls}>Phone <span className="text-clay">*</span></label>
                          <input id="svc-phone" type="tel" inputMode="tel" autoComplete="tel" required placeholder="(678) 000-0000" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: formatPhoneNumber(e.target.value) })} className={inputCls} />
                        </div>
                        <div>
                          <label htmlFor="svc-zip" className={labelCls}>ZIP or city <span className="text-clay">*</span></label>
                          <input id="svc-zip" type="text" required autoComplete="postal-code" placeholder="30097 or Duluth" value={formData.zipOrCity} onChange={(e) => setFormData({ ...formData, zipOrCity: e.target.value })} className={inputCls} />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="svc-service" className={labelCls}>Service needed <span className="text-clay">*</span></label>
                        <div className="relative">
                          <select id="svc-service" required value={formData.serviceOrMaterial} onChange={(e) => setFormData({ ...formData, serviceOrMaterial: e.target.value })} className={`${inputCls} cursor-pointer appearance-none pr-10`}>
                            <option value={data.name}>{data.name} (Featured Service)</option>
                            <option value="Driveway Paver Installation">Driveway Paver Installation</option>
                            <option value="Outdoor Patio Builders">Outdoor Patio & Living Spaces</option>
                            <option value="Retaining Wall Installation">Structural Retaining Walls</option>
                            <option value="Pool Deck Pavers & Travertine">Pool Deck Pavers & Travertine</option>
                            <option value="Outdoor Fireplaces & Masonry">Outdoor Fireplaces & Fire Pits</option>
                            <option value="Deck Builders">Custom Deck Construction</option>
                            <option value="Stone Veneer Installation">Stone Veneer Masonry</option>
                            <option value="3D Landscape & Hardscape Design">3D Landscape & Hardscape Design</option>
                            <option value="Other Custom Hardscaping">Other Custom Hardscaping Project</option>
                          </select>
                          <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="svc-notes" className={labelCls}>Project details <span className="font-normal text-slate-500">(optional)</span></label>
                        <textarea id="svc-notes" rows={2} placeholder="Approximate size, timeline or ideas..." value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} className={`${inputCls} resize-none py-3 short:!h-[42px]`} />
                      </div>

                      <button
                        type="submit"
                        disabled={formStatus === 'LOADING'}
                        className="btn btn-gold w-full short:!py-3.5 disabled:cursor-not-allowed disabled:opacity-75"
                      >
                        {formStatus === 'LOADING' ? (
                          <><Loader2 className="animate-spin" size={18} /> Sending...</>
                        ) : (
                          <>Request free estimate <ArrowRight size={18} aria-hidden="true" /></>
                        )}
                      </button>

                      <p className="text-sm text-slate-600">We never sell or share your info.</p>

                      {formStatus === 'ERROR' && (
                        <div role="alert" className="border-l-4 border-red-700 bg-red-50 p-3 text-sm text-red-800">
                          <p className="font-medium leading-relaxed">{formErrorMsg}</p>
                        </div>
                      )}
                    </form>
                  </>
                )}
              </div>
          </div>
        </div>
        <div className="course relative z-10" aria-hidden="true" />
      </section>

      {/* 2. TRUST BAR */}
      <section className="bg-soot text-white">
        <ul className="mx-auto grid max-w-[1560px] grid-cols-2 gap-x-6 gap-y-5 px-5 py-7 sm:px-8 lg:grid-cols-4">
          {[
            ['Licensed & insured', 'Georgia hardscape contractor'],
            ['In-house crews', 'No subcontractors'],
            ['Free written estimate', 'On-site, no obligation'],
            ['Based in Duluth', 'Serving all of Metro Atlanta'],
          ].map(([title, text]) => (
            <li key={title}>
              <span className="block font-display text-xl font-bold uppercase leading-none sm:text-2xl">{title}</span>
              <span className="mt-1 block text-[15px] leading-snug text-white/70">{text}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* 3. OVERVIEW with a sticky estimate card on desktop */}
      <section className="mx-auto max-w-[1560px] px-5 py-20 sm:px-8 md:py-28">
        <h2 className="h-section max-w-[20ch]">{data.overviewHeading}</h2>
        <div className="mt-10 grid gap-12 md:mt-14 lg:grid-cols-[1fr_380px] lg:gap-24">
          <div className="max-w-[70ch] space-y-5 text-[17px] leading-[1.7] text-slate-600 first:[&>p]:text-xl first:[&>p]:leading-relaxed first:[&>p]:text-soot md:text-lg md:first:[&>p]:text-2xl">
            {data.overviewParagraphs.map((p, idx) => <p key={idx}>{renderParagraphWithLinks(p)}</p>)}
          </div>
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="border-t-[10px] border-soot bg-[#d9cfbe] p-6 md:p-7">
              <h3 className="font-display text-4xl font-bold uppercase leading-[0.9]">Price out your project</h3>
              <p className="mt-3 leading-relaxed text-soot/80">We measure, review the site and give you a written quote. No pressure.</p>
              <button type="button" onClick={scrollToForm} className="btn mt-6 w-full bg-soot text-white hover:bg-black">Get my estimate <ArrowRight size={18} aria-hidden="true" /></button>
              <a href={BUSINESS.phoneHref} className="mt-5 block font-display text-3xl font-bold leading-none transition-colors hover:text-clay">{BUSINESS.phoneDisplay}</a>
              <p className="mt-1 text-soot/80">{BUSINESS.hours.display}</p>
            </div>
          </aside>
        </div>
      </section>

      {showWallBuild && (
        <div className="border-t border-joint">
          <WallBuild heading={<h2 className="font-display text-[clamp(2.3rem,4.6vw,4.6rem)] font-bold uppercase leading-[0.9] tracking-[-0.012em]">What goes behind the block.</h2>} />
        </div>
      )}

      {fieldworkSection}

      {/* 5. PROCESS */}
      <section id="process" className="scroll-mt-20 bg-[#f8f4ec] py-20 md:py-28">
        <div className="mx-auto max-w-[1560px] px-5 sm:px-8">
          <p className="max-w-[26ch] font-display text-3xl font-bold uppercase leading-[0.98] text-clay md:text-4xl">{data.parallaxQuote}</p>
          <div className="mt-12 grid gap-10 md:mt-16 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
            <div>
              <h2 className="h-section !text-[clamp(2.6rem,4.8vw,4.6rem)]">From free estimate to finished job</h2>
              <p className="mt-5 max-w-lg text-lg leading-relaxed text-slate-600">We review the site, define the scope and go over materials with you before installation begins.</p>
            </div>
            <ol className="border-t-2 border-soot">
              {data.process.map((step, idx) => (
                <li key={idx} className="grid grid-cols-[3rem_1fr] gap-x-4 border-b border-joint py-6 md:grid-cols-[5rem_1fr] md:py-8">
                  <span aria-hidden="true" className="font-display text-5xl font-bold leading-[0.85] text-clay md:text-6xl">{idx + 1}</span>
                  <div>
                    <h3 className="font-display text-[1.8rem] font-bold uppercase leading-[0.95]">{step.title}</h3>
                    <p className="mt-2 max-w-[60ch] leading-relaxed text-slate-600">{step.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {extraSections}

      <CtaBand
        title="Get a free estimate for your project"
        text={`Tell us where the property is and what you want to build. We will come out, measure and put a clear quote for your ${shortName.toLowerCase()} project in writing.`}
        image={data.heroImage}
      />
    </div>
  );
};
