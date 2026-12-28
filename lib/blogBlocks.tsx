import React from 'react';
import { Link } from 'react-router-dom';

// --- Small typographic helpers so every article shares the site's type scale ---
export const P: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="text-gray-700 text-base md:text-lg leading-relaxed mb-6">{children}</p>
);
export const H2: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <h2 className="font-serif text-[2rem] sm:text-[2.6rem] uppercase leading-[0.95] text-brand-dark font-bold mt-14 mb-5">
    {children}
  </h2>
);
export const H3: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <h3 className="font-serif text-[1.7rem] leading-[1] text-brand-dark font-bold mt-9 mb-3">{children}</h3>
);
export const L: React.FC<{ to: string; children: React.ReactNode }> = ({ to, children }) => (
  <Link to={to} className="text-brand-gold font-semibold hover:underline">
    {children}
  </Link>
);
export const Steps: React.FC<{ items: { title: string; text: React.ReactNode }[] }> = ({ items }) => (
  <div className="my-8 border-t-2 border-soot">
    {items.map((s, i) => (
      <div key={s.title} className="grid grid-cols-[2.5rem_1fr] gap-3 border-b border-joint py-5">
        <span className="font-serif text-4xl font-bold leading-[0.9] text-clay">
          {i + 1}
        </span>
        <div>
          <h3 className="font-serif text-2xl leading-none font-bold text-brand-dark mb-2">{s.title}</h3>
          <p className="text-gray-600 leading-relaxed m-0">{s.text}</p>
        </div>
      </div>
    ))}
  </div>
);
export const Callout: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="my-8 bg-brand-dark text-white p-6 sm:p-7">
    <p className="font-serif text-2xl leading-none text-brand-gold mb-3">{title}</p>
    <p className="text-gray-300 leading-relaxed m-0">{children}</p>
  </div>
);
export const Table: React.FC<{ head: string[]; rows: string[][] }> = ({ head, rows }) => (
  <div className="my-8 overflow-x-auto border-y-2 border-soot">
    <table className="w-full text-[15px] text-left">
      <thead className="bg-[#e4dccd] text-brand-dark">
        <tr>
          {head.map((h) => (
            <th key={h} className="px-4 py-3 font-semibold">{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r[0]} className="border-t border-joint">
            {r.map((c, i) => (
              <td key={i} className={`px-4 py-3 ${i === 0 ? 'font-semibold text-brand-dark' : 'text-gray-600'}`}>{c}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);
export const UL: React.FC<{ items: React.ReactNode[] }> = ({ items }) => (
  <ul className="my-6 space-y-3">
    {items.map((it, i) => (
      <li key={i} className="flex items-start gap-3 text-gray-700 leading-relaxed">
        <span className="mt-[0.6em] h-[7px] w-[14px] bg-brand-gold flex-shrink-0" />
        <span>{it}</span>
      </li>
    ))}
  </ul>
);
