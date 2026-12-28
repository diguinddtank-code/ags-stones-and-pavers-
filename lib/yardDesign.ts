/**
 * Data model of the 3D Yard Studio (/design-your-yard).
 *
 * A design is one choice set per area: shape, laying pattern, stone, border and
 * real dimensions in feet. The 3D scene builds every stone from it, the panel
 * edits it, and `designSummary` turns it into the text a visitor can carry into
 * the estimate request. Illustrative only: a starting point for a conversation,
 * never a price, a structural design or a record of a completed job.
 */

export type ZoneId = 'driveway' | 'walkway' | 'patio' | 'poolDeck' | 'firePit' | 'wall';
export type Surface = 'paver' | 'granite' | 'travertine' | 'marble' | 'split' | 'ledge' | 'cleft';

/** A stone: the photographed face it uses plus the mix of tones its pieces are drawn from. */
export interface Blend {
  id: string;
  name: string;
  detail: string;
  surface: Surface;
  /** Tones; repeat a value to make it more common in the mix. */
  tones: string[];
  /** Meters covered by one repeat of the surface map. */
  scale: number;
  roughness?: number;
}

export interface Option {
  id: string;
  name: string;
  detail: string;
}

export interface Dim {
  key: string;
  label: string;
  min: number;
  max: number;
  step: number;
  def: number;
  /** Unit shown after the value. */
  unit: 'ft' | 'steps';
  /** Only offered for these layouts. */
  only?: string[];
}

export interface Zone {
  id: ZoneId;
  name: string;
  service: string;
  servicePath: string;
  /** Value of the matching project type on the /quote form. */
  quoteId: string;
  blurb: string;
  layouts: Option[];
  patterns: Option[];
  patternLabel: string;
  blends: string[];
  borders: string[];
  dims: Dim[];
}

export const BLENDS: Record<string, Blend> = Object.fromEntries(
  (
    [
      // concrete pavers
      { id: 'charcoal', name: 'Charcoal', detail: 'Concrete paver', surface: 'paver', scale: 0.9, tones: ['#55565a', '#4a4b4f', '#606166', '#54555a'] },
      { id: 'pewter', name: 'Pewter mix', detail: 'Concrete paver', surface: 'paver', scale: 0.9, tones: ['#8e8d8a', '#7c7b79', '#9d9b97', '#6e6e6f', '#8e8d8a'] },
      { id: 'sandstone', name: 'Sand & tan mix', detail: 'Concrete paver', surface: 'paver', scale: 0.9, tones: ['#c0a582', '#ad8f6c', '#cbb596', '#a3856a', '#b89c7a'] },
      { id: 'autumn', name: 'Autumn mix', detail: 'Concrete paver', surface: 'paver', scale: 0.9, tones: ['#9a6a4e', '#7e5744', '#ab8264', '#6b5148', '#93674e'] },
      { id: 'ivory', name: 'Ivory slab', detail: 'Smooth concrete', surface: 'paver', scale: 1.4, tones: ['#d6cfc1', '#cdc5b5', '#dcd6ca'] },
      // clay + natural stone
      { id: 'clay', name: 'Red clay brick', detail: 'Fired clay', surface: 'cleft', scale: 0.7, tones: ['#96503a', '#84432f', '#a45c43', '#743c2e', '#98533d'] },
      { id: 'bluestone', name: 'Bluestone', detail: 'Natural cleft stone', surface: 'cleft', scale: 1.7, tones: ['#6f7880', '#7a828a', '#646d74', '#80827e', '#6b7276'] },
      { id: 'crabOrchard', name: 'Tennessee flagstone', detail: 'Natural sandstone', surface: 'cleft', scale: 1.7, tones: ['#b89873', '#a98463', '#c2a988', '#9b8470', '#b59a7c'] },
      { id: 'travertine', name: 'Ivory travertine', detail: 'Natural stone', surface: 'travertine', scale: 1.1, tones: ['#dccdb2', '#d2bf9f', '#e4d8c2', '#cdb997', '#dccdb2'] },
      { id: 'walnutTravertine', name: 'Walnut travertine', detail: 'Natural stone', surface: 'travertine', scale: 1.1, tones: ['#b3987a', '#a58a6c', '#c0a88b', '#9a8065'] },
      { id: 'granite', name: 'Gray granite', detail: 'Natural sett', surface: 'granite', scale: 0.6, tones: ['#9c9c9b', '#8a8b8c', '#aaa9a6', '#7e8082'] },
      // wall stone
      { id: 'wallGray', name: 'Weathered gray', detail: 'Split-face block', surface: 'split', scale: 0.8, tones: ['#9b9890', '#8a8780', '#aba79d', '#7b7973'] },
      { id: 'wallTan', name: 'Georgia tan', detail: 'Split-face block', surface: 'split', scale: 0.8, tones: ['#b79f80', '#a68c6c', '#c4b093', '#96806a'] },
      { id: 'wallCharcoal', name: 'Slate charcoal', detail: 'Split-face block', surface: 'split', scale: 0.8, tones: ['#606264', '#54575a', '#6d6f70', '#4b4e52'] },
      { id: 'fieldstone', name: 'Appalachian fieldstone', detail: 'Natural stone', surface: 'ledge', scale: 0.9, tones: ['#8f8a80', '#a08c72', '#74726d', '#b09f86', '#7f6f5f', '#98948b'] },
      { id: 'limestone', name: 'Buff limestone', detail: 'Natural stone', surface: 'cleft', scale: 1.2, tones: ['#cbbb9d', '#bdaa89', '#d6c9b0', '#b09c7e'] },
    ] as Blend[]
  ).map((b) => [b.id, b])
);

