import React, { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { SEO } from '../components/SEO';
import { CtaBand } from '../components/CtaBand';
import { NotFoundPage } from './NotFoundPage';
import { blogPosts, blogPostBySlug, formatDate, relatedPosts } from '../lib/blogData';
import { cities } from '../lib/cities';
import { localPageUrl } from '../lib/localPages';
import { BUSINESS, BUSINESS_ID, absoluteUrl, faqSchema, toMetaDescription } from '../lib/business';
import { Img } from '../components/ui/Img';

const coreServices = [
  { name: 'Driveway Pavers', path: '/service/driveway-pavers' },
  { name: 'Outdoor Patio Builders', path: '/service/outdoor-patio-builders' },
  { name: 'Retaining Wall Installation', path: '/service/retaining-wall-installation' },
  { name: 'Pool Deck Pavers', path: '/service/pool-deck-pavers' },
  { name: 'Masonry & Fireplaces', path: '/service/masonry-fireplaces' },
  { name: '3D Landscape Design', path: '/service/landscape-design' },
];

const ESTIMATE_POINTS = ['We come out and measure', 'Written estimate', 'No obligation'];

/** "Planning a project?" box: sticky sidebar on desktop, inline card on phones. */
const EstimateBox: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`on-dark bg-soot p-6 text-white ${className}`}>
    <p className="font-display text-4xl font-bold uppercase leading-[0.9]">Free on-site estimate</p>
    <ul className="mt-4 divide-y divide-white/15 border-y border-white/15">
      {ESTIMATE_POINTS.map((p) => <li key={p} className="py-2.5">{p}</li>)}
    </ul>
    <div className="mt-5 flex flex-col gap-[5px]">
      <Link to="/quote" className="btn btn-gold">Get my free estimate <ArrowRight size={18} aria-hidden="true" /></Link>
      <a href={BUSINESS.phoneHref} className="btn btn-line">{BUSINESS.phoneDisplay}</a>
    </div>
    <p className="mt-4 text-[15px] leading-relaxed text-white/70">{BUSINESS.hours.display}. Licensed &amp; insured, in-house crews.</p>
  </div>
);

