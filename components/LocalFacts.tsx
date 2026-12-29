import React from 'react';
import { BUSINESS } from '../lib/business';
import type { City } from '../lib/cities';
import { SITE_FACTS_NOTE, directAnswer, distanceText, priceTable, siteFacts } from '../lib/localFacts';
import type { ServiceKind } from '../lib/serviceFaqs';

interface Props {
  kind: ServiceKind;
  serviceName: string;
  city?: City;
}

/** Direct answer, worked prices and local rules, as plain HTML that people and search engines can read. */
export const LocalFacts: React.FC<Props> = ({ kind, serviceName, city }) => {
  const table = priceTable(kind);
  const place = city ? city.name : 'Metro Atlanta';
  const heading = table ? `What it costs in ${place}` : `${serviceName}: the short answer`;

  return (
    <section id="prices" aria-labelledby="local-facts-title" className="scroll-mt-20 border-t border-joint bg-[#f8f4ec] px-5 py-20 text-soot sm:px-8 md:py-28">
      <div className="mx-auto max-w-[1496px]">
        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-end lg:gap-20">
          <h2 id="local-facts-title" className="h-section !text-[clamp(2.6rem,4.8vw,4.6rem)]">{heading}</h2>
          <p className="max-w-[62ch] text-lg leading-relaxed text-slate-600">{directAnswer(kind, city)}</p>
        </div>

        {table && (
          <>
            <div className="mt-10 overflow-x-auto border-y-2 border-soot md:mt-14" tabIndex={0} role="region" aria-label={`Prices in ${place}`}>
              <table className="w-full text-left text-[15px] sm:text-[17px]">
                <thead>
                  <tr className="bg-[#d9cfbe]">
                    {table.head.map((h) => <th key={h} scope="col" className="px-2.5 py-3 align-bottom sm:px-4 font-semibold leading-snug md:px-6">{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {table.rows.map((row) => (
                    <tr key={row[0]} className="border-t border-joint">
                      <th scope="row" className="px-2.5 py-4 sm:px-4 font-semibold md:px-6">{row[0]}</th>
                      {row.slice(1).map((cell, i) => <td key={i} className="px-2.5 py-4 sm:px-4 text-slate-700 md:px-6">{cell}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-4 max-w-[80ch] leading-relaxed text-slate-600">{table.note}</p>
          </>
        )}

        {city && (
          <>
          <h3 className="mt-14 font-display text-4xl font-bold uppercase leading-[0.92] md:text-5xl">Building in {city.name}</h3>
          <dl className="mt-6 grid gap-x-12 border-t-2 border-soot md:grid-cols-2">
            {siteFacts(kind, city).map((f) => <Fact key={f.label} label={f.label}>{f.text}</Fact>)}
            <Fact label="From our office">
              {city.id === 'duluth'
                ? `Our office is here: ${BUSINESS.address.street}, ${BUSINESS.address.city}, ${BUSINESS.address.region} ${BUSINESS.address.postalCode}.`
                : `${city.name} is ${distanceText(city)} from our office in Duluth, in a straight line.`}
            </Fact>
            <Fact label="ZIP codes">{city.zips.join(', ')} ({city.county})</Fact>
            {(kind === 'wall' || kind === 'hardscape') && city.wallPermit && (
              <Fact label="Retaining wall permit">
                {city.wallPermit}{' '}
                {city.permitUrl && <a href={city.permitUrl} target="_blank" rel="noopener noreferrer" className="font-semibold underline decoration-joint decoration-2 underline-offset-4 hover:text-clay">See the official page</a>}
              </Fact>
            )}
            <Fact label="Estimate">
              Free, on site and in writing. <a href={BUSINESS.phoneHref} className="font-semibold underline decoration-joint decoration-2 underline-offset-4 hover:text-clay">{BUSINESS.phoneDisplay}</a>, {BUSINESS.hours.display}.
            </Fact>
          </dl>
          <p className="mt-4 max-w-[90ch] text-[15px] leading-relaxed text-slate-500">{SITE_FACTS_NOTE}</p>
          </>
        )}
      </div>
    </section>
  );
};

const Fact: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div className="border-b border-joint py-5">
    <dt className="font-display text-[1.65rem] font-bold uppercase leading-none">{label}</dt>
    <dd className="mt-2 max-w-[60ch] leading-relaxed text-slate-600">{children}</dd>
  </div>
);