const P = {
  herringbone: { id: 'herringbone', name: 'Herringbone', detail: '4 × 8 in, locks under tires' },
  running: { id: 'running', name: 'Running bond', detail: '4 × 8 in, classic brick lines' },
  ashlar: { id: 'ashlar', name: 'Random ashlar', detail: 'Three sizes, no long joints' },
  french: { id: 'french', name: 'French pattern', detail: 'Four sizes, 8 to 24 in' },
  slab: { id: 'slab', name: 'Large slab', detail: '24 × 36 in, tight joints' },
  flagstone: { id: 'flagstone', name: 'Irregular flagstone', detail: 'Hand-fitted, every joint cut' },
  basket: { id: 'basket', name: 'Basketweave', detail: 'Paired 4 × 8 in' },
  cobble: { id: 'cobble', name: 'Cobble sett', detail: 'Tumbled, rounded edges' },
} satisfies Record<string, Option>;

export const ZONES: Zone[] = [
  {
    id: 'driveway',
    name: 'Driveway',
    service: 'Driveway pavers',
    servicePath: '/service/driveway-pavers',
    quoteId: 'driveway',
    blurb: 'Interlocking pavers on a compacted base built for vehicle loads, held in by a contrasting border.',
    layouts: [
      { id: 'curved', name: 'Curved sweep', detail: 'Soft S-curve that opens at the street' },
      { id: 'straight', name: 'Straight run', detail: 'Direct line to the garage' },
      { id: 'motorCourt', name: 'Motor court', detail: 'Round court with a planted island' },
    ],
    patternLabel: 'Laying pattern',
    patterns: [P.herringbone, P.ashlar, P.running, P.cobble],
    blends: ['pewter', 'charcoal', 'sandstone', 'autumn', 'granite', 'clay'],
    borders: ['charcoal', 'granite', 'sandstone', 'none'],
    dims: [
      { key: 'width', label: 'Width', min: 12, max: 24, step: 1, def: 20, unit: 'ft', only: ['curved', 'straight'] },
      { key: 'court', label: 'Court diameter', min: 32, max: 44, step: 1, def: 40, unit: 'ft', only: ['motorCourt'] },
    ],
  },
  {
    id: 'walkway',
    name: 'Front walkway',
    service: 'Paver walkways',
    servicePath: '/service/outdoor-patio-builders',
    quoteId: 'patio',
    blurb: 'The path from the street to the front door, with low lighting and planting along the way.',
    layouts: [
      { id: 'curved', name: 'Meandering', detail: 'A relaxed curve through the lawn' },
      { id: 'straight', name: 'Formal', detail: 'Centered on the front door' },
      { id: 'stepping', name: 'Stepping stones', detail: 'Natural slabs set in grass' },
    ],
    patternLabel: 'Laying pattern',
    patterns: [P.flagstone, P.running, P.basket, P.ashlar],
    blends: ['bluestone', 'crabOrchard', 'clay', 'pewter', 'travertine'],
    borders: ['none', 'clay', 'charcoal', 'granite'],
    dims: [{ key: 'width', label: 'Width', min: 3, max: 7, step: 0.5, def: 5, unit: 'ft', only: ['curved', 'straight'] }],
  },
  {
    id: 'patio',
    name: 'Back patio',
    service: 'Patio installation',
    servicePath: '/service/outdoor-patio-builders',
    quoteId: 'patio',
    blurb: 'Room to dine and lounge off the back of the house, stepping down to the lawn.',
    layouts: [
      { id: 'curvedTerrace', name: 'Raised terrace', detail: 'Curved edge, seat walls, wide steps' },
      { id: 'pergola', name: 'Pergola patio', detail: 'On grade, under a timber frame' },
      { id: 'deck', name: 'Deck + landing', detail: 'Wood deck down to a paver landing' },
    ],
    patternLabel: 'Laying pattern',
    patterns: [P.french, P.slab, P.herringbone, P.flagstone],
    blends: ['travertine', 'ivory', 'bluestone', 'crabOrchard', 'sandstone', 'clay'],
    borders: ['walnutTravertine', 'charcoal', 'clay', 'none'],
    dims: [
      { key: 'width', label: 'Width', min: 16, max: 42, step: 1, def: 38, unit: 'ft' },
      { key: 'depth', label: 'Depth', min: 10, max: 24, step: 1, def: 22, unit: 'ft' },
      { key: 'rise', label: 'Steps up', min: 1, max: 4, step: 1, def: 3, unit: 'steps', only: ['curvedTerrace'] },
    ],
  },
  {
    id: 'poolDeck',
    name: 'Pool deck',
    service: 'Pool deck pavers',
    servicePath: '/service/pool-deck-pavers',
    quoteId: 'pool',
    blurb: 'Bullnose coping set around the water, then room to walk and lounge.',
    layouts: [
      { id: 'freeform', name: 'Freeform', detail: 'Soft lagoon outline' },
      { id: 'roman', name: 'Roman end', detail: 'Rectangle with rounded ends' },
      { id: 'rectangle', name: 'Rectangle', detail: 'Straight, square corners' },
    ],
    patternLabel: 'Laying pattern',
    patterns: [P.french, P.slab, P.flagstone, P.ashlar],
    blends: ['travertine', 'walnutTravertine', 'ivory', 'bluestone', 'sandstone', 'crabOrchard'],
    borders: ['none', 'walnutTravertine', 'charcoal'],
    dims: [
      { key: 'length', label: 'Pool length', min: 22, max: 40, step: 1, def: 32, unit: 'ft' },
      { key: 'width', label: 'Pool width', min: 10, max: 18, step: 1, def: 15, unit: 'ft' },
      { key: 'deck', label: 'Deck around it', min: 4, max: 10, step: 1, def: 7, unit: 'ft' },
    ],
  },
  {
    id: 'firePit',
    name: 'Fire & kitchen',
    service: 'Fire features & outdoor kitchens',
    servicePath: '/service/masonry-fireplaces',
    quoteId: 'fire',
    blurb: 'A place to gather on cool Georgia evenings: a fire pit, a stone fireplace or a full grill island.',
    layouts: [
      { id: 'pitSeatWall', name: 'Fire pit', detail: 'Round patio inside a seat wall' },
      { id: 'fireplace', name: 'Fireplace', detail: 'Masonry chimney and raised hearth' },
      { id: 'kitchen', name: 'Kitchen', detail: 'L-shaped grill island, stone counter' },
    ],
    patternLabel: 'Laying pattern',
    patterns: [P.flagstone, P.herringbone, P.french, P.cobble],
    blends: ['crabOrchard', 'bluestone', 'clay', 'pewter', 'granite'],
    borders: ['charcoal', 'clay', 'granite', 'none'],
    dims: [{ key: 'size', label: 'Patio size', min: 14, max: 28, step: 1, def: 24, unit: 'ft' }],
  },
  {
    id: 'wall',
    name: 'Retaining wall',
    service: 'Retaining walls',
    servicePath: '/service/retaining-wall-installation',
    quoteId: 'retaining',
    blurb: 'Holds the upper lawn and turns a slope into level yard. Each course steps back into the hill.',
    layouts: [
      { id: 'curved', name: 'Sweeping curve', detail: 'One wall that follows the grade' },
      { id: 'terraced', name: 'Two terraces', detail: 'Shorter walls with a planting bed' },
      { id: 'stairs', name: 'Wall with stairs', detail: 'Built-in steps to the upper lawn' },
    ],
    patternLabel: 'Block',
    patterns: [
      { id: 'segmental', name: 'Split-face block', detail: '6 × 18 in, running bond' },
      { id: 'mosaic', name: 'Modular mix', detail: 'Three sizes, mosaic face' },
      { id: 'ledgestone', name: 'Dry-stack stone', detail: 'Thin natural courses' },
      { id: 'smooth', name: 'Smooth block', detail: '8 × 36 in, clean lines' },
    ],
    blends: ['wallTan', 'wallGray', 'wallCharcoal', 'fieldstone', 'limestone'],
    borders: [],
    dims: [
      { key: 'height', label: 'Height', min: 2, max: 8, step: 0.5, def: 4.5, unit: 'ft' },
      { key: 'length', label: 'Length', min: 30, max: 120, step: 2, def: 84, unit: 'ft' },
    ],
  },
];

