import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import { useProgress } from '@react-three/drei';
import * as THREE from 'three';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Link2, Minus, Moon, Plus, RotateCcw, Sun } from 'lucide-react';
import { YardLoader, type Shots } from './YardScene';
import { PlanGlyph, StoneSample } from './swatches';
import type { ViewMode } from './layout';
import {
  BLENDS, DEFAULT_DESIGN, HOUSES, STYLES, ZONES, decodeDesign, designSummary, dimText, encodeDesign, getZone, optionOf,
  saveHandoff, zoneDims, type Design, type Option, type Quantities, type Quantity, type ZoneChoice, type ZoneId,
} from '../../lib/yardDesign';

/** Loading state: a small wall that gets laid as the files arrive. */
function Loader({ done }: { done: boolean }) {
  const { progress } = useProgress();
  const laid = Math.round((progress / 100) * 27);
  let k = 0;
  return (
    <div aria-hidden={done} className={`pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-6 bg-[#1b1c1d] text-white transition-opacity duration-700 ${done ? 'opacity-0' : 'opacity-100'}`}>
      <svg viewBox="0 0 220 108" className="w-56">
        {Array.from({ length: 6 }, (_, r) => {
          const odd = r % 2;
          const xs = odd ? [0, 25, 75, 125, 175] : [0, 50, 100, 150];
          return xs.map((x) => {
            const w = odd && (x === 0 || x === 175) ? 23 : 48;
            const on = k++ < laid;
            return <rect key={`${r}${x}`} x={x + 10} y={90 - r * 18 - (on ? 0 : 14)} width={w} height={16} fill={r === 5 ? '#e2a33a' : '#8d8578'} opacity={on ? 1 - ((x + r) % 3) * 0.12 : 0} style={{ transition: 'all .45s cubic-bezier(.2,.9,.3,1)' }} />;
          });
        })}
      </svg>
      <span className="font-display text-2xl uppercase tracking-wide">Setting up the yard</span>
    </div>
  );
}

const hasWebGL = () => {
  try {
    const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: false });
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
};

const chip = (on: boolean) =>
  `border text-left transition-colors ${on ? 'border-[#1b1c1d] bg-white shadow-[inset_0_0_0_1px_#1b1c1d]' : 'border-[#cfc6b6] bg-white/40 hover:border-[#8d8578]'}`;
const label = 'text-[13px] font-semibold text-[#6b655b]';

type Tab = 'layout' | 'pattern' | 'blend' | 'border' | 'dims';
const TABS: Record<Tab, string> = { layout: 'Shape', pattern: 'Pattern', blend: 'Stone', border: 'Border', dims: 'Size' };

interface EditorProps {
  id: ZoneId;
  c: ZoneChoice;
  onChange: (patch: Partial<ZoneChoice>) => void;
  onDim: (key: string, v: number) => void;
}

/** Which groups apply: stepping stones have no pattern or border, walls have no border. */
const tabsFor = (id: ZoneId, c: ZoneChoice): Tab[] => {
  const z = getZone(id);
  const loose = id === 'walkway' && c.layout === 'stepping';
  return (['dims', 'layout', 'blend', 'pattern', 'border'] as Tab[]).filter((t) =>
    t === 'pattern' ? !loose : t === 'border' ? z.borders.length > 0 && !loose : t === 'dims' ? zoneDims(z, c.layout).length > 0 : true
  );
};

