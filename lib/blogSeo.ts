// Search title (under ~60 characters), meta description and the short answer
// shown at the top of each guide. Posts written before these fields existed get
// them here; newer posts can set them directly in the post.

export interface PostSeo {
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
}

export const blogSeo: Record<string, PostSeo> = {
  'natural-vs-manufactured-stone-veneer-atlanta': {
    seoTitle: 'Natural vs Manufactured Stone Veneer in Atlanta: Cost',
    metaDescription: 'Natural or manufactured stone veneer? Compare installed cost per sq ft in Atlanta, fading, weight, and when stone can go directly over brick.',
    quickAnswer: 'Manufactured stone veneer usually costs $22 to $34 per square foot installed in Metro Atlanta, and natural thin stone $32 to $48 or more. Natural stone keeps its color all the way through; manufactured stone costs less and looks more uniform. Clean, unpainted brick can often take stone directly, while painted brick and framed walls need lath and a moisture barrier.',
  },
  'raised-paver-patio-vs-wood-composite-deck-atlanta': {
    seoTitle: 'Raised Paver Patio vs Deck in Atlanta: Cost & Lifespan',
    metaDescription: 'Raised paver patio or wood/composite deck? Compare cost per sq ft, lifespan and upkeep in Atlanta, and the height where a deck becomes the better buy.',
    quickAnswer: 'If your back door sits about 1 to 4 feet above the yard, a raised paver patio ($32 to $55 per square foot installed) usually outlasts a deck and needs less upkeep. Above roughly 4 feet, the retaining walls get expensive and a composite or wood deck normally makes more sense.',
  },
  'outdoor-fireplace-vs-fire-pit-atlanta': {
    seoTitle: 'Outdoor Fireplace vs Fire Pit in Atlanta: Cost Guide',
    metaDescription: 'Fire pit or outdoor fireplace? Compare Atlanta costs, footings, HOA rules, gas vs wood and seating before you build.',
    quickAnswer: 'A stone fire pit usually costs $2,500 to $7,500 and can sit on a compacted gravel base. A custom masonry fireplace starts around $14,000 because it needs a reinforced concrete footing and a chimney. Choose a pit for bigger groups, and a fireplace for privacy, wind protection and a focal point.',
  },
  'best-paver-patterns-driveways-patios-atlanta': {
    seoTitle: 'Best Paver Patterns for Driveways & Patios in Atlanta',
    metaDescription: 'Which paver pattern is strongest for a driveway, and which looks best on a patio or pool deck? Patterns, materials and cost per sq ft compared.',
    quickAnswer: 'Use a 45-degree herringbone pattern for driveways, because it locks best under turning tires. For patios, a three-piece modular (ashlar) pattern looks natural and wastes less material. For pool decks, French-pattern travertine is the usual pick. Pavers for vehicles should be at least 2-3/8 inches thick.',
  },
  'can-you-install-pavers-in-winter-georgia': {
    seoTitle: 'Can You Install Pavers in Winter in Georgia?',
    metaDescription: 'Yes, pavers can be installed in winter in Georgia. What cold and rain change, what to avoid, and why winter scheduling is often easier.',
    quickAnswer: 'Yes. Pavers are laid on compacted stone and sand rather than poured, so Georgia winters rarely stop the work. Rain is the bigger issue: the base cannot be compacted properly when the soil is saturated, and polymeric sand and mortar need dry, above-freezing conditions to set.',
  },
  'fix-backyard-drainage-georgia-red-clay': {
    seoTitle: 'Fix Backyard Drainage on Georgia Red Clay: What Works',
    metaDescription: 'Standing water on red clay? When to use a French drain, swale, buried downspouts or permeable pavers, and what each one costs in Atlanta.',
    quickAnswer: 'Start with the roof water: burying the downspouts and sending them downhill fixes many wet yards for about $1,200 to $2,800. If water still stands, regrade or cut a swale for surface water, and add a French drain for water moving through the soil. Red clay absorbs water slowly, so every fix needs a lower place to drain to.',
  },
  'permits-hoa-rules-hardscaping-atlanta': {
    seoTitle: 'Patio & Retaining Wall Permits in Metro Atlanta (2026)',
    metaDescription: 'Do you need a permit for a patio, driveway or retaining wall? Wall height rules for Sandy Springs, Roswell, Johns Creek, Forsyth and more, with sources.',
    quickAnswer: 'A ground-level paver patio usually does not need a building permit, but lot coverage limits and HOA approval still apply. For retaining walls, most Metro Atlanta cities start requiring a permit at about 4 feet, measured from the bottom of the footing, or at any height if the wall supports a driveway, pool or building. Forsyth County uses 6 feet, so always check your address.',
  },
  'paver-patio-and-driveway-cost-atlanta': {
    seoTitle: 'Paver Cost in Atlanta: Patio, Driveway & Wall Prices',
    metaDescription: 'Paver prices per square foot in Atlanta: patios $16 to $26, driveways $18 to $28, travertine $24 to $38. What moves the price and how to compare quotes.',
    quickAnswer: 'In Metro Atlanta, plan on about $16 to $26 per square foot for a concrete paver patio, $18 to $28 for a paver driveway and $24 to $38 for travertine, installed. Demolition, slope, drainage and tight access push the price up. The final number comes from an on-site measurement.',
  },
  'pavers-vs-concrete-driveway-georgia': {
    seoTitle: 'Pavers vs Concrete Driveway in Georgia: Which Lasts?',
    metaDescription: 'Pavers or concrete for a Georgia driveway? How each one handles red clay, cracking, repairs and cost over time.',
    quickAnswer: 'Concrete costs less on day one. Pavers handle Georgia red clay better, because a surface made of separate units can move slightly without cracking, and a settled spot can be lifted and reset instead of torn out. Either surface fails early if the base underneath is thin or wet.',
  },
  'how-to-clean-and-seal-pavers': {
    seoTitle: 'How to Clean and Seal Pavers: Step-by-Step Guide',
    metaDescription: 'How to clean pavers, refill the joints with polymeric sand and seal them, plus how often to do it in Atlanta’s pollen and humidity.',
    quickAnswer: 'Sweep the pavers, wash them with a mild paver cleaner and a stiff nylon brush, let them dry, refill the joints with polymeric sand and mist it to set. Sealing is optional: it deepens color and resists stains, and it only works on a clean, fully dry surface.',
  },
  'why-retaining-walls-fail-georgia': {
    seoTitle: 'Why Retaining Walls Fail in Georgia & How to Fix It',
    metaDescription: 'Leaning, bulging or cracked retaining wall? Why water is usually the cause, the warning signs, and what a wall that lasts needs behind it.',
    quickAnswer: 'Most retaining walls fail because of water. Clay holds rain, the wet soil gets heavier, and a wall without drainage gravel and a drain pipe starts to lean or bulge. A lasting wall has a buried, compacted base, gravel and a drain behind it, and geogrid layers when it is tall or carries a load.',
  },
  'travertine-vs-pavers-pool-deck': {
    seoTitle: 'Travertine vs Concrete Pavers for Pool Decks in Atlanta',
    metaDescription: 'Travertine or concrete pavers around the pool? Compare heat underfoot, slip resistance, salt water, upkeep and price.',
    quickAnswer: 'Travertine stays cooler underfoot and looks more high-end, at about $24 to $38 per square foot installed. Concrete pavers cost less and come in more colors, but dark ones get hot in July. Choose a tumbled or textured finish either way, and plan the coping together with the deck.',
  },
  'outdoor-kitchen-planning-guide': {
    seoTitle: 'Outdoor Kitchen Planning Guide for Metro Atlanta',
    metaDescription: 'Plan an outdoor kitchen in Atlanta: layouts, countertops that handle sun, gas, water and power, permits and the right build order.',
    quickAnswer: 'Decide the layout first, then gas, power and water, and only then the finishes. The footing and utility lines go in before the patio, so plan both as one project. Granite and quartzite hold up outdoors; many indoor quartz products discolor in the sun.',
  },
};