export interface ZoneChoice {
  /** Part of the visitor's project. */
  on: boolean;
  layout: string;
  pattern: string;
  blend: string;
  border: string;
  dims: Record<string, number>;
}
export type HouseId = 'white' | 'brick' | 'sage';
export interface Design {
  house: HouseId;
  zones: Record<ZoneId, ZoneChoice>;
}

export const HOUSES: { id: HouseId; name: string; swatch: string }[] = [
  { id: 'white', name: 'White board & batten', swatch: '#efece4' },
  { id: 'brick', name: 'Red brick', swatch: '#84483a' },
  { id: 'sage', name: 'Sage siding', swatch: '#87917f' },
];

export const getZone = (id: ZoneId) => ZONES.find((z) => z.id === id)!;
export const zoneDims = (z: Zone, layout: string) => z.dims.filter((d) => !d.only || d.only.includes(layout));
export const optionOf = (list: Option[], id: string) => list.find((o) => o.id === id) ?? list[0];

const base = (id: ZoneId, patch: Partial<ZoneChoice> = {}): ZoneChoice => {
  const z = getZone(id);
  return {
    on: true,
    layout: z.layouts[0].id,
    pattern: z.patterns[0].id,
    blend: z.blends[0],
    border: z.borders[0] ?? 'none',
    ...patch,
    dims: { ...Object.fromEntries(z.dims.map((d) => [d.key, d.def])), ...patch.dims },
  };
};

