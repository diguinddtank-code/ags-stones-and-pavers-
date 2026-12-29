import React, { useRef, useState } from 'react';
import { Plus } from 'lucide-react';
import { useReveal } from '../lib/useReveal';
import { cities } from '../lib/cities';
import { PRICES } from '../lib/pricing';
import { BUSINESS } from '../lib/business';

const faqs = [
  {
    question: "How much do pavers cost in Metro Atlanta?",
    answer: `Plan on ${PRICES.patioPavers} per square foot installed for a concrete paver patio, ${PRICES.drivewayPavers} for a paver driveway and ${PRICES.travertine} for travertine. Demolition, slope, drainage and tight access add to that. The on-site estimate is free and the price comes in writing.`
  },
  {
    question: "Is there a paver contractor near me?",
    answer: `If you live in ${cities.slice(0, -1).map((c) => c.name).join(', ')} or ${cities.at(-1)!.name}, yes. AGS Stones and Pavers works from ${BUSINESS.address.street} in ${BUSINESS.address.city}, and we come to your property to measure. Call ${BUSINESS.phoneDisplay} if your city is not on the list.`
  },
  {
    question: "Do you offer warranties on your installation?",
    answer: "Ask us to explain the installation coverage that applies to your project and any separate manufacturer warranty for selected materials. Warranty terms can vary by scope and product."
  },
  {
    question: "Do I need a permit for my patio or retaining wall?",
    answer: "A ground-level paver patio usually does not need a building permit, but lot coverage limits and HOA approval can still apply. Retaining walls are different: many Metro Atlanta cities start requiring a permit at about 4 feet, Forsyth County uses 6, and a wall holding up a driveway or pool can need one at any height. Confirm with your city or county before work begins."
  },
  {
    question: "How long does a typical project take?",
    answer: "Timing depends on the size and complexity of the work, material availability, site access, weather and any required approvals. Ask for the expected schedule when reviewing your project scope."
  },
  {
    question: "What areas of Atlanta do you serve?",
    answer: "AGS Stones and Pavers is based in Duluth and serves homeowners across Metro Atlanta. Visit the service areas page or contact us with your city and project details to confirm availability."
  },
  {
    question: "What should I include when requesting an estimate?",
    answer: "Share your city, the type of work you have in mind, approximate dimensions if known, and any concerns such as slope, drainage or access. Photos can help start the conversation; the next step depends on the project."
  }
];

export const FAQ: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const sectionRef = useRef<HTMLElement>(null);
  useReveal(sectionRef);

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  // Structured Data for SEO
  const schemaData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqs.map(faq => ({
      "@type": "Question",
      "name": faq.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": faq.answer
      }
    }))
  };

  return (
    <section ref={sectionRef} id="faq" className="bg-[#f8f4ec] py-20 text-soot md:py-28">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaData) }} />
      <div className="mx-auto grid max-w-[1560px] gap-10 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <div>
          <h2 data-split className="h-section !text-[clamp(2.6rem,4.8vw,4.6rem)]">Paver project questions</h2>
          <p data-reveal className="mt-5 text-lg text-slate-600">Straight answers before you book your free estimate.</p>
        </div>
        <div className="border-t-2 border-soot">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div key={index} className="border-b border-joint">
                <h3>
                  <button
                    onClick={() => toggleFAQ(index)}
                    className="flex w-full items-center justify-between gap-6 py-5 text-left font-display text-[1.65rem] font-bold leading-[1.05] transition-colors hover:text-clay"
                    aria-expanded={isOpen}
                    aria-controls={`faq-answer-${index}`}
                    id={`faq-question-${index}`}
                  >
                    {faq.question}
                    <Plus size={24} aria-hidden="true" className={`shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-45' : ''}`} />
                  </button>
                </h3>
                <div
                  id={`faq-answer-${index}`}
                  role="region"
                  aria-labelledby={`faq-question-${index}`}
                  className={`grid transition-[grid-template-rows,visibility] duration-200 ${isOpen ? 'grid-rows-[1fr]' : 'invisible grid-rows-[0fr]'}`}
                >
                  <div className="overflow-hidden"><p className="max-w-[68ch] pb-6 text-[17px] leading-relaxed text-slate-600">{faq.answer}</p></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