export const BlogPostPage: React.FC = () => {
  const { slug = '' } = useParams<{ slug: string }>();
  const post = blogPostBySlug(slug);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  if (!post) return <NotFoundPage />;

  const url = absoluteUrl(`/blog/${post.slug}`);
  const related = relatedPosts(post);

  const description = post.metaDescription ?? toMetaDescription(post.excerpt);

  const articleSchema = {
    '@type': 'BlogPosting',
    '@id': `${url}#article`,
    mainEntityOfPage: { '@id': `${url}#webpage` },
    headline: post.title,
    description,
    ...(post.quickAnswer ? { abstract: post.quickAnswer } : {}),
    image: absoluteUrl(post.image),
    ...(post.sources ? { citation: post.sources.map((s) => ({ '@type': 'WebPage', name: s.name, url: s.url })) } : {}),
    datePublished: post.datePublished,
    dateModified: post.dateModified,
    articleSection: post.category,
    inLanguage: 'en-US',
    author: { '@type': 'Organization', '@id': BUSINESS_ID, name: BUSINESS.name, url: absoluteUrl('/about-us') },
    publisher: { '@id': BUSINESS_ID },
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f1ece2] font-sans text-brand-dark">
      <SEO
        title={post.seoTitle ?? `${post.title} | AGS Stones`}
        description={description}
        image={post.image}
        type="article"
        article={{ publishedTime: post.datePublished, modifiedTime: post.dateModified, section: post.category }}
        breadcrumbs={[
          { name: 'Blog', path: '/blog' },
          { name: post.title, path: `/blog/${post.slug}` },
        ]}
        schema={[articleSchema, faqSchema(post.faqs, url)]}
      />
      <Header forceSolid={true} />

      <main className="flex-grow pt-24 md:pt-32 lg:pt-40">
        <article>
          {/* Article header */}
          <div className="mx-auto max-w-[1300px] px-5 sm:px-8">
            <nav aria-label="Breadcrumb" className="mb-6">
              <ol className="flex flex-wrap items-center gap-2 text-[15px] text-slate-600">
                <li><Link to="/" className="transition-colors hover:text-[#9c4a2c]">Home</Link></li>
                <li aria-hidden="true"><ChevronRight size={12} className="text-slate-400" /></li>
                <li><Link to="/blog" className="transition-colors hover:text-[#9c4a2c]">Blog</Link></li>
                <li aria-hidden="true"><ChevronRight size={12} className="text-slate-400" /></li>
                <li className="max-w-[220px] truncate font-semibold text-brand-dark sm:max-w-md" aria-current="page">{post.title}</li>
              </ol>
            </nav>

            <header className="mb-8 max-w-5xl">
              <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2">
                <span className="font-semibold text-clay">
                  {post.badge}
                </span>
                <span className="flex items-center gap-1.5 text-[15px] text-slate-600">
                  {post.dateModified !== post.datePublished && 'Updated '}
                  <time dateTime={post.dateModified}>{formatDate(post.dateModified)}</time>
                </span>
                <span className="flex items-center gap-1.5 text-[15px] text-slate-600">
                  {post.readTime}
                </span>
              </div>
              <h1 className="font-display text-[2.6rem] font-bold uppercase leading-[0.88] tracking-[-0.012em] sm:text-6xl lg:text-[5.2rem]">
                {post.title}
              </h1>

              <div className="mt-6 flex flex-col gap-3 border-y border-black/10 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3.5">
                  <div>
                    <p className="m-0 flex items-center gap-1.5 text-sm font-bold text-brand-dark">
                      Written by the AGS Stones Hardscape Team
                    </p>
                    <p className="m-0 text-sm text-slate-500">Hardscape installers based in {BUSINESS.address.city}, GA</p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 text-base font-semibold text-brand-dark">
                  Licensed &amp; Insured
                </span>
              </div>
            </header>

            <div className="mb-10 aspect-[16/9] w-full overflow-hidden bg-slate-200 md:mb-14 lg:aspect-[21/9]">
              <Img src={post.image} alt={post.alt} sizes="(min-width: 1152px) 1088px, 100vw" className="h-full w-full object-cover" fetchPriority="high" loading="eager" />
            </div>
          </div>

          {/* Body + sticky estimate sidebar */}
          <div className="mx-auto max-w-[1300px] px-5 sm:px-8">
            <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-14">
              <div className="min-w-0">
                {post.quickAnswer && (
                  <section className="mb-6 rounded-xl bg-[#1b1c1d] p-6 text-white sm:p-8">
                    <h2 className="m-0 mb-3 font-display text-2xl font-bold uppercase text-brand-gold">Short answer</h2>
                    <p className="m-0 text-lg leading-relaxed text-white/90">{post.quickAnswer}</p>
                  </section>
                )}
                <section className="mb-10 bg-[#d9cfbe] p-6 sm:p-8">
                  <div className="mb-4 flex items-center gap-2">
                    <h2 className="m-0 font-display text-2xl font-bold uppercase text-[#1b1c1d]">Key Takeaways</h2>
                  </div>
                  <ul className="divide-y divide-soot/15">
                    {post.keyTakeaways.map((t) => (
                      <li key={t} className="py-3 text-[17px] leading-relaxed">
                        <span>{t}</span>
                      </li>
                    ))}
                  </ul>
                </section>

                {/* Readable measure (~70ch); links in body copy use the darker amber for contrast on white */}
                <div className="mb-10 [&_.bg-brand-dark_a]:text-brand-gold [&_.bg-brand-gold.text-white]:text-brand-dark [&_a]:text-[#9c4a2c]">
                  <div className="max-w-[72ch]">{post.content}</div>
                </div>

                <EstimateBox className="mb-10 lg:hidden" />

                <section className="mb-10 border-t-2 border-soot pt-8">
                  <h2 className="mb-6 font-display text-3xl font-bold uppercase leading-[0.95] text-[#1b1c1d] sm:text-4xl">Common questions from homeowners</h2>
                  <div>
                    {post.faqs.map((faq) => (
                      <details key={faq.q} className="group border-b border-joint">
                        <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-4 py-4 [&::-webkit-details-marker]:hidden">
                          <h3 className="m-0 font-display text-2xl font-bold leading-[1.05]">{faq.q}</h3>
                          <span className="shrink-0 text-3xl leading-none transition-transform group-open:rotate-45">+</span>
                        </summary>
                        <p className="max-w-[68ch] pb-5 text-[17px] leading-relaxed text-slate-600">{faq.a}</p>
                      </details>
                    ))}
                  </div>
                </section>

                {post.sources && (
                  <section className="mb-10 border-t-2 border-soot pt-8">
                    <h2 className="mb-4 font-display text-2xl font-bold uppercase text-[#1b1c1d]">Sources</h2>
                    <ul className="space-y-2 text-[15px]">
                      {post.sources.map((s) => (
                        <li key={s.url}>
                          <a href={s.url} target="_blank" rel="noreferrer" className="break-words text-[#9c4a2c] underline underline-offset-2">{s.name}</a>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                <section className="mb-12 border-t-2 border-soot pt-8">
                  <h2 className="mb-8 font-display text-3xl font-bold uppercase leading-[0.95] text-[#1b1c1d]">Explore services &amp; local pages</h2>
                  <div className="grid grid-cols-1 gap-10 text-base sm:grid-cols-2">
                    <div>
                      <h3 className="mb-3 flex items-center gap-2 text-base font-semibold text-slate-500">
                        Related services
                      </h3>
                      <ul className="space-y-1">
                        {[...post.relatedServices, ...coreServices.filter((s) => !post.relatedServices.some((r) => r.path === s.path))].slice(0, 6).map((s) => (
                          <li key={s.path}>
                            <Link to={s.path} className="block py-1 text-slate-700 transition-colors hover:text-[#9c4a2c]">{s.name}</Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="sm:col-span-2">
                      <h3 className="mb-3 flex items-center gap-2 text-base font-semibold text-slate-500">
                        Service areas
                      </h3>
                      <ul className="space-y-1">
                        {cities.slice(0, 7).map((c) => (
                          <li key={c.id}>
                            <Link to={localPageUrl('stone-patios', c.id)} className="block py-1 text-slate-700 transition-colors hover:text-[#9c4a2c]">
                              Patios in {c.name}, GA
                            </Link>
                          </li>
                        ))}
                        <li><Link to="/service-areas" className="block py-1 font-bold text-brand-dark hover:text-[#9c4a2c]">All Service Areas</Link></li>
                      </ul>
                    </div>
                    <div className="sm:col-span-2 xl:col-span-1">
                      <h3 className="mb-3 flex items-center gap-2 text-base font-semibold text-slate-500">
                        More guides
                      </h3>
                      <ul className="gap-x-10 sm:columns-2">
                        {blogPosts.filter((p) => p.slug !== post.slug).map((p) => (
                          <li key={p.slug} className="break-inside-avoid">
                            <Link to={`/blog/${p.slug}`} className="block py-1.5 text-slate-700 transition-colors hover:text-[#9c4a2c]">{p.title}</Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </section>
              </div>

              <aside className="hidden lg:block" aria-label="Free estimate">
                <div className="sticky top-28 space-y-5">
                  <EstimateBox />
                  {post.relatedServices.length > 0 && (
                  <div className="border-t-2 border-soot pt-4">
                    <p className="mb-3 flex items-center gap-2 text-base font-semibold text-slate-500">
                      Services in this guide
                    </p>
                    <ul className="space-y-0.5">
                      {post.relatedServices.slice(0, 4).map((s) => (
                        <li key={s.path}>
                          <Link to={s.path} className="flex items-center justify-between gap-2 py-1.5 text-[15px] font-semibold text-slate-700 transition-colors hover:text-[#9c4a2c]">
                            {s.name} <ArrowRight size={14} className="shrink-0 text-[#9c4a2c]" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                  )}
                </div>
              </aside>
            </div>

            <section className="border-t border-black/10 pb-16 pt-12 md:pb-20">
              <div className="mb-8 flex items-end justify-between gap-4">
                <h2 className="font-display text-3xl font-bold uppercase leading-[0.95] text-[#1b1c1d] sm:text-4xl">Related guides</h2>
                <Link to="/blog" className="inline-flex min-h-[44px] shrink-0 items-center gap-1 font-display text-base font-bold uppercase tracking-wide text-brand-dark hover:text-[#9c4a2c]">
                  View all <ArrowRight size={16} className="text-[#9c4a2c]" />
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-[5px] md:grid-cols-3">
                {related.map((r) => (
                  <Link key={r.slug} to={`/blog/${r.slug}`} className="group flex flex-col bg-[#e4dccd] transition-colors hover:bg-[#d9cfbe]">
                    <div className="aspect-[16/10] overflow-hidden bg-slate-200">
                      <Img src={r.image} alt={r.alt} loading="lazy" decoding="async" sizes="(min-width: 768px) 33vw, 100vw" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    </div>
                    <div className="p-5 sm:p-6">
                      <span className="text-[15px] text-[#9c4a2c]">{r.badge}</span>
                      <h3 className="mt-2 font-display text-xl font-bold uppercase leading-[1] text-[#1b1c1d] transition-colors group-hover:text-[#9c4a2c]">{r.title}</h3>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          </div>
        </article>

        <CtaBand
          title="Planning a project like this?"
          text="Our in-house crews design and build driveways, patios, retaining walls and outdoor kitchens across North Metro Atlanta. We come out, measure and put a clear quote in writing."
        />
      </main>

      <Footer />
    </div>
  );
};