export const DEFAULT_DESIGN: Design = {
  house: 'white',
  zones: {
    driveway: base('driveway'),
    walkway: base('walkway'),
    patio: base('patio'),
    poolDeck: base('poolDeck'),
    firePit: base('firePit'),
    wall: base('wall'),
  },
};

/** One-click starting points that set every area at once. */
export const STYLES: { id: string; name: string; design: Design }[] = [
  { id: 'resort', name: 'Resort', design: DEFAULT_DESIGN },
  {
    id: 'modern',
    name: 'Modern',
    design: {
      house: 'white',
      zones: {
        driveway: base('driveway', { layout: 'straight', pattern: 'ashlar', blend: 'charcoal', border: 'none' }),
        walkway: base('walkway', { layout: 'straight', pattern: 'ashlar', blend: 'pewter', border: 'charcoal' }),
        patio: base('patio', { layout: 'pergola', pattern: 'slab', blend: 'ivory', border: 'charcoal' }),
        poolDeck: base('poolDeck', { layout: 'rectangle', pattern: 'slab', blend: 'ivory', border: 'none' }),
        firePit: base('firePit', { layout: 'kitchen', pattern: 'french', blend: 'pewter', border: 'charcoal' }),
        wall: base('wall', { layout: 'stairs', pattern: 'smooth', blend: 'wallCharcoal' }),
      },
    },
  },
  {
    id: 'southern',
    name: 'Classic Southern',
    design: {
      house: 'brick',
      zones: {
        driveway: base('driveway', { layout: 'motorCourt', pattern: 'herringbone', blend: 'sandstone', border: 'charcoal' }),
        walkway: base('walkway', { layout: 'straight', pattern: 'basket', blend: 'clay', border: 'clay' }),
        patio: base('patio', { layout: 'deck', pattern: 'herringbone', blend: 'clay', border: 'charcoal' }),
        poolDeck: base('poolDeck', { layout: 'roman', blend: 'walnutTravertine' }),
        firePit: base('firePit', { layout: 'fireplace', pattern: 'herringbone', blend: 'clay', border: 'charcoal' }),
        wall: base('wall', { layout: 'terraced', pattern: 'mosaic', blend: 'wallGray', dims: { height: 5, length: 84 } }),
      },
    },
  },
  {
    id: 'natural',
    name: 'Natural Stone',
    design: {
      house: 'sage',
      zones: {
        driveway: base('driveway', { pattern: 'cobble', blend: 'granite', border: 'granite' }),
        walkway: base('walkway', { layout: 'stepping', blend: 'crabOrchard' }),
        patio: base('patio', { pattern: 'flagstone', blend: 'bluestone', border: 'none' }),
        poolDeck: base('poolDeck', { pattern: 'flagstone', blend: 'crabOrchard' }),
        firePit: base('firePit', { pattern: 'flagstone', blend: 'crabOrchard', border: 'none' }),
        wall: base('wall', { pattern: 'ledgestone', blend: 'fieldstone' }),
      },
    },
  },
];

