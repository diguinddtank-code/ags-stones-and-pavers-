import React from 'react';
import { Link } from 'react-router-dom';

// --- Small typographic helpers so every article shares the site's type scale ---
export const P: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="text-gray-700 text-base md:text-lg leading-relaxed mb-6">{children}</p>
);
export const H2: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <h2 className="font-serif text-2xl sm:text-3xl text-brand-dark font-bold mt-12 mb-5 pb-2 border-b border-gray-100">
    {children}
  </h2>
);
export const H3: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <h3 className="font-serif text-xl text-brand-dark font-bold mt-8 mb-3">{children}</h3>
);
export const L: React.FC<{ to: string; children: React.ReactNode }> = ({ to, children }) => (
  <Link to={to} className="text-brand-gold font-semibold hover:underline">
    {children}
  </Link>
);
export const Steps: React.FC<{ items: { title: string; text: React.ReactNode }[] }> = ({ items }) => (
  <div className="space-y-5 my-8">
    {items.map((s, i) => (
      <div key={s.title} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col sm:flex-row gap-5 items-start">
        <span className="flex-shrink-0 w-10 h-10 rounded-full bg-brand-gold text-white font-bold font-serif flex items-center justify-center shadow-md">
          {i + 1}
        </span>
        <div>
          <h3 className="text-lg font-bold text-brand-dark mb-2">{s.title}</h3>
          <p className="text-gray-600 text-sm sm:text-base leading-relaxed m-0">{s.text}</p>
        </div>
      </div>
    ))}
  </div>
);
export const Callout: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="my-8 bg-brand-dark text-white rounded-2xl p-6 border-l-4 border-brand-gold">
    <p className="text-brand-gold text-xs font-bold uppercase tracking-widest mb-2">{title}</p>
    <p className="text-gray-300 leading-relaxed m-0">{children}</p>
  </div>
);
export const Table: React.FC<{ head: string[]; rows: string[][] }> = ({ head, rows }) => (
  <div className="my-8 overflow-x-auto rounded-2xl border border-gray-100">
    <table className="w-full text-sm text-left">
      <thead className="bg-slate-50 text-brand-dark">
        <tr>
          {head.map((h) => (
            <th key={h} className="px-4 py-3 font-bold uppercase tracking-wider text-xs">{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r[0]} className="border-t border-gray-100">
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
        <span className="mt-2 w-2 h-2 rounded-full bg-brand-gold flex-shrink-0" />
        <span>{it}</span>
      </li>
    ))}
  </ul>
);