function Choices({ id, c, tab, onChange, onDim, row }: EditorProps & { tab: Tab; row?: boolean }) {
  const z = getZone(id);
  const wrap = row ? 'no-scrollbar -mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1' : `grid gap-2 ${tab === 'layout' || tab === 'blend' ? 'grid-cols-3' : 'grid-cols-2'}`;
  const item = row ? 'w-[31vw] max-w-[150px] shrink-0 snap-start' : '';
  if (tab === 'dims')
    return (
      <div className={row ? 'space-y-1.5' : 'space-y-5'}>
        {zoneDims(z, c.layout).map((d) => {
          const v = c.dims[d.key];
          const set = (n: number) => onDim(d.key, Math.min(d.max, Math.max(d.min, n)));
          return (
            <div key={d.key} className={row ? 'flex items-center gap-3' : ''}>
              <div className={row ? 'w-[92px] shrink-0' : 'flex items-baseline justify-between'}>
                <label htmlFor={`dim-${id}-${d.key}`} className={`${label} ${row ? 'block leading-tight' : ''}`}>{d.label}</label>
                <output className={`font-display leading-none ${row ? 'text-xl' : 'text-2xl'}`}>{dimText(d, v)}</output>
              </div>
              <div className={`flex items-center ${row ? 'min-w-0 flex-1 gap-2' : 'mt-1.5 gap-3'}`}>
                <button type="button" onClick={() => set(v - d.step)} disabled={v <= d.min} aria-label={`Less ${d.label.toLowerCase()}`} className="studio-step"><Minus size={16} /></button>
                <input
                  id={`dim-${id}-${d.key}`}
                  type="range" min={d.min} max={d.max} step={d.step} value={v}
                  aria-valuetext={dimText(d, v)}
                  onChange={(e) => set(Number(e.target.value))}
                  className="studio-range"
                  style={{ '--at': `${((v - d.min) / (d.max - d.min)) * 100}%` } as React.CSSProperties}
                />
                <button type="button" onClick={() => set(v + d.step)} disabled={v >= d.max} aria-label={`More ${d.label.toLowerCase()}`} className="studio-step"><Plus size={16} /></button>
              </div>
            </div>
          );
        })}
      </div>
    );
  if (tab === 'layout')
    return (
      <div className={wrap}>
        {z.layouts.map((o) => (
          <button key={o.id} type="button" aria-pressed={c.layout === o.id} title={o.detail} onClick={() => onChange({ layout: o.id })} className={`${chip(c.layout === o.id)} ${item} p-2.5`}>
            <span className="block h-14 text-[#1b1c1d]"><PlanGlyph zone={id} choice={{ ...c, layout: o.id }} /></span>
            <span className="mt-2 block text-[13px] font-semibold leading-tight">{o.name}</span>
          </button>
        ))}
      </div>
    );
  if (tab === 'pattern')
    return (
      <div className={wrap}>
        {z.patterns.map((o: Option) => (
          <button key={o.id} type="button" aria-pressed={c.pattern === o.id} onClick={() => onChange({ pattern: o.id })} className={`${chip(c.pattern === o.id)} ${item} p-1.5`}>
            <StoneSample blend={c.blend} pattern={o.id} span={o.id === 'slab' || o.id === 'flagstone' || o.id === 'french' ? 1.9 : 1.05} className={row ? 'h-14' : 'h-[68px]'} />
            <span className="block px-1 pb-0.5 pt-1.5 text-[13px] font-semibold leading-tight">{o.name}</span>
            {!row && <span className="block px-1 pb-1 text-[13px] leading-snug text-[#6b655b]">{o.detail}</span>}
          </button>
        ))}
      </div>
    );
  const list = tab === 'blend' ? z.blends : z.borders;
  const value = tab === 'blend' ? c.blend : c.border;
  const loose = id === 'walkway' && c.layout === 'stepping';
  return (
    <div className={wrap}>
      {list.map((b) => (
        <button key={b} type="button" aria-pressed={value === b} onClick={() => onChange(tab === 'blend' ? { blend: b } : { border: b })} className={`${chip(value === b)} ${item} p-1.5`}>
          {b === 'none'
            ? <StoneSample blend={c.blend} pattern={c.pattern} className="h-12" />
            : tab === 'border'
              ? <StoneSample blend={c.blend} pattern={c.pattern} border={b} span={0.8} className="h-12" />
              : <StoneSample blend={b} pattern={loose ? 'flagstone' : c.pattern} span={1.2} className="h-14" />}
          <span className="block px-1 pb-0.5 pt-1.5 text-[13px] font-semibold leading-tight">{b === 'none' ? 'No border' : BLENDS[b].name}</span>
        </button>
      ))}
    </div>
  );
}

