import React, { useRef } from 'react';
import { useReveal } from '../lib/useReveal';
import { Link } from 'react-router-dom';
import { Img } from './ui/Img';

const steps = [
  {
    number: '01',
    title: 'Tell us what you have in mind',
    text: 'Share the address, the space you want to improve and what matters most to you. A few photos can help start the conversation.',
  },
  {
    number: '02',
    title: 'Walk through the property',
    text: 'Review the layout, slope, drainage, access and existing surfaces together so the estimate reflects the site.',
  },
  {
    number: '03',
    title: 'Review a clear scope',
    text: 'Look over the proposed work and material options. Ask questions while there is still time to compare choices.',
  },
  {
    number: '04',
    title: 'Plan the work',
    text: 'When you are ready, confirm the details and coordinate the next steps for your project.',
  },
];

// Each step is a block one course taller than the last.
const RISE = ['lg:min-h-[300px]', 'lg:min-h-[390px]', 'lg:min-h-[480px]', 'lg:min-h-[570px]'];
const TONE = ['bg-[#d9cfbe]', 'bg-[#cbbfab]', 'bg-[#b8aa94]', 'bg-brand-gold'];

/** Four stages as a flight of steps up the hill. */
export const HomeProcess: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  useReveal(ref);
  return (
    <section ref={ref} id="process" className="scroll-mt-24 bg-paper pt-20 text-soot md:pt-28">
      <div className="mx-auto max-w-[1560px] px-5 sm:px-8">
        <div className="relative">
          <div className="lg:absolute lg:left-0 lg:top-0 lg:w-[54%]">
            <p data-reveal className="eyebrow mb-4 text-clay">A straightforward process</p>
            <h2 data-split className="h-section !text-[clamp(2.5rem,4.6vw,4.4rem)]">Know the plan before the first paver goes down.</h2>
            <p data-reveal className="mt-5 max-w-xl text-lg leading-relaxed text-slate-600 lg:hidden xl:block xl:max-w-md">
              A driveway or patio is a major part of your home. We start with the property, listen to what you want to change and make the scope easier to understand before you decide.
            </p>
          </div>
          <ol data-reveal-stagger className="mt-10 grid gap-[5px] sm:grid-cols-2 lg:mt-0 lg:grid-cols-4 lg:items-end lg:pt-[190px]">
            {steps.map((step, i) => (
              <li key={step.number} className={`relative flex flex-col p-6 md:p-7 ${RISE[i]} ${TONE[i]}`}>
                <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[10px] bg-black/15" />
                <span className="font-display text-5xl font-bold leading-none lg:text-6xl">{i + 1}</span>
                <h3 className="mt-5 font-display text-[1.8rem] font-bold uppercase leading-[0.95]">{step.title}</h3>
                <p className="mt-3 max-w-[40ch] leading-relaxed text-soot/85">{step.text}</p>
                {i === steps.length - 1 && <Link to="/quote" className="btn mt-7 self-start bg-soot text-white hover:bg-black lg:mt-auto">Request an on-site estimate</Link>}
              </li>
            ))}
          </ol>
        </div>
      </div>
      <figure className="relative h-[46vw] max-h-[560px] min-h-[260px] overflow-hidden">
        <Img src="/images/fieldwork-excavation-truck.jpg" alt="Illustrative paver jobsite with a service truck, mini excavator and crew preparing a driveway" sizes="100vw" className="h-full w-full object-cover" />
      </figure>
    </section>
  );
};