/* ---------------- quantities reported by the scene ---------------- */

export interface Quantity {
  /** Paved surface, square feet. */
  paving?: number;
  /** Exposed wall face, square feet. */
  face?: number;
  courses?: number;
  steps?: number;
  /** Pieces drawn in the model. */
  stones: number;
}
export type Quantities = Partial<Record<ZoneId, Quantity>>;

export const feet = (v: number) => {
  const whole = Math.floor(v);
  const inches = Math.round((v - whole) * 12);
  return inches ? `${whole} ft ${inches} in` : `${whole} ft`;
};
export const dimText = (d: Dim, v: number) => (d.unit === 'ft' ? feet(v) : `${v} ${v === 1 ? 'step' : 'steps'}`);

/** Plain-text lines for one area, e.g. for the project details of an estimate request. */
export function zoneSummary(id: ZoneId, c: ZoneChoice, q?: Quantity): string {
  const z = getZone(id);
  const parts = [optionOf(z.layouts, c.layout).name.toLowerCase()];
  const dims = zoneDims(z, c.layout);
  if (dims.length) parts.push(dims.map((d) => `${d.label.toLowerCase()} ${dimText(d, c.dims[d.key])}`).join(', '));
  const stepping = id === 'walkway' && c.layout === 'stepping';
  parts.push(`${BLENDS[c.blend].name}${stepping ? '' : `, ${optionOf(z.patterns, c.pattern).name.toLowerCase()}`}`);
  if (!stepping && z.borders.length && c.border !== 'none') parts.push(`${BLENDS[c.border].name.toLowerCase()} border`);
  if (q?.paving) parts.push(`about ${q.paving} sq ft`);
  if (q?.face) parts.push(`about ${q.face} sq ft of wall face`);
  return `${z.name}: ${parts.join('; ')}`;
}