const Facts = ({ q }: { q?: Quantity }) => {
  if (!q) return null;
  const f = [
    q.paving && [`${q.paving.toLocaleString('en-US')} sq ft`, 'paved surface'],
    q.face && [`${q.face.toLocaleString('en-US')} sq ft`, 'wall face'],
    q.courses && [`${q.courses}`, 'courses'],
    q.steps && [`${q.steps}`, q.steps === 1 ? 'step' : 'steps'],
    [`${q.stones.toLocaleString('en-US')}`, 'stones in this model'],
  ].filter(Boolean) as [string, string][];
  return (
    <dl className="flex flex-wrap gap-x-6 gap-y-2 border-y border-[#cfc6b6] py-3">
      {f.slice(0, 4).map(([v, k]) => (
        <div key={k}>
          <dd className="font-display text-xl leading-none">{v}</dd>
          <dt className="mt-1 text-[13px] text-[#6b655b]">{k}</dt>
        </div>
      ))}
    </dl>
  );
};

const Switch = ({ on, onClick, name }: { on: boolean; onClick: () => void; name: string }) => (
  <button type="button" role="switch" aria-checked={on} aria-label={`Show ${name.toLowerCase()} in the yard`} onClick={onClick} className={`relative h-6 w-11 shrink-0 transition-colors ${on ? 'bg-[#1b1c1d]' : 'bg-[#cfc6b6]'}`}>
    <span className={`absolute left-0.5 top-0.5 h-5 w-5 bg-white transition-transform ${on ? 'translate-x-5' : ''}`} />
  </button>
);

