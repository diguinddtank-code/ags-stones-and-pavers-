import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';

/**
 * A retaining wall that builds itself once it comes into view (rendered in
 * Blender, scripts/blender/wall_section.py). The page never waits for it: it
 * scrolls like any other section, and each stage can be played again by itself.
 * The video is requested about a screen ahead. Without motion, or if the browser
 * refuses to play, it is the finished wall and the full list.
 */

// `at` is where in the build (0 to 1) each stage begins. Matches the timeline in wall_section.py.
const STAGES = [
  { at: 0, title: 'Cut back to firm ground', text: 'Loose red clay comes out until the trench and the bank behind it are solid.' },
  { at: 0.055, title: 'Compacted stone base', text: 'A level pad of crushed stone. Everything above it is only as straight as this.' },
  { at: 0.17, title: 'First course, buried', text: 'The first row sits below grade so the wall cannot be pushed out at the toe.' },
  { at: 0.23, title: 'Drain pipe and clean gravel', text: 'Clay holds rain and wet clay is heavy. The pipe and gravel give that water a way out.' },
  { at: 0.39, title: 'Geogrid into the hill', text: 'On taller walls, layers of grid run back into the soil and tie the face to the slope it holds.' },
  { at: 0.6, title: 'Backfill in layers', text: 'Soil goes in a few inches at a time and is compacted before the next course is set.' },
  { at: 0.79, title: 'Cap and finish grade', text: 'Caps lock the top row, soil is graded away from the wall, and the lawn goes back.' },
];
const LAST = STAGES.length - 1;
const RATE = 0.85;

export const WallBuild: React.FC<{ heading: React.ReactNode }> = ({ heading }) => {
  const root = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const until = useRef(1);
  const started = useRef(false);
  const [live, setLive] = useState(false);
  const [src, setSrc] = useState<string>();
  const [stage, setStage] = useState(LAST);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setLive(true);
    setStage(0);
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      near.disconnect();
      setSrc(window.matchMedia('(max-width: 767px)').matches ? '/videos/wall-build-mobile.mp4' : '/videos/wall-build.mp4');
    }, { rootMargin: '100% 0px' });
    near.observe(el);
    return () => near.disconnect();
  }, []);

  const start = () => void video.current?.play().catch((e: DOMException) => { if (e.name === 'NotAllowedError') { setLive(false); setStage(LAST); } });

  useEffect(() => {
    const v = video.current;
    if (!v || !src || !live) return;
    v.muted = true; // iOS reads the property before it allows autoplay
    v.playbackRate = v.defaultPlaybackRate = RATE;
    let raf = 0;
    const tick = () => {
      const t = v.duration ? v.currentTime / v.duration : 0;
      if (bar.current) bar.current.style.transform = `scaleY(${t})`;
      if (t >= until.current - 0.004) v.pause();
      else setStage(STAGES.reduce((s, q, i) => (t >= q.at - 0.002 ? i : s), 0));
      if (!v.paused) raf = requestAnimationFrame(tick);
    };
    const onPlay = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); };
    const onEnd = () => { setDone(true); if (bar.current) bar.current.style.transform = 'none'; };
    v.addEventListener('play', onPlay);
    v.addEventListener('ended', onEnd);
    // Starts when most of the wall is on screen, rests when it leaves.
    const seen = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !v.ended && (!started.current || until.current === 1)) { started.current = true; start(); }
      else if (!e.isIntersecting) v.pause();
    }, { threshold: 0.55 });
    seen.observe(v);
    return () => { cancelAnimationFrame(raf); seen.disconnect(); v.removeEventListener('play', onPlay); v.removeEventListener('ended', onEnd); };
  }, [src, live]);

  /** Plays one stage, or the whole build again. */
  const show = (i: number | null) => {
    const v = video.current;
    if (!v || !v.duration) return;
    started.current = true;
    until.current = i === null || i === LAST ? 1 : STAGES[i + 1].at;
    v.currentTime = (i === null ? 0 : STAGES[i].at) * v.duration;
    setStage(i ?? 0);
    setDone(i !== null);
    start();
  };

  return (
    <section ref={root} className="relative overflow-hidden bg-paper text-soot">
      <div className="mx-auto grid max-w-[1560px] gap-y-6 px-5 py-14 sm:px-8 md:py-20 short:!gap-y-4 short:!py-8 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)] lg:grid-rows-[auto_1fr] lg:gap-x-10 lg:gap-y-8">
        <div className="lg:self-end">{heading}</div>
        <figure className="lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:-mr-[3vw] lg:self-center">
          <div className="relative aspect-[1200/864] wall-feather short:mx-auto short:max-w-[calc((100svh-6.5rem)*1.389)]">
            {live ? (
              <video ref={video} src={src} poster={src && '/images/wall-build/start.webp'} muted playsInline preload="auto" aria-label="Cutaway of a segmental retaining wall being built layer by layer" className="absolute inset-0 h-full w-full" />
            ) : (
              <img src="/images/wall-build/end.webp" alt="Cutaway of a finished segmental retaining wall: buried first course, drain pipe, gravel, geogrid layers, compacted backfill, cap and lawn" width={1200} height={864} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full" />
            )}
          </div>
          <figcaption className="mt-1 text-[13px] leading-snug text-slate-500 lg:pr-[3vw] lg:text-right">3D illustration of a typical block wall. Yours is planned for your slope, soil and height.</figcaption>
        </figure>
        <div className={live ? 'min-h-[25.5rem] short:!min-h-[22rem]' : ''}>
          <ol className="relative border-l border-joint">
            <span ref={bar} aria-hidden="true" className={`absolute -left-[2px] top-0 h-full w-[3px] origin-top bg-clay ${live ? 'scale-y-0' : 'hidden'}`} />
            {STAGES.map((s, i) => {
              const on = !live || i === stage;
              return (
                <li key={s.title} aria-current={live && on ? 'step' : undefined} className="pl-5">
                  <h3 className="font-display text-[1.4rem] font-bold uppercase leading-none lg:text-2xl">
                    {live ? (
                      <button type="button" onClick={() => show(i)} className={`block min-h-[40px] w-full text-left short:!min-h-[34px] uppercase transition-colors duration-200 hover:text-clay ${on ? '' : 'text-soot/60'}`}>{s.title}</button>
                    ) : <span className="block py-2">{s.title}</span>}
                  </h3>
                  <div className={`grid transition-[grid-template-rows] duration-300 ${on ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                    <p className="max-w-[46ch] overflow-hidden text-[16px] leading-relaxed text-slate-600"><span className="block pb-3">{s.text}</span></p>
                  </div>
                </li>
              );
            })}
          </ol>
          {live && (
            <button type="button" onClick={() => show(null)} className={`mt-3 inline-flex min-h-[44px] items-center gap-2 font-semibold transition-opacity hover:text-clay ${done ? '' : 'pointer-events-none opacity-0'}`} tabIndex={done ? 0 : -1} aria-hidden={!done}>
              <RotateCcw size={17} aria-hidden="true" /> Build it again
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
