import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { SEO } from '../components/SEO';
import { CtaBand } from '../components/CtaBand';
import { blogPosts, BlogPost, formatDate } from '../lib/blogData';
import { BUSINESS_ID, absoluteUrl } from '../lib/business';
import { Img } from '../components/ui/Img';

const categories: ('All Guides' | BlogPost['category'])[] = ['All Guides', 'Cost Guides', 'Comparisons', 'Maintenance', 'Planning'];

const blogSchema = {
  '@type': 'Blog',
  '@id': `${absoluteUrl('/blog')}#blog`,
  name: 'AGS Stones and Pavers Homeowner Guides',
  description: 'Hardscape cost guides, material comparisons and maintenance how-tos for Metro Atlanta homeowners.',
  url: absoluteUrl('/blog'),
  publisher: { '@id': BUSINESS_ID },
  blogPost: blogPosts.map((p) => ({
    '@type': 'BlogPosting',
    headline: p.title,
    url: absoluteUrl(`/blog/${p.slug}`),
    datePublished: p.datePublished,
    dateModified: p.dateModified,
    image: absoluteUrl(p.image),
  })),
};

export const BlogIndexPage: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<(typeof categories)[number]>('All Guides');
  const [query, setQuery] = useState('');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const q = query.trim().toLowerCase();
  const filtered = blogPosts.filter(
    (p) =>
      (activeCategory === 'All Guides' || p.category === activeCategory) &&
      (!q || p.title.toLowerCase().includes(q) || p.excerpt.toLowerCase().includes(q))
  );
  // Unfiltered view leads with one featured guide.
  const showFeatured = activeCategory === 'All Guides' && !q && filtered.length > 0;
  const featured = showFeatured ? filtered[0] : null;
  const grid = showFeatured ? filtered.slice(1) : filtered;

  return (
    <div className="min-h-screen flex flex-col bg-[#f1ece2] font-sans text-brand-dark">
      <SEO
        title="Paver & Hardscape Guides for Atlanta Homeowners | AGS Stones"
        description="Cost guides, material comparisons and maintenance tips for pavers, patios, retaining walls and pool decks from a Duluth, GA paver contractor."
        breadcrumbs={[{ name: 'Blog', path: '/blog' }]}
        schema={[blogSchema]}
      />
      <Header forceSolid={true} />

      <main className="flex-grow">
        {/* Intro */}
        <section className="bg-paper px-5 pb-10 pt-28 sm:px-8 md:pt-36 lg:pt-44 short:!pt-36">
          <div className="mx-auto grid max-w-[1496px] gap-8 lg:grid-cols-[1.5fr_1fr] lg:items-end">
            <h1 className="font-display text-[clamp(3rem,13vw,4.8rem)] font-bold uppercase leading-[0.86] tracking-[-0.015em] lg:text-[clamp(4rem,8vw,8.6rem)]">Paver &amp; hardscape guides</h1>
            <div>
              <p className="max-w-xl text-lg leading-relaxed text-slate-600">
                Straight answers on pricing, materials and maintenance from the crews who build driveways, patios and retaining
                walls across North Metro Atlanta.
              </p>
              <div className="relative mt-5">
                <Search size={18} aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search guides (cost, retaining wall, travertine...)"
                  aria-label="Search guides"
                  className="w-full border border-joint bg-white py-3.5 pl-11 pr-4 text-base outline-none placeholder:text-slate-500 focus:border-soot focus:ring-1 focus:ring-soot"
                />
              </div>
            </div>
          </div>
        </section>

        <section className="pb-20 md:pb-28">
          <div className="mx-auto max-w-[1560px] px-3 sm:px-8">
            {/* Category filter: scrolls sideways on phones instead of wrapping into a wall of buttons */}
            <div className="no-scrollbar -mx-3 mb-[5px] overflow-x-auto px-3 sm:mx-0 sm:px-0" role="group" aria-label="Filter guides by category">
              <div className="flex w-max gap-[3px]">
                {categories.map((cat) => (
                  <button key={cat} type="button" aria-pressed={activeCategory === cat} onClick={() => setActiveCategory(cat)} className={`min-h-[48px] whitespace-nowrap px-5 font-display text-lg font-bold uppercase leading-none transition-colors ${activeCategory === cat ? 'bg-soot text-white' : 'bg-[#e4dccd] hover:bg-brand-gold'}`}>{cat}</button>
                ))}
              </div>
            </div>

            {featured && (
              <article className="group mb-14 grid bg-[#d9cfbe] lg:grid-cols-[1.4fr_1fr]">
                <Link to={`/blog/${featured.slug}`} className="relative block aspect-[16/10] overflow-hidden lg:aspect-auto lg:min-h-[520px]" tabIndex={-1} aria-hidden="true">
                  <Img src={featured.image} alt={featured.alt} loading="eager" sizes="(min-width: 1024px) 58vw, 100vw" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025]" />
                </Link>
                <div className="flex flex-col justify-end p-5 sm:p-10">
                  <p className="text-[15px] text-soot/75">{featured.badge}, <time dateTime={featured.datePublished}>{formatDate(featured.datePublished)}</time>, {featured.readTime}</p>
                  <h2 className="mt-3 font-display text-[2.4rem] font-bold uppercase leading-[0.92] md:text-5xl"><Link to={`/blog/${featured.slug}`} className="transition-colors hover:text-clay">{featured.title}</Link></h2>
                  <p className="mt-4 text-lg leading-relaxed text-soot/85">{featured.excerpt}</p>
                  <Link to={`/blog/${featured.slug}`} className="btn mt-7 self-start bg-soot text-white hover:bg-black">Read the guide</Link>
                </div>
              </article>
            )}

            <div className={`grid gap-x-10 border-t-2 border-soot lg:grid-cols-2 ${featured ? '' : 'mt-8'}`}>
              {grid.map((post) => (
                <article key={post.slug} className="group relative grid grid-cols-[112px_1fr] items-start gap-5 border-b border-joint py-6 sm:grid-cols-[220px_1fr] sm:gap-7">
                  <div className="aspect-square overflow-hidden bg-[#d9cfbe] sm:aspect-[4/3]" aria-hidden="true">
                    <Img src={post.image} alt="" sizes="(min-width: 640px) 220px, 112px" className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]" />
                  </div>
                  <div>
                    <p className="text-[15px] text-slate-500">{post.badge}, <time dateTime={post.datePublished}>{formatDate(post.datePublished)}</time></p>
                    <h2 className="mt-1.5 font-display text-[1.6rem] font-bold uppercase leading-[0.95] transition-colors group-hover:text-clay md:text-[1.9rem]"><Link to={`/blog/${post.slug}`} className="after:absolute after:inset-0">{post.title}</Link></h2>
                    <p className="mt-2 hidden leading-relaxed text-slate-600 sm:block">{post.excerpt}</p>
                  </div>
                </article>
              ))}
            </div>

            {filtered.length === 0 && (
              <div className="max-w-xl py-14">
                <h2 className="mb-2 font-display text-3xl font-bold uppercase text-[#1b1c1d]">No matching guides</h2>
                <p className="mb-6 text-slate-600">Try &quot;cost&quot;, &quot;driveway&quot; or &quot;retaining wall&quot;.</p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setActiveCategory('All Guides');
                  }}
                  className="inline-flex min-h-[44px] items-center rounded-md border-2 border-[#1b1c1d] px-6 font-display text-base font-bold uppercase tracking-wide text-[#1b1c1d] transition-colors hover:bg-[#1b1c1d] hover:text-white"
                >
                  Reset filters
                </button>
              </div>
            )}

          </div>
        </section>

        <CtaBand
          title="Ready to build it?"
          text="We measure, check drainage and give you a written quote for your driveway, patio, retaining wall or pool deck. Free and no obligation."
          image="/images/service-hero-driveway.webp"
        />
      </main>

      <Footer />
    </div>
  );
};