/** Picks what goes into the estimate, so a visitor who only wants a wall does not send six areas. */
function EstimateSheet({ design, touched, onClose, onSend }: { design: Design; touched: ZoneId[]; onClose: () => void; onSend: (ids: ZoneId[]) => void }) {
  const list = ZONES.filter((z) => design.zones[z.id].on);
  const [ids, setIds] = useState<ZoneId[]>(() => touched.filter((t) => design.zones[t].on));
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    box.current?.focus();
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [onClose]);
  return (
    <div className="absolute inset-0 z-40 flex items-end justify-center bg-[#1b1c1d]/60 sm:items-center" onClick={onClose}>
      <div ref={box} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="est-title" onClick={(e) => e.stopPropagation()} className="w-full max-w-lg bg-[#f1ece2] p-6 text-[#1b1c1d] outline-none sm:p-8">
        <h3 id="est-title" className="font-display text-3xl uppercase leading-none">What should we quote?</h3>
        <p className="mt-2 text-[15px] leading-relaxed text-[#4c4842]">Pick the parts you want built. We fill in the estimate form with the shape, stone and sizes you chose. You can edit all of it before you send.</p>
        <ul className="mt-5 grid gap-2 sm:grid-cols-2">
          {list.map((z) => {
            const on = ids.includes(z.id);
            return (
              <li key={z.id}>
                <button type="button" aria-pressed={on} onClick={() => setIds((s) => (on ? s.filter((q) => q !== z.id) : [...s, z.id]))} className={`${chip(on)} flex w-full items-center gap-3 p-2`}>
                  <StoneSample blend={design.zones[z.id].blend} pattern={design.zones[z.id].pattern} span={0.8} className="h-10 w-12 shrink-0" />
                  <span className="flex-1 text-[15px] font-semibold">{z.name}</span>
                  <span className={`mr-1 flex h-5 w-5 items-center justify-center border ${on ? 'border-[#1b1c1d] bg-[#1b1c1d] text-white' : 'border-[#8d8578]'}`}>{on && <Check size={13} strokeWidth={3} />}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <div className="mt-6 flex items-center gap-4">
          <button type="button" disabled={!ids.length} onClick={() => onSend(ids)} className="inline-flex flex-1 items-center justify-center gap-2 bg-brand-gold px-5 py-4 font-bold transition-colors hover:bg-[#1b1c1d] hover:text-white disabled:opacity-40">
            Continue to the estimate form <ArrowRight size={17} />
          </button>
          <button type="button" onClick={onClose} className="px-2 py-3 font-semibold underline-offset-4 hover:underline">Back</button>
        </div>
      </div>
    </div>
  );
}

const YardStudio: React.FC<{ onActive?: (open: boolean) => void }> = ({ onActive }) => {
  const navigate = useNavigate();
  const [design, setDesign] = useState<Design>(() => decodeDesign(new URLSearchParams(window.location.search).get('design')) ?? DEFAULT_DESIGN);
  const [active, setActive] = useState<ZoneId | null>(null);
  const [mode, setMode] = useState<ViewMode>('orbit');
  const [night, setNight] = useState(false);
  const [touched, setTouched] = useState<ZoneId[]>([]);
  const [quantities, setQuantities] = useState<Quantities>({});
  const [tab, setTab] = useState<Tab>('dims');
  const [asking, setAsking] = useState(false);
  const [copied, setCopied] = useState(false);
  const [ready, setReady] = useState(false);
  const [compiled, setCompiled] = useState(false);
  const [busy, setBusy] = useState(false);
  const onReady = useCallback(() => setCompiled(true), []);
  const onDrawn = useCallback(() => { setReady(true); setBusy(false); }, []);
  // New lights mean new shaders: they compile while the current picture stays up, then the light changes.
  const toggleLight = () => { setBusy(true); setNight((n) => !n); };
  const [visible, setVisible] = useState(true);
  const [webgl] = useState(hasWebGL);
  // Slower graphics chips get fewer pixels rather than fewer frames.
  const [sharp, setSharp] = useState(1);
  const [quality] = useState<'high' | 'low'>(() => (window.matchMedia('(min-width: 1024px) and (pointer: fine)').matches ? 'high' : 'low'));
  const [still] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const snapshot = useRef<(() => Shots | undefined) | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLElement>(null);

  // no rendering while the 3D view is scrolled away
  useEffect(() => {
    if (!root.current) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(root.current);
    return () => io.disconnect();
  }, []);
  useEffect(() => () => void (document.body.style.cursor = ''), []);

  const open = useCallback((id: ZoneId | null) => {
    setActive(id);
    setMode('orbit');
    setTab('dims');
    onActive?.(!!id);
    panel.current?.scrollTo({ top: 0 });
  }, [onActive]);

  const edit = useCallback((id: ZoneId, fn: (c: ZoneChoice) => ZoneChoice) => {
    setDesign((d) => ({ ...d, zones: { ...d.zones, [id]: fn(d.zones[id]) } }));
    setTouched((t) => (t.includes(id) ? t : [...t, id]));
  }, []);
  const onDim = useCallback((id: ZoneId, key: string, v: number) => edit(id, (c) => ({ ...c, dims: { ...c.dims, [key]: v } })), [edit]);
  const report = useCallback((id: ZoneId, q: Quantity) => setQuantities((s) => ({ ...s, [id]: q })), []);

  const styleId = useMemo(() => {
    const code = encodeDesign(design);
    return STYLES.find((s) => encodeDesign(s.design) === code)?.id;
  }, [design]);

  const share = async () => {
    const url = `${window.location.origin}/design-your-yard?design=${encodeDesign(design)}`;
    window.history.replaceState(window.history.state, '', url);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch { /* the address bar now holds the link */ }
  };

  const send = (ids: ZoneId[]) => {
    const zones = Object.fromEntries(ZONES.map((z) => [z.id, { ...design.zones[z.id], on: ids.includes(z.id) }])) as Design['zones'];
    const types = [...new Set(ids.map((i) => getZone(i).quoteId))];
    const shots = snapshot.current?.();
    saveHandoff({
      code: encodeDesign(design),
      summary: designSummary({ ...design, zones }, quantities),
      quoteId: types.length === 1 ? types[0] : 'other',
      image: shots?.overview,
      detail: shots?.detail,
    });
    navigate('/quote');
  };

  if (!webgl)
    return (
      <div className="flex h-full items-center justify-center bg-[#1b1c1d] p-8 text-center text-white/80">
        <p>
          Your browser can’t display the 3D studio. Try a recent version of Chrome, Safari or Edge, or{' '}
          <Link to="/quote" className="text-brand-gold underline">tell us about your project</Link>.
        </p>
      </div>
    );

  const zone = active ? getZone(active) : null;
  const c = active ? design.zones[active] : null;
  const editor = active && c ? { id: active, c, onChange: (p: Partial<ZoneChoice>) => edit(active, (z) => ({ ...z, ...p })), onDim: (k: string, v: number) => onDim(active, k, v) } : null;
  const tabs = active && c ? tabsFor(active, c) : [];
  const tabOn = tabs.includes(tab) ? tab : tabs[0];
  const on = ZONES.filter((z) => design.zones[z.id].on).length;

  const styles = (
    <div className="grid grid-cols-4 gap-px bg-[#cfc6b6] p-px">
      {STYLES.map((s) => (
        <button key={s.id} type="button" aria-pressed={styleId === s.id} onClick={() => setDesign(s.design)} className={`px-1.5 py-2.5 text-[13px] font-semibold leading-tight transition-colors ${styleId === s.id ? 'bg-[#1b1c1d] text-white' : 'bg-[#f1ece2] hover:bg-white'}`}>{s.name}</button>
      ))}
    </div>
  );
  const cta = (
    <button type="button" onClick={() => setAsking(true)} disabled={!on} className="flex w-full items-center justify-between bg-brand-gold px-5 py-4 text-left font-bold text-[#1b1c1d] transition-colors hover:bg-[#1b1c1d] hover:text-white disabled:opacity-40">
      Get an estimate for this design <ArrowRight size={18} />
    </button>
  );

  return (
    <div ref={root} className="relative flex h-full flex-col bg-[#1b1c1d] text-[#1b1c1d] side:flex-row">
      {/* ---- 3D view ---- */}
      <div data-lenis-prevent className="relative min-h-0 flex-1 touch-none overflow-hidden">
        <Canvas
          shadows="percentage"
          frameloop={visible && compiled ? 'always' : 'never'}
          dpr={Math.min(window.devicePixelRatio, quality === 'high' ? 1.5 : 1.4) * sharp}
          camera={{ fov: 38, near: 0.3, far: 600, position: [44, 38, -52] }}
          gl={{ antialias: quality === 'low', powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 0.92 }}
        >
          <Suspense fallback={null}>
            <PerformanceMonitor bounds={() => [28, 50]} flipflops={2} onDecline={() => setSharp((s) => Math.max(0.6, s - 0.2))} onIncline={() => setSharp((s) => Math.min(1, s + 0.1))} />
            <YardLoader design={design} active={active} mode={mode} onSelect={open} onDim={onDim} report={report} quality={quality} night={night} still={still} snapshot={snapshot} onReady={onReady} onDrawn={onDrawn} />
          </Suspense>
        </Canvas>
        <Loader done={ready} />

        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[16] flex flex-wrap items-end justify-between gap-1.5 p-2 min-[360px]:p-3 sm:p-5">
          <div className="pointer-events-auto flex bg-[#1b1c1d]/85 p-1 text-[13px] font-semibold text-white" role="group" aria-label="Camera view">
            {([['orbit', 'Overview'], ['eye', 'Eye level'], ['plan', 'From above']] as [ViewMode, string][])
              .filter(([m]) => active || m !== 'eye')
              .map(([m, n]) => (
                <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)} className={`min-h-[36px] px-2 transition-colors min-[360px]:px-2.5 sm:px-3 ${mode === m ? 'bg-white text-[#1b1c1d]' : 'hover:bg-white/15'}`}>{n}</button>
              ))}
          </div>
          <div className="pointer-events-auto flex gap-1 bg-[#1b1c1d]/85 p-1 text-[13px] font-semibold text-white">
            <button type="button" onClick={toggleLight} aria-pressed={night} disabled={busy} className="flex disabled:animate-pulse items-center gap-2 px-3 py-2 transition-colors hover:bg-white/15">
              {night ? <Sun size={16} /> : <Moon size={16} />} <span className={active ? 'sr-only sm:not-sr-only' : 'max-[379px]:sr-only'}>{night ? 'Day' : 'Evening'}</span>
            </button>
            <button type="button" onClick={share} aria-label="Copy a link to this design" className="flex items-center gap-2 px-3 py-2 transition-colors hover:bg-white/15">
              {copied ? <Check size={16} /> : <Link2 size={16} />} <span className="hidden sm:inline">{copied ? 'Link copied' : 'Copy link'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* ---- desktop panel ---- */}
      <aside ref={panel} data-lenis-prevent className="hidden w-[min(404px,46vw)] shrink-0 flex-col overflow-y-auto bg-[#f1ece2] side:flex">
        {zone && c && editor ? (
          <div key={zone.id} className="studio-in flex-1 px-6 pb-8 pt-5">
            <button type="button" onClick={() => open(null)} className="-ml-1 inline-flex items-center gap-1.5 py-2 text-sm font-semibold text-[#6b655b] hover:text-[#1b1c1d]"><ArrowLeft size={16} /> Whole property</button>
            <div className="mt-1 flex items-center justify-between gap-3">
              <h2 className="font-display text-4xl uppercase leading-none">{zone.name}</h2>
              <Switch on={c.on} name={zone.name} onClick={() => edit(zone.id, (q) => ({ ...q, on: !q.on }))} />
            </div>
            <p className="mb-5 mt-3 text-[15px] leading-relaxed text-[#4c4842]">{zone.blurb}</p>
            {c.on ? (
              <>
                <Facts q={quantities[zone.id]} />
                {tabs.map((t) => (
                  <section key={t} className="mt-6">
                    <h3 className="mb-2.5 font-display text-xl uppercase leading-none">{t === 'pattern' ? zone.patternLabel : TABS[t]}</h3>
                    <Choices {...editor} tab={t} />
                    {t === 'dims' && <p className="mt-3 text-[13px] leading-snug text-[#6b655b]">You can also drag the gold handles in the yard.</p>}
                  </section>
                ))}
                {active === 'wall' && c.dims.height >= 4 && (
                  <p className="mt-6 border-l-4 border-[#9c4a2c] pl-4 text-sm leading-relaxed text-[#4c4842]">Taller walls usually need engineering and a permit. The rule depends on your city or county, and we check it during the site visit.</p>
                )}
                <button type="button" onClick={() => edit(zone.id, () => DEFAULT_DESIGN.zones[zone.id])} className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#6b655b] hover:text-[#1b1c1d]"><RotateCcw size={15} /> Start this area over</button>
              </>
            ) : (
              <p className="border-y border-[#cfc6b6] py-5 text-[15px]">This area is out of the yard. Switch it on to design it.</p>
            )}
          </div>
        ) : (
          <div key="all" className="studio-in flex-1 px-6 pb-8 pt-7">
            <h2 className="font-display text-4xl uppercase leading-none">Your project</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#4c4842]">Open an area to change its shape, stone and size. Switch off what you don’t need.</p>
            <h3 className="mb-2.5 mt-6 font-display text-xl uppercase leading-none">Start from a style</h3>
            {styles}
            <ul className="mt-6 border-t border-[#cfc6b6]">
              {ZONES.map((z) => {
                const q = design.zones[z.id];
                return (
                  <li key={z.id} className="flex items-center gap-3 border-b border-[#cfc6b6]">
                    <button type="button" onClick={() => open(z.id)} className={`group flex min-w-0 flex-1 items-center gap-3.5 py-2.5 text-left ${q.on ? '' : 'opacity-50'}`}>
                      <StoneSample blend={q.blend} pattern={q.pattern} span={0.9} className="h-12 w-16 shrink-0" />
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold leading-tight group-hover:underline group-hover:underline-offset-4">{z.name}</span>
                        <span className="mt-0.5 block truncate text-[13px] text-[#6b655b]">{optionOf(z.layouts, q.layout).name}, {BLENDS[q.blend].name.toLowerCase()}</span>
                      </span>
                    </button>
                    <Switch on={q.on} name={z.name} onClick={() => edit(z.id, (v) => ({ ...v, on: !v.on }))} />
                  </li>
                );
              })}
            </ul>
            <h3 className="mb-2.5 mt-6 font-display text-xl uppercase leading-none">House</h3>
            <div className="grid grid-cols-3 gap-2">
              {HOUSES.map((h) => (
                <button key={h.id} type="button" aria-pressed={design.house === h.id} onClick={() => setDesign((d) => ({ ...d, house: h.id }))} className={`${chip(design.house === h.id)} p-1.5`}>
                  <span className="block h-7 border border-black/10" style={{ background: h.swatch }} />
                  <span className="block px-0.5 pt-1.5 text-[13px] font-semibold leading-tight">{h.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="sticky bottom-0 bg-[#f1ece2] p-4 shadow-[0_-1px_0_#cfc6b6]">{cta}</div>
      </aside>

      {/* ---- phone and tablet dock: the view stays visible above it ---- */}
      <div className="shrink-0 bg-[#f1ece2] px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 side:hidden">
        {zone && c && editor ? (
          <>
            <div className="flex items-center gap-3">
              <button type="button" onClick={() => open(null)} aria-label="Back to the whole property" className="-ml-1 flex h-10 w-10 items-center justify-center"><ArrowLeft size={20} /></button>
              <div className="min-w-0 flex-1">
                <h2 className="truncate font-display text-2xl uppercase leading-none">{zone.name}</h2>
                {c.on && quantities[zone.id] && <p className="mt-0.5 text-[13px] text-[#6b655b]">{[quantities[zone.id]!.paving && `${quantities[zone.id]!.paving} sq ft`, quantities[zone.id]!.face && `${quantities[zone.id]!.face} sq ft of face`, quantities[zone.id]!.courses && `${quantities[zone.id]!.courses} courses`].filter(Boolean).join(', ')}</p>}
              </div>
              <Switch on={c.on} name={zone.name} onClick={() => edit(zone.id, (q) => ({ ...q, on: !q.on }))} />
            </div>
            <div className="mt-2 flex border-b border-[#cfc6b6]" role="tablist">
              {tabs.map((t) => (
                <button key={t} type="button" role="tab" aria-selected={tabOn === t} onClick={() => setTab(t)} className={`-mb-px flex-1 border-b-2 py-2.5 text-sm font-semibold ${tabOn === t ? 'border-[#1b1c1d]' : 'border-transparent text-[#6b655b]'}`}>{TABS[t]}</button>
              ))}
            </div>
            <div className="mt-3 h-[132px] overflow-y-auto" data-lenis-prevent><Choices {...editor} tab={tabOn} row /></div>
          </>
        ) : (
          <>
            {styles}
            <div className="no-scrollbar -mx-4 my-3 flex gap-2 overflow-x-auto px-4">
              {ZONES.map((z) => {
                const q = design.zones[z.id];
                return (
                  <button key={z.id} type="button" onClick={() => open(z.id)} className={`${chip(false)} w-[108px] shrink-0 p-1.5 ${q.on ? '' : 'opacity-50'}`}>
                    <StoneSample blend={q.blend} pattern={q.pattern} span={0.9} className="h-12" />
                    <span className="block truncate px-0.5 pt-1.5 text-[13px] font-semibold">{z.name}</span>
                  </button>
                );
              })}
            </div>
          </>
        )}
        {cta}
      </div>

      {asking && <EstimateSheet design={design} touched={touched.length ? touched : active ? [active] : []} onClose={() => setAsking(false)} onSend={send} />}
    </div>
  );
};

export default YardStudio;
