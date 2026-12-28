import React from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import type { Faq } from '../lib/serviceFaqs';

export interface LinkItem {
  name: string;
  path: string;
}

interface Props {
  faqs: Faq[];
  faqHeading: string;
  areaHeading: string;
  areaLinks: LinkItem[];
  guides: LinkItem[];
}

// Server-rendered FAQ (<details>, no JS needed) that backs the FAQPage schema,
// plus crawlable internal links to local pages and blog guides.
export const ServiceSeoExtras: React.FC<Props> = ({ faqs, faqHeading, areaHeading, areaLinks, guides }) => (
  <>
    <section className="bg-[#f8f4ec] px-5 py-20 text-soot sm:px-8 md:py-28">
      <div className="mx-auto grid max-w-[1496px] gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <h2 className="h-section !text-[clamp(2.6rem,4.8vw,4.6rem)]">{faqHeading}</h2>
        <div className="border-t-2 border-soot">
          {faqs.map((faq) => (
            <details key={faq.q} className="group border-b border-joint">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 transition-colors hover:text-clay [&::-webkit-details-marker]:hidden">
                <h3 className="m-0 font-display text-[1.65rem] font-bold leading-[1.05]">{faq.q}</h3>
                <Plus size={24} aria-hidden="true" className="shrink-0 transition-transform duration-200 group-open:rotate-45" />
              </summary>
              <p className="max-w-[68ch] pb-6 text-[17px] leading-relaxed text-slate-600">{faq.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>

    {(areaLinks.length > 0 || guides.length > 0) && (
      <section className="bg-paper px-5 py-20 text-soot sm:px-8 md:py-24">
        <div className="mx-auto grid max-w-[1496px] gap-14 lg:grid-cols-2 lg:gap-20">
          {areaLinks.length > 0 && (
            <div>
              <h2 className="font-display text-4xl font-bold uppercase leading-[0.92] md:text-5xl">{areaHeading}</h2>
              <ul className="mt-6 grid gap-x-8 border-t-2 border-soot sm:grid-cols-2">
                {areaLinks.map((l) => <li key={l.path} className="border-b border-joint"><Link to={l.path} className="block py-3 font-semibold transition-colors hover:text-clay">{l.name}</Link></li>)}
              </ul>
            </div>
          )}
          {guides.length > 0 && (
            <div>
              <h2 className="font-display text-4xl font-bold uppercase leading-[0.92] md:text-5xl">Plan Your Project</h2>
              <ul className="mt-6 border-t-2 border-soot">
                {guides.map((g) => <li key={g.path} className="border-b border-joint"><Link to={g.path} className="block py-4 font-display text-2xl font-bold leading-[1.05] transition-colors hover:text-clay">{g.name}</Link></li>)}
              </ul>
              <Link to="/blog" className="link-line mt-6 inline-block">All guides</Link>
            </div>
          )}
        </div>
      </section>
    )}
  </>
);
