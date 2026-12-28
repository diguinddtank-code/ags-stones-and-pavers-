import React from 'react';
import { Link } from 'react-router-dom';
import { ServiceKind } from '../lib/serviceFaqs';
import { serviceInsights } from '../lib/serviceInsights';

interface Props {
  kind: ServiceKind;
  serviceName: string;
}

export const ServicePlanningGuide: React.FC<Props> = ({ kind, serviceName }) => {
  const insight = serviceInsights[kind];

  return (
    <section className="bg-paper px-5 py-20 text-soot sm:px-8 md:py-28" aria-labelledby="service-planning-title">
      <div className="mx-auto grid max-w-[1496px] gap-12 lg:grid-cols-2 lg:gap-20">
        <div>
          <p className="eyebrow mb-4 text-clay">A better estimate starts with a clear plan</p>
          <h2 id="service-planning-title" className="h-section !text-[clamp(2.6rem,4.8vw,4.6rem)]">{insight.title}</h2>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-600">{insight.intro}</p>
          <div className="mt-10 bg-[#d9cfbe] p-6 md:p-8">
            <h3 className="font-display text-3xl font-bold uppercase leading-none">{insight.checklistTitle}</h3>
            <ul className="mt-4 divide-y divide-soot/15">
              {insight.checklist.map((item) => <li key={item} className="py-3 leading-relaxed">{item}</li>)}
            </ul>
            <Link to="/quote" className="btn mt-5 bg-soot !px-4 text-center !leading-tight !tracking-normal text-white hover:bg-black">Request an estimate for {serviceName}</Link>
          </div>
        </div>
        <div className="self-start border-t-2 border-soot">
          {insight.decisions.map((decision) => (
            <article key={decision.title} className="border-b border-joint py-6 md:py-8">
              <span className="text-[15px] font-semibold text-clay">{decision.label}</span>
              <h3 className="mt-1 font-display text-[1.9rem] font-bold uppercase leading-[0.95]">{decision.title}</h3>
              <p className="mt-2 max-w-[60ch] leading-relaxed text-slate-600">{decision.detail}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