export const chosenZones = (d: Design) => ZONES.filter((z) => d.zones[z.id].on);

export const designSummary = (d: Design, q: Quantities = {}) =>
  ['My 3D Yard Studio design (ideas, sizes approximate):', ...chosenZones(d).map((z) => `- ${zoneSummary(z.id, d.zones[z.id], q[z.id])}`)].join('\n');

/* ---------------- share link ---------------- */

const at = <T,>(list: T[], i: number) => list[i] ?? list[0];

/** Compact, readable-length code: one dot-separated group of indexes per area. */
export function encodeDesign(d: Design): string {
  const zones = ZONES.map((z) => {
    const c = d.zones[z.id];
    const idx = [
      c.on ? 1 : 0,
      z.layouts.findIndex((o) => o.id === c.layout),
      z.patterns.findIndex((o) => o.id === c.pattern),
      z.blends.indexOf(c.blend),
      Math.max(0, z.borders.indexOf(c.border)),
      ...z.dims.map((dm) => Math.round((c.dims[dm.key] - dm.min) / dm.step)),
    ];
    return idx.map((n) => Math.max(0, n)).join('.');
  });
  return [HOUSES.findIndex((h) => h.id === d.house), ...zones].join('_');
}

export function decodeDesign(code: string | null | undefined): Design | null {
  if (!code || !/^[\d._]{10,240}$/.test(code)) return null;
  const [house, ...groups] = code.split('_');
  if (groups.length !== ZONES.length) return null;
  const zones = {} as Design['zones'];
  ZONES.forEach((z, i) => {
    const n = groups[i].split('.').map(Number);
    zones[z.id] = {
      on: n[0] === 1,
      layout: at(z.layouts, n[1]).id,
      pattern: at(z.patterns, n[2]).id,
      blend: at(z.blends, n[3]),
      border: at(z.borders, n[4]) ?? 'none',
      dims: Object.fromEntries(
        z.dims.map((dm, k) => [dm.key, Math.min(dm.max, dm.min + Math.max(0, n[5 + k] || 0) * dm.step)])
      ),
    };
  });
  return { house: at(HOUSES, Number(house)).id, zones };
}

/* ---------------- handoff to /quote (same browser tab only) ---------------- */

const KEY = 'ags-yard-design';
export interface Handoff {
  code: string;
  summary: string;
  quoteId: string;
  /** The whole property. */
  image?: string;
  /** The area that was open, if one was. */
  detail?: string;
}
export const saveHandoff = (h: Handoff) => {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(h));
  } catch {
    try {
      sessionStorage.setItem(KEY, JSON.stringify({ ...h, image: undefined, detail: undefined }));
    } catch { /* storage blocked: the visitor can still describe the project */ }
  }
};
export const readHandoff = (): Handoff | null => {
  try {
    const h = JSON.parse(sessionStorage.getItem(KEY) || 'null');
    return h && typeof h.summary === 'string' ? h : null;
  } catch {
    return null;
  }
};
export const clearHandoff = () => {
  try {
    sessionStorage.removeItem(KEY);
  } catch { /* nothing to clear */ }
};
