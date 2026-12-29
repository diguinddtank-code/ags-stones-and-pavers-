import React from 'react';
import type { BlogPost } from './blogData';
import { cities } from './cities';
import { P, H2, H3, L, Steps, Callout, Table, UL } from './blogBlocks';

const DATE = '2026-12-23';

const CMHA_BASE = {
  name: 'Concrete Masonry & Hardscapes Association: Proper Concrete Paver Base and Depth',
  url: 'https://www.cmha.org/news-and-insights/proper-concrete-paver-base-and-depth-what-to-know-and-why-it-matters/',
};
const SANDY_SPRINGS = {
  name: 'City of Sandy Springs: Retaining Wall Permits',
  url: 'https://www.sandyspringsga.gov/retaining-wall-permits',
};

const steepest = [...cities].sort((a, b) => b.steep - a.steep).map((c) => c.name);

export const decemberPosts: BlogPost[] = [
  {
    slug: 'how-to-choose-retaining-wall-contractor-atlanta',
    title: 'How to Choose a Retaining Wall Contractor in Metro Atlanta: What to Check Before You Hire',
    seoTitle: 'How to Choose a Retaining Wall Contractor in Atlanta',
    metaDescription: 'What to check before hiring a retaining wall contractor in Metro Atlanta: base, drainage, geogrid, engineering, permits by county, insurance and warranty.',
    quickAnswer: 'Hire the retaining wall contractor who puts six things in writing: the base, the drainage and where it empties, the reinforcement, who does the engineering if it is needed, who pulls the permit, and what the warranty covers. Then ask for a current insurance certificate and a wall you can go and see. If the quote only shows a price and a block color, keep looking.',
    badge: 'Hiring Guide',
    category: 'Planning',
    datePublished: '2026-12-29',
    dateModified: '2026-12-29',
    readTime: '6 min read',
    image: '/images/fieldwork-retaining-wall.jpg',
    alt: 'Crew setting block for a retaining wall on a sloped residential yard',
    excerpt: 'A retaining wall is a structure, not a decoration. Here is what to ask, what a good answer sounds like, and how the permit rule changes between Gwinnett, Forsyth and the North Fulton cities.',
    keyTakeaways: [
      'Water behind the wall is the usual reason walls fail, so the drainage answer matters more than the block.',
      'Gwinnett County requires a permit above 4 feet, measured from the top of the footing, and sealed engineering drawings above 6 feet.',
      'Forsyth County uses 6 feet, measured from the bottom of the footing. Johns Creek uses 48 inches.',
      'A driveway, pool, building or steep slope above the wall can require a permit at any height.',
      `${steepest[0]}, ${steepest[1]} and ${steepest[2]} have the steepest land of the ${cities.length} areas we measured, so walls there are more likely to need real height.`,
      'Compare quotes by the square foot of wall face, and check that both include drainage and disposal.',
    ],
    faqs: [
      {
        q: 'What should a retaining wall quote include?',
        a: 'The wall length and height, the block or stone by name, the depth of the base, the drain pipe and gravel with the place where the water comes out, geogrid if the wall needs it, removal of the old wall and soil, cleanup, the payment schedule and the warranty.',
      },
      {
        q: 'Who pulls the permit for a retaining wall, the homeowner or the contractor?',
        a: 'Either can be possible, depending on the city or county. Decide it before you sign and write it into the contract, together with who pays for the engineer if one is required.',
      },
      {
        q: 'Does every retaining wall need geogrid?',
        a: 'No. Low walls with nothing heavy above them often work by weight alone. Taller walls, and walls that hold up a driveway, a pool or a steep slope, usually need layers of geogrid running back into the soil. The block manufacturer’s tables or an engineer set how many.',
      },
      {
        q: 'How many quotes should I get for a retaining wall?',
        a: 'Two or three itemized ones. Give each contractor the same length, height and drainage problem, then compare the price per square foot of wall face.',
      },
      {
        q: 'Does AGS Stones and Pavers build retaining walls near me?',
        a: 'We build block and stone retaining walls from our office in Duluth across Metro Atlanta, including Johns Creek, Suwanee, Alpharetta, Roswell, Cumming, Marietta and Smyrna. The on-site estimate is free and in writing.',
      },
    ],
    relatedServices: [
      { name: 'Retaining Wall Installation', path: '/service/retaining-wall-installation' },
      { name: 'Retaining Walls Johns Creek', path: '/retaining-walls-johns-creek-ga' },
      { name: 'Retaining Walls Duluth', path: '/retaining-walls-duluth-ga' },
      { name: 'Retaining Walls Alpharetta', path: '/retaining-walls-alpharetta-ga' },
    ],
    sources: [
      { name: 'Gwinnett County: Retaining Walls, Construction Code Compliance Guidelines (version 8/2017)', url: 'https://www.gwinnettcounty.gov/static/departments/planning/pdf/BPR-11_retaining_wall_guidelines.pdf' },
      SANDY_SPRINGS,
      { name: 'City of Johns Creek: Do I Need a Permit?', url: 'https://johnscreekga.gov/departments/community-development/building-permitting/do-i-need-a-permit' },
      { name: 'City of Roswell: residential building permit checklist', url: 'https://roswellgov.com/home/showpublisheddocument/992/638592258135000000' },
      { name: 'Forsyth County: Permitting', url: 'https://www.forsythco.com/DepartmentsOffices/BuildingLicensing/Permitting' },
      { name: 'Georgia Secretary of State: Traditional Specialty Contractors', url: 'https://sos.ga.gov/page/traditional-specialty-contractors-policy-statements' },
      { name: 'Terrain Tiles: USGS elevation data on the Registry of Open Data', url: 'https://registry.opendata.aws/terrain-tiles/' },
    ],
    content: (
      <>
        <P>
          Two finished walls can look the same from the patio. One has gravel, a drain and a buried base behind it. The other has
          red clay pushed up against the block. You find out which one you bought after a wet spring, so the time to ask is before you sign.
        </P>

        <H2>What to Ask, and What a Good Answer Sounds Like</H2>
        <Table
          head={['Ask about', 'A good answer', 'A reason to worry']}
          rows={[
            ['Base', 'A compacted stone pad, with the first course buried', '"We start right on the ground"'],
            ['Drainage', 'Gravel and a pipe behind the wall, and the exact spot where it empties', '"This soil drains fine"'],
            ['Reinforcement', 'Geogrid length and spacing from the manufacturer’s tables or an engineer', '"It never needs grid"'],
            ['Backfill', 'Placed and compacted in thin layers', 'Dumped in at the end'],
            ['Engineering', 'Names who does it and says when your county asks for it', '"We can keep it just under the limit"'],
            ['Permit', 'Written in the contract, with one person responsible', '"Nobody checks"'],
            ['Insurance', 'A current certificate sent by the insurer or agent', 'A photo of an old one'],
            ['Warranty', 'In writing, and it says whether leaning and settling are covered', '"Lifetime", with no document'],
          ]}
        />

        <H2>When Your City or County Steps In</H2>
        <P>
          The height that triggers a permit changes when you cross a city line, and so does the point it is measured from. These come
          from official pages and documents we checked in December 2026:
        </P>
        <Table
          head={['Where', 'Permit', 'Engineer']}
          rows={[
            ['Gwinnett County (unincorporated)', 'Over 4 ft from the top of the footing; lower with a steep backfill or a surcharge', 'Over 6 ft'],
            ['Johns Creek', '48 inches or higher', 'Ask the city'],
            ['Sandy Springs', 'Over 4 ft from the bottom of the footing, or any height with a surcharge', '6 ft or taller'],
            ['Roswell', 'Ask the city', 'Over 4 ft from the bottom of the foundation'],
            ['Forsyth County', 'Over 6 ft from the bottom of the footing', 'Over 6 ft'],
          ]}
        />
        <P>
          A surcharge is extra weight above the wall: a driveway, a pool, a building or a steep slope. Cities inside a county often
          run their own permit office, so a Duluth or Suwanee address may answer to the city and not to Gwinnett County. More
          cities and the rules for patios are in our{' '}
          <L to="/blog/permits-hoa-rules-hardscaping-atlanta">permit and HOA guide</L>.
        </P>

        <H2>How Steep Is Your City?</H2>
        <P>
          Height drives the price of a wall, and the land decides the height. We measured the ground within 3 miles of the middle of each
          city we serve, using elevation data from the U.S. Geological Survey. A 10% slope drops 1 foot in every 10.
        </P>
        <Table
          head={['City', 'Land that slopes 10% or more', 'Low to high ground']}
          rows={[...cities].sort((a, b) => b.steep - a.steep).map((c) => [c.name, `${c.steep}%`, `${c.relief} ft`])}
        />
        <P>
          The data has one point about every 50 feet, so small banks are smoothed out and your own yard can be steeper than the
          average. We measured it in December 2026; the low and high figures leave out the most extreme 1% at each end.
        </P>

        <H2>How to Compare Two Wall Quotes</H2>
        <Steps
          items={[
            { title: 'Turn both into the same unit', text: 'Length times height gives the wall face. Divide each price by that number.' },
            { title: 'Check what is missing', text: 'Drain pipe, gravel, removal of the old wall and hauling the soil away are the lines most often left out of a low quote.' },
            { title: 'Look at the height', text: 'Ask if the height includes the buried course. A quote that ignores it is short from the start.' },
            { title: 'Ask to see a wall', text: 'A finished wall that has been through a few rainy seasons tells you more than a new one.' },
          ]}
        />

        <H2>Licensing in Georgia</H2>
        <P>
          Georgia licenses general contractors, and it also publishes a list of specialty trades, masonry among them, that can work
          without a general contractor license. So ask each company for its business license and insurance, and check with the
          Secretary of State if your wall is part of a bigger construction project.
        </P>

        <Callout title="Use this list on us">
          AGS Stones and Pavers builds retaining walls from Duluth, with our own crews. Ask us every question on this page during the
          free on-site estimate, and ask for the answers in the written quote.
        </Callout>

        <H2>Next Step</H2>
        <P>
          See <L to="/blog/retaining-wall-cost-atlanta">what retaining walls cost in Atlanta</L> and{' '}
          <L to="/blog/why-retaining-walls-fail-georgia">why they fail in Georgia</L>, then{' '}
          <L to="/quote">request a free on-site estimate</L>.
        </P>
      </>
    ),
  },
  {
    slug: 'how-to-choose-paver-contractor-atlanta',
    title: 'How to Choose a Paver Contractor in Atlanta: 10 Questions to Ask Before You Sign',
    seoTitle: 'How to Choose a Paver Contractor in Atlanta (10 Questions)',
    metaDescription: 'Ten questions to ask a paver contractor in Atlanta, the answers you want on base depth, drainage and insurance, and the red flags in a cheap quote.',
    quickAnswer: 'Get two or three written quotes and compare what goes under the pavers, not just the total. A good contractor puts the base depth, drainage, edge restraint and joint sand in writing, sends a current insurance certificate, and tells you who will be on site. If a quote is one line and one price, ask for the details before you sign.',
    badge: 'Hiring Guide',
    category: 'Planning',
    datePublished: DATE,
    dateModified: DATE,
    readTime: '6 min read',
    image: '/images/fieldwork-paver-setting.jpg',
    alt: 'Installer setting concrete pavers by hand on a prepared base',
    excerpt: 'Two paver quotes can be thousands of dollars apart for the same patio. These ten questions show you why, and which contractor to trust with your yard.',
    keyTakeaways: [
      'Most of the price difference between quotes is in the base, which you cannot see once the job is done.',
      'The industry association recommends at least 4 inches of base for patios and 6 inches for driveways in ideal conditions, and more on weak or wet soil.',
      'Ask for the insurance certificate directly from the insurer or agent, not a photo of an old one.',
      'Confirm who files permits and HOA paperwork before you pay a deposit.',
      'A clear contract names the materials, base depth, drainage, cleanup, payment schedule and warranty.',
    ],
    faqs: [
      {
        q: 'Does a paver contractor need a state license in Georgia?',
        a: 'Georgia licenses general contractors and trades such as electrical and plumbing. The state also publishes a list of specialty trades, masonry among them, that can work without a general contractor license. Ask each company for its business license and insurance, and check with the Secretary of State if your project includes more than hardscape work.',
      },
      {
        q: 'How many quotes should I get for a paver project?',
        a: 'Two or three is enough if each one is itemized. Give every contractor the same size, material and drainage needs, so you are comparing the same job.',
      },
      {
        q: 'How much deposit is normal for a paver installation?',
        a: 'It varies by company and by how much material is ordered for you. What matters is that payments follow visible progress, such as base finished and pavers laid, and that the last payment comes after the final walkthrough.',
      },
      {
        q: 'Who is responsible for calling 811 before digging?',
        a: 'Georgia law requires a locate request before digging with mechanized equipment. The contractor doing the digging normally files it. Ask for the ticket number before work starts.',
      },
    ],
    relatedServices: [
      { name: 'Driveway Pavers', path: '/service/driveway-pavers' },
      { name: 'Outdoor Patio Builders', path: '/service/outdoor-patio-builders' },
      { name: 'Retaining Wall Installation', path: '/service/retaining-wall-installation' },
      { name: 'Hardscape Contractor Atlanta', path: '/hardscape-installation-atlanta' },
    ],
    sources: [
      CMHA_BASE,
      { name: 'Georgia Secretary of State: Traditional Specialty Contractors', url: 'https://sos.ga.gov/page/traditional-specialty-contractors-policy-statements' },
      { name: 'Georgia 811: Georgia Dig Law', url: 'https://georgia811.com/law/' },
    ],
    content: (
      <>
        <P>
          Every patio looks good the day it is finished. The difference shows up two summers later, when one is still flat and
          the other holds a puddle by the back door. These questions help you tell them apart before you pay.
        </P>

        <H2>The 10 Questions</H2>
        <Steps
          items={[
            { title: 'How deep will you dig, and how thick is the base?', text: 'You want a number in inches, in the quote. The industry association recommends at least 4 inches of compacted base for patios and 6 for driveways in ideal conditions. Weak or wet soil needs more.' },
            { title: 'How will you compact it?', text: 'In layers, with a plate compactor. The same association says a compactor under 5,000 pounds of force is too small for the job.' },
            { title: 'Where will the water go?', text: 'A good answer mentions slope, downspouts and a specific place where the water leaves. "It will be fine" is not an answer on red clay.' },
            { title: 'What holds the edges?', text: 'Edge restraint or a concrete edge keeps the pavers from spreading. It should be a line in the quote.' },
            { title: 'Which paver, exactly?', text: 'Brand, line, color and thickness. Driveways need pavers rated for vehicles, at least 2-3/8 inches thick.' },
            { title: 'Who will be on site?', text: 'Ask whether the crew is in-house or subcontracted, and who you call when you have a question at 8 a.m.' },
            { title: 'Can your insurer send me the certificate?', text: 'General liability and workers’ compensation, current, with your job dates covered.' },
            { title: 'Who handles the permit and the HOA?', text: 'Get it in writing. Some walls and any change at the street can need approval first.' },
            { title: 'What does the warranty cover?', text: 'Ask about settling, not only broken pavers. The manufacturer covers the paver; the installer covers the work.' },
            { title: 'Can I see a job that is a few years old?', text: 'New photos show taste. An older job shows the base.' },
          ]}
        />

        <H2>How to Read Two Quotes Side by Side</H2>
        <Table
          head={['Line item', 'A quote you can trust', 'A quote to question']}
          rows={[
            ['Base', 'Inches of stone, compacted in layers', '"Prep work included"'],
            ['Drainage', 'Slope and outlet described', 'Not mentioned'],
            ['Edges', 'Type of restraint named', 'Not mentioned'],
            ['Joints', 'Polymeric sand listed', '"Sand"'],
            ['Demolition', 'Removal and disposal included or priced', 'Appears later as an extra'],
            ['Payment', 'Tied to finished stages', 'Most of it upfront'],
          ]}
        />

        <Callout title="Ask us the same questions">
          We are a paver contractor too, so use this list on us. We measure on site and put the scope in writing before any work starts.
        </Callout>

        <H2>Red Flags</H2>
        <UL
          items={[
            'A final price over the phone, without seeing the yard.',
            'A discount that expires today.',
            'No written base depth, even after you ask.',
            'Pavers laid over old, cracked concrete with no talk of drainage or height at the door.',
            'A request to put the permit in your name without explaining why.',
          ]}
        />

        <H2>Next Step</H2>
        <P>
          Check typical prices in our <L to="/blog/paver-driveway-cost-atlanta">driveway cost guide</L> and{' '}
          <L to="/blog/paver-patio-and-driveway-cost-atlanta">paver cost guide</L>, look up the{' '}
          <L to="/blog/permits-hoa-rules-hardscaping-atlanta">permit rules for your city</L>, and then{' '}
          <L to="/quote">ask us for a written estimate</L> to compare.
        </P>
      </>
    ),
  },
  {
    slug: 'paver-driveway-cost-atlanta',
    title: 'Paver Driveway Cost in Atlanta: Prices by Size, With Real Totals',
    seoTitle: 'Paver Driveway Cost in Atlanta: Prices by Size (2026)',
    metaDescription: 'A paver driveway in Atlanta usually runs $18 to $28 per sq ft installed. See totals for 400 to 1,500 sq ft, what is extra, and how to lower the cost.',
    quickAnswer: 'A concrete paver driveway in Metro Atlanta usually costs $18 to $28 per square foot installed. That is about $7,200 to $11,200 for 400 square feet, $10,800 to $16,800 for 600, and $18,000 to $28,000 for 1,000. Tearing out an old driveway, fixing drainage and working on a steep slope are added on top.',
    badge: 'Cost Guide',
    category: 'Cost Guides',
    datePublished: DATE,
    dateModified: DATE,
    readTime: '6 min read',
    image: '/images/fieldwork-bright-driveway.jpg',
    alt: 'Paver driveway installation in progress in front of a house',
    excerpt: 'What a paver driveway costs in Metro Atlanta by size, what the price includes, what gets added, and three honest ways to spend less.',
    keyTakeaways: [
      'Plan on $18 to $28 per square foot installed for concrete pavers in a driveway pattern.',
      'A two-car parking pad of 400 square feet lands around $7,200 to $11,200.',
      'Demolition, drainage and slope are the extras that surprise people most.',
      'Driveways cost more than patios because the base and the pavers have to carry vehicles.',
      'You can save by keeping the shape simple or mixing a paver border with another surface. Do not save on the base.',
    ],
    faqs: [
      {
        q: 'How much does a 2-car paver driveway cost in Atlanta?',
        a: 'A parking area for two cars is about 400 square feet, or roughly $7,200 to $11,200 at $18 to $28 per square foot. Most full driveways are longer than that, so measure from the street to the garage before you budget.',
      },
      {
        q: 'Is a paver driveway worth it compared with concrete?',
        a: 'Pavers cost more upfront. In return, they do not crack like a slab, and a settled or stained area can be lifted and replaced without redoing the driveway. They make the most sense if you plan to stay, or if the look of the entrance matters to you.',
      },
      {
        q: 'Can pavers go over my existing concrete driveway?',
        a: 'Sometimes, if the slab is sound, drains well and there is enough height at the garage and the street. A cracked or sunken slab should come out, because the pavers will follow its movement.',
      },
      {
        q: 'How long does a paver driveway last?',
        a: 'It depends mostly on the base and drainage. The pavers themselves rarely wear out; what fails is the ground under them. That is why the base depth belongs in your quote.',
      },
    ],
    relatedServices: [
      { name: 'Driveway Pavers', path: '/service/driveway-pavers' },
      { name: 'Driveway Pavers Atlanta', path: '/driveway-pavers-atlanta' },
      { name: 'Driveway Pavers Marietta', path: '/driveway-pavers-marietta-ga' },
    ],
    sources: [CMHA_BASE],
    content: (
      <>
        <P>
          The square foot price is only half the answer. Here is what it adds up to for common driveway sizes, and what tends to
          get added after the first phone call.
        </P>

        <H2>Paver Driveway Cost by Size</H2>
        <Table
          head={['Driveway', 'Approx. size', 'At $18 per sq ft', 'At $28 per sq ft']}
          rows={[
            ['Two-car parking pad', '400 sq ft', '$7,200', '$11,200'],
            ['Short two-car driveway', '600 sq ft', '$10,800', '$16,800'],
            ['Longer driveway', '1,000 sq ft', '$18,000', '$28,000'],
            ['Driveway with turnaround', '1,500 sq ft', '$27,000', '$42,000'],
          ]}
        />
        <P>
          These are planning numbers for concrete pavers. Permeable pavers usually run $22 to $32 per square foot. Your written
          price comes from a measurement on site.
        </P>

        <H2>What Gets Added</H2>
        <UL
          items={[
            <><strong>Removing the old driveway.</strong> Breaking out concrete, loading it and paying the dump fee.</>,
            <><strong>Water.</strong> A drain across the garage door, or downspouts that need to go under the new surface.</>,
            <><strong>Slope.</strong> Steep driveways take longer, and some need a <L to="/service/retaining-wall-installation">retaining wall</L> on one side.</>,
            <><strong>The apron at the street.</strong> Changing the curb cut or the part in the right-of-way can need a permit.</>,
            <><strong>Borders and patterns.</strong> A contrasting border looks great and adds cutting time.</>,
          ]}
        />

        <H2>Why a Driveway Costs More Than a Patio</H2>
        <P>
          A patio holds chairs. A driveway holds two or three tons that stop, turn and park in the same place every day. The
          industry association recommends at least 6 inches of compacted base for driveways in ideal conditions, against 4 for
          patios. It also says to add more where the soil is weak or drains poorly, which describes a lot of Georgia clay.
        </P>

        <Callout title="Where cheap quotes save money">
          Two inches less stone under 600 square feet is a truckload nobody sees. It is also the reason tire tracks sink. Ask for
          the base depth in inches.
        </Callout>

        <H2>Three Honest Ways to Spend Less</H2>
        <Steps
          items={[
            { title: 'Keep the shape simple', text: 'Straight edges mean fewer cuts and less waste than curves.' },
            { title: 'Choose a standard paver', text: 'A common color from a regular line costs less than a premium texture, with the same base under it.' },
            { title: 'Do it in phases', text: 'Do the driveway now and the walkway later. Tell the contractor, so the edge is ready to connect.' },
          ]}
        />

        <H2>Get Your Number</H2>
        <P>
          Compare <L to="/blog/pavers-vs-concrete-driveway-georgia">pavers and concrete on Georgia clay</L>, use our{' '}
          <L to="/blog/how-to-choose-paver-contractor-atlanta">10 questions for contractors</L>, or{' '}
          <L to="/quote">book a free on-site estimate</L>. We build driveways in{' '}
          <L to="/driveway-pavers-atlanta">Atlanta</L>, <L to="/driveways-pavers-alpharetta-ga">Alpharetta</L>,{' '}
          <L to="/paving-stone-contractor-roswell">Roswell</L> and <L to="/service-areas">nearby cities</L>.
        </P>
      </>
    ),
  },
  {
    slug: 'retaining-wall-cost-atlanta',
    title: 'Retaining Wall Cost in Atlanta: Why Quotes Range So Much and What to Expect',
    seoTitle: 'Retaining Wall Cost in Atlanta: What Changes the Price',
    metaDescription: 'Published prices for retaining walls in Atlanta run from about $20 to $140 per sq ft of wall face. See why, how to measure yours and when you need a permit.',
    quickAnswer: 'Retaining walls are priced by the square foot of wall face: length times height. Published Atlanta estimates run from about $20 per square foot for a low block wall to $140 for a tall, reinforced one. Height is the main reason, because taller walls need more digging, more drainage stone, reinforcement and sometimes an engineer and a permit.',
    badge: 'Cost Guide',
    category: 'Cost Guides',
    datePublished: DATE,
    dateModified: DATE,
    readTime: '6 min read',
    image: '/images/fieldwork-retaining-wall.jpg',
    alt: 'Block retaining wall beside a finished grade in a residential yard',
    excerpt: 'A 3-foot garden wall and a 6-foot wall holding up a driveway are different projects. Here is how the price is built, how to measure your wall and when a permit applies.',
    keyTakeaways: [
      'Measure wall face area: length times height, including the part below ground.',
      'Online price ranges are wide because they mix garden walls with engineered ones.',
      'Drainage gravel and a drain pipe are part of the wall, not an upgrade.',
      'In many Metro Atlanta cities a permit starts at about 4 feet from the bottom of the footing; Forsyth County uses 6.',
      'Two lower walls can cost less than one tall wall, if your city allows the spacing.',
    ],
    faqs: [
      {
        q: 'How do I calculate the size of my retaining wall?',
        a: 'Multiply the length by the average height, and add the buried first course. A wall that is 30 feet long and 3 feet tall is 90 square feet of wall face, plus what sits below ground.',
      },
      {
        q: 'What is the cheapest retaining wall that lasts?',
        a: 'For a low wall, a standard concrete block system on a compacted base with gravel and a drain pipe behind it. Timber costs less at first but rots in wet clay. Skipping the drainage is the expensive choice, because the wall gets built twice.',
      },
      {
        q: 'Do I need an engineer for a retaining wall in Atlanta?',
        a: 'It depends on the city, the height and what the wall holds. Sandy Springs requires an engineered design at 6 feet or taller. Roswell asks for one above 4 feet, measured from the bottom of the foundation. A driveway, pool or building above the wall can require one sooner.',
      },
      {
        q: 'Can you repair a leaning wall, or does it have to be rebuilt?',
        a: 'If only the top courses moved, they can sometimes be reset. If the wall leans from the base or bulges in the middle, the soil and drainage behind it are the problem and that section usually needs to come down.',
      },
    ],
    relatedServices: [
      { name: 'Retaining Wall Installation', path: '/service/retaining-wall-installation' },
      { name: 'Retaining Walls Atlanta', path: '/retaining-walls-atlanta' },
      { name: 'Retaining Walls Marietta', path: '/retaining-walls-marietta-ga' },
    ],
    sources: [
      SANDY_SPRINGS,
      { name: 'City of Roswell: residential building permit checklist', url: 'https://roswellgov.com/home/showpublisheddocument/992/638592258135000000' },
      { name: 'Forsyth County: Permitting', url: 'https://www.forsythco.com/DepartmentsOffices/BuildingLicensing/Permitting' },
    ],
    content: (
      <>
        <P>
          Search for retaining wall prices in Atlanta and you will find numbers seven times apart. They are not all wrong. They
          describe different walls. In December 2026 we compared published estimates and saw three groups.
        </P>

        <H2>What Published Prices Say</H2>
        <Table
          head={['Type of wall', 'Published range per sq ft of face', 'What it usually means']}
          rows={[
            ['Low block wall', '$20 – $40', 'Garden height, level ground, easy access'],
            ['Mid-height wall', '$50 – $110', 'Up to about 6 ft, more digging and drainage'],
            ['Reinforced wall', '$90 – $140', 'Geogrid layers, tight access or a load above'],
          ]}
        />
        <P>
          These come from online cost guides, not from our price list. Use them to see which group your wall is in. The real price
          depends on what is behind and above it.
        </P>

        <H2>A Quick Example</H2>
        <P>
          Say your wall is 30 feet long and 3 feet tall. That is 90 square feet of face. At $20 to $40, the online math says
          $1,800 to $3,600. Now put the same wall at the back of a yard with a narrow gate, wet clay and an old timber wall to
          remove. The blocks cost the same, but the labor, disposal and stone do not.
        </P>

        <H2>What Moves the Price</H2>
        <Steps
          items={[
            { title: 'Height', text: 'Soil pushes much harder on a tall wall. More height means a wider base, more excavation and often geogrid.' },
            { title: 'What is above it', text: 'A driveway, pool, building or steep slope adds load, and may trigger engineering at any height.' },
            { title: 'Access', text: 'If a machine cannot reach the wall, the stone goes in by wheelbarrow.' },
            { title: 'Drainage', text: 'Gravel and pipe run the whole length of the wall and need a place to empty downhill.' },
            { title: 'Material', text: 'Concrete block is usually the most economical. Natural stone needs more skilled labor.' },
            { title: 'Extras', text: 'Steps, curves, corners, caps and lighting are each priced on their own.' },
          ]}
        />

        <H2>Permits: Check Before You Pick a Height</H2>
        <P>
          Sandy Springs generally does not require a permit for a wall of 4 feet or less, footing to top, that carries no extra
          load. Johns Creek lists walls of 48 inches or higher. Forsyth County uses 6 feet. See the full table in our{' '}
          <L to="/blog/permits-hoa-rules-hardscaping-atlanta">permit guide</L>.
        </P>

        <Callout title="Ask this about any quote">
          Is the drain pipe included, and where does it come out? A wall quote that cannot answer that is not finished.
        </Callout>

        <H2>Plan Yours</H2>
        <P>
          Measure the length and height, note what sits above the wall, and{' '}
          <L to="/quote">request a free on-site estimate</L>. To learn what goes wrong, read{' '}
          <L to="/blog/why-retaining-walls-fail-georgia">why retaining walls fail in Georgia</L>, or see our{' '}
          <L to="/service/retaining-wall-installation">retaining wall service</L>.
        </P>
      </>
    ),
  },
  {
    slug: 'stamped-concrete-vs-pavers-atlanta',
    title: 'Stamped Concrete vs. Pavers in Atlanta: Cost, Cracks and Upkeep Compared',
    seoTitle: 'Stamped Concrete vs Pavers in Atlanta: Cost & Upkeep',
    metaDescription: 'Stamped concrete runs about $8 to $28 per sq ft, concrete pavers $16 to $28 in Atlanta. Compare cracking, repairs, sealing and looks before you choose.',
    quickAnswer: 'Basic stamped concrete costs less upfront: about $8 to $18 per square foot, against $16 to $28 for concrete pavers in Atlanta. Detailed stamped work costs about the same as pavers. The big difference is repair. Concrete can crack and the patch shows, while a damaged paver can be lifted out and replaced.',
    badge: 'Comparison',
    category: 'Comparisons',
    datePublished: DATE,
    dateModified: DATE,
    readTime: '5 min read',
    image: '/images/stamped-concrete-driveway.webp',
    alt: 'Gray stamped concrete driveway with a wet, sealed finish leading to a brick house',
    excerpt: 'Both can look like stone. Only one can be taken apart and fixed. Compare price, cracking, sealing and curb appeal for Georgia homes.',
    keyTakeaways: [
      'Basic stamped concrete is the cheaper start; detailed patterns and colors close the gap with pavers.',
      'Concrete is one solid piece, so soil movement shows up as cracks. Pavers move a little at every joint.',
      'Stamped concrete needs regular resealing to keep its color. Sealing pavers is optional.',
      'Paver repairs reuse the same pavers. Concrete patches rarely match.',
      'Stamped concrete can be slippery when freshly sealed, which matters around a pool.',
    ],
    faqs: [
      {
        q: 'Is stamped concrete cheaper than pavers?',
        a: 'Usually, for simple patterns. Published prices start around $8 to $12 per square foot for basic stamped concrete and reach $18 to $28 for complex designs. Concrete pavers in Atlanta typically run $16 to $28, so detailed stamped work can cost as much as pavers.',
      },
      {
        q: 'Does stamped concrete crack in Georgia?',
        a: 'Any concrete slab can crack. Control joints help decide where the crack goes, but clay soil that swells when wet and shrinks when dry adds stress. A deep, well-drained base lowers the risk for both surfaces.',
      },
      {
        q: 'How often does stamped concrete need to be sealed?',
        a: 'Every two to three years is a common recommendation. Sun, traffic and pool chemicals can shorten that.',
      },
      {
        q: 'Which adds more curb appeal, pavers or stamped concrete?',
        a: 'Up close, pavers read as individual stones because they are. Stamped concrete looks convincing when new and depends on the color coat staying fresh. If the entrance matters for resale, look at examples of both that are at least five years old.',
      },
    ],
    relatedServices: [
      { name: 'Outdoor Patio Builders', path: '/service/outdoor-patio-builders' },
      { name: 'Driveway Pavers', path: '/service/driveway-pavers' },
      { name: 'Pool Deck Pavers', path: '/service/pool-deck-pavers' },
    ],
    sources: [
      { name: 'Bob Vila: Stamped Concrete Patio Cost', url: 'https://www.bobvila.com/articles/stamped-concrete-patio-cost/' },
      { name: 'INSTALL-IT-DIRECT: Stamped Concrete vs Pavers Cost (2026)', url: 'https://www.installitdirect.com/?p=6128' },
      CMHA_BASE,
    ],
    content: (
      <>
        <P>
          We install pavers, so we have a side in this. We will still tell you when stamped concrete is the better buy: when the
          area is simple, the soil is stable and the lowest price today matters most.
        </P>

        <H2>Side by Side</H2>
        <Table
          head={['', 'Stamped concrete', 'Concrete pavers']}
          rows={[
            ['Installed price per sq ft', '$8 – $28, by pattern detail', '$16 – $28 in Metro Atlanta'],
            ['When the soil moves', 'The slab can crack', 'Joints allow small movement'],
            ['Repairs', 'Patch, and the color rarely matches', 'Lift, fix the base, relay'],
            ['Sealing', 'Every 2 to 3 years', 'Optional'],
            ['Ready to use', 'After the concrete cures', 'Once joints are filled and set'],
            ['Pipe or cable work later', 'Cut the slab', 'Lift the pavers and put them back'],
          ]}
        />

        <H2>Why Cracks Matter More on Red Clay</H2>
        <P>
          Clay swells in a wet spring and shrinks in a dry August. A slab spans that movement until it cannot, and then it cracks.
          On plain concrete a crack is annoying. On stamped concrete it runs straight through the pattern you paid extra for.
        </P>
        <P>
          Pavers are not magic. Over a thin base they sink. The difference is that a sunken area can be{' '}
          <L to="/blog/sinking-pavers-repair-atlanta">lifted, corrected and relaid</L> with the same pavers.
        </P>

        <H2>Which One Fits Your Project?</H2>
        <H3>Choose stamped concrete if</H3>
        <UL
          items={[
            'You want the lowest price for a simple, level patio.',
            'You like a surface with no joints.',
            'You are fine with resealing every couple of years.',
          ]}
        />
        <H3>Choose pavers if</H3>
        <UL
          items={[
            'It is a driveway, or a yard with clay, slope or trees nearby.',
            'You may need to reach pipes or cables under the surface later.',
            'You plan to stay and want repairs that do not show.',
          ]}
        />

        <Callout title="Compare the same job">
          Ask both contractors for the base depth and the drainage plan. A cheap slab on thin gravel is not a fair comparison with
          a paver patio on a proper base.
        </Callout>

        <P>
          See <L to="/blog/paver-patio-and-driveway-cost-atlanta">paver prices in Atlanta</L>, browse{' '}
          <L to="/blog/best-paver-patterns-driveways-patios-atlanta">paver patterns</L>, or{' '}
          <L to="/quote">get a free estimate</L> for your patio or driveway.
        </P>
      </>
    ),
  },
  {
    slug: 'sinking-pavers-repair-atlanta',
    title: 'Sinking or Uneven Pavers in Atlanta: Causes, Repair Cost and When to Rebuild',
    seoTitle: 'Sinking Pavers Repair in Atlanta: Causes & Cost',
    metaDescription: 'Why pavers sink on Georgia clay, what a lift-and-relay repair costs ($5 to $25 per sq ft in published guides), and when to rebuild instead.',
    quickAnswer: 'Pavers sink because the base under them moved, usually from water or poor compaction. In most cases the pavers can be lifted, the base corrected and the same pavers put back. Published guides put that at about $5 to $25 per square foot. If the whole surface is uneven, rebuilding the base costs more once and saves repeat repairs.',
    badge: 'Repair Guide',
    category: 'Maintenance',
    datePublished: DATE,
    dateModified: DATE,
    readTime: '5 min read',
    image: '/images/fieldwork-base-compaction.jpg',
    alt: 'Crew compacting a stone base with a plate compactor before laying pavers',
    excerpt: 'A low spot in your patio or driveway is a message from the ground underneath. How to read it, what the repair involves and when patching stops making sense.',
    keyTakeaways: [
      'The pavers are rarely the problem. The base or the water under them is.',
      'A small low spot can be lifted and relaid with the same pavers.',
      'Fix the water first, or the same spot sinks again.',
      'Adding sand on top does not level pavers; it only hides the dip until the next rain.',
      'If more than about a third of the surface moved, price a full rebuild too.',
    ],
    faqs: [
      {
        q: 'How much does it cost to fix sunken pavers?',
        a: 'Published guides list about $5 to $25 per square foot, including labor. Small jobs often carry a minimum charge, so one square yard can cost more per foot than a larger area. Fixing a drain or replacing the base is extra.',
      },
      {
        q: 'Can I fix sinking pavers myself?',
        a: 'A few pavers on a walkway, yes: lift them, add and compact base material, screed new bedding sand, relay and refill the joints. Leave driveways, pool edges and anything near a wall or the house to a contractor, because the cause is usually deeper.',
      },
      {
        q: 'Why did my pavers sink after heavy rain?',
        a: 'Water washed fine material out from under them, or saturated the clay so it could not hold the load. Look for a downspout emptying nearby, a missing edge, or a joint where the sand is gone.',
      },
      {
        q: 'Will new pavers match my old ones?',
        a: 'Usually you do not need new ones, since the originals go back in. If some are broken, take replacements from a hidden corner, because new pavers of the same color look different until they weather.',
      },
    ],
    relatedServices: [
      { name: 'Outdoor Patio Builders', path: '/service/outdoor-patio-builders' },
      { name: 'Driveway Pavers', path: '/service/driveway-pavers' },
      { name: 'Pool Deck Pavers', path: '/service/pool-deck-pavers' },
    ],
    sources: [
      { name: 'Angi: How to Fix Sunken Pavers', url: 'https://www.angi.com/articles/how-to-fix-sunken-pavers.htm' },
      CMHA_BASE,
    ],
    content: (
      <>
        <P>
          One paver sits lower than the rest. By spring there is a puddle, and by summer someone trips on it. The good news is
          that pavers are one of the few surfaces you can take apart and fix.
        </P>

        <H2>Read the Low Spot</H2>
        <Table
          head={['What you see', 'Likely cause', 'Usual fix']}
          rows={[
            ['Dip near a downspout', 'Water washing out the base', 'Move the water, then lift and relay'],
            ['Two tracks on the driveway', 'Base too thin for vehicles', 'Rebuild the base under the tracks'],
            ['Pavers spreading at the edge', 'Edge restraint missing or loose', 'Reset the edge and relay the border'],
            ['Low strip along the house', 'Backfill settling next to the foundation', 'Compact, add base, correct the slope'],
            ['A hump, not a dip', 'Tree root', 'Ask an arborist before cutting roots'],
            ['Dips all over', 'Base not compacted', 'Rebuild the area'],
          ]}
        />

        <H2>How a Proper Repair Works</H2>
        <Steps
          items={[
            { title: 'Find the water', text: 'Check downspouts, slope and joints. If water caused the dip, that gets fixed first.' },
            { title: 'Lift past the dip', text: 'Pavers come up until the base is firm, usually a foot or two beyond the low area.' },
            { title: 'Correct the base', text: 'Remove soft material, add stone and compact it in layers.' },
            { title: 'Relay the same pavers', text: 'New bedding sand, original pattern, edges locked back in.' },
            { title: 'Fill the joints', text: 'Polymeric sand is swept in, compacted and misted so it sets.' },
          ]}
        />

        <H2>Repair or Rebuild?</H2>
        <P>
          Repair it if the problem is one area with a clear cause. Think about a rebuild when dips keep coming back in new places,
          or when about a third or more of the surface has moved. At that point the base was never right, and you would be paying
          for the same repair in pieces.
        </P>
        <P>
          Either way, ask how thick the base will be. The industry association recommends at least 4 inches for patios and 6 for
          driveways in ideal conditions, and more on soil that is weak or drains poorly.
        </P>

        <Callout title="Do this today">
          Take a photo right after it rains. The puddle shows exactly where the surface dropped, and it helps any contractor give
          you a better answer.
        </Callout>

        <P>
          If standing water is the real problem, start with our{' '}
          <L to="/blog/fix-backyard-drainage-georgia-red-clay">backyard drainage guide</L>. For normal upkeep, see{' '}
          <L to="/blog/how-to-clean-and-seal-pavers">how to clean and seal pavers</L>. Want us to look at it?{' '}
          <L to="/quote">Request a visit</L>.
        </P>
      </>
    ),
  },
];
