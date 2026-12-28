import React, { useEffect, useMemo, useRef, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useQuery } from '@apollo/client';
import { ArrowLeft, ArrowRight, ChevronDown } from 'lucide-react';
import Footer from '../../libs/components/layout/Footer';
import { GET_ARTICLE_BY_SLUG, GET_PUBLISHED_ARTICLES } from '../../apollo/admin/query';
import ArticleCard from '../../libs/components/articles/ArticleCard';
import {
  authorName, localArticle, ArticleItem, PAGE_CONTAINER, articleCategory, articleCover, articleCoverAlt,
  formatArticleDate, readMinutes, sortNewest, withHeadingIds,
} from '../../libs/components/articles/articleDisplay';
import { tr } from '../../libs/i18n';

// 18px body text, about 70 characters per line (max-w-[70ch]), calm spacing
const BODY_STYLE = [
  'text-[18px] leading-[1.8] text-slate-700 dark:text-slate-300',
  '[&_h2]:mt-12 [&_h2]:mb-4 [&_h2]:scroll-mt-28 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:leading-snug [&_h2]:text-slate-900 dark:[&_h2]:text-white',
  '[&_h3]:mt-8 [&_h3]:mb-3 [&_h3]:text-xl [&_h3]:font-bold [&_h3]:text-slate-900 dark:[&_h3]:text-white',
  '[&_p]:mb-5',
  '[&_ul]:mb-6 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:mb-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:mb-2 [&_li]:pl-1',
  '[&_strong]:font-semibold [&_strong]:text-slate-900 dark:[&_strong]:text-white',
  '[&_a]:text-indigo-600 [&_a]:underline dark:[&_a]:text-indigo-300',
  '[&_blockquote]:my-6 [&_blockquote]:border-l-4 [&_blockquote]:border-indigo-400 [&_blockquote]:pl-5 [&_blockquote]:italic',
].join(' ');

const Shell: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="app-container">
    <main className="main-content min-h-screen bg-slate-50 dark:bg-slate-900">{children}</main>
    <Footer />
  </div>
);

function ArticleCover({ headings, goToSection, activeId }: Record<'headings' | 'goToSection', any> & { activeId: string }) {
  return (
    <ul className="space-y-1 border-l border-slate-200 dark:border-slate-700">
      {headings.map((h) => (
        <li key={h.id}>
          <a
            href={`#${h.id}`}
            onClick={(e) => goToSection(e, h.id)}
            aria-current={activeId === h.id ? 'location' : undefined}
            className={`-ml-px block border-l-2 py-1.5 pl-4 text-[15px] leading-snug transition-colors ${
              activeId === h.id
                ? 'border-indigo-600 font-semibold text-indigo-600 dark:border-indigo-400 dark:text-indigo-300'
                : 'border-transparent text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            {h.text}
          </a>
        </li>
      ))}
    </ul>
  );
}

function ArticleWithContents({ headings, mobileTocRef, tocList, html, tocRef }: Record<'headings' | 'mobileTocRef' | 'tocList' | 'tocRef', any> & { html: string }) {
  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,70ch)_260px] xl:gap-24">
      <div>
        {/* Contents (phone and tablet). Not <nav>: a global style pins every <nav> to the top of the screen. */}
        {headings.length > 1 && (
          <details
            ref={mobileTocRef}
            className="group mb-8 rounded-2xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800 lg:hidden"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 text-base font-bold text-slate-900 dark:text-white [&::-webkit-details-marker]:hidden">
              {tr('Contents')}{' '}<ChevronDown className="h-5 w-5 transition-transform group-open:rotate-180" />
            </summary>
            <div role="navigation" aria-label={tr('Contents')} className="max-h-[60vh] overflow-y-auto px-5 pb-4">
              {tocList}
            </div>
          </details>
        )}

        <div className={BODY_STYLE} dangerouslySetInnerHTML={{ __html: html }} />

        {/* Call to action */}
        <div className="mt-16 rounded-3xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 p-8 text-white shadow-lg shadow-indigo-500/20 sm:p-10">
          <h2 className="mb-2 text-2xl font-bold sm:text-3xl">{tr('Ready to find a provider?')}</h2>
          <p className="mb-6 max-w-xl text-lg text-white/90">
            {tr('Describe your job, receive quotes from providers and compare them in one place.')}
          </p>
          <Link
            href="/post-job"
            className="inline-flex items-center gap-2 rounded-xl bg-[#ffffff] px-6 py-3 text-base font-bold text-indigo-700 transition-all hover:-translate-y-0.5 hover:bg-indigo-50"
          >
            {tr('Post a job')}{' '}<ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </div>

      {/* Table of contents (desktop) */}
      {headings.length > 1 && (
        <aside className="hidden lg:block">
          <div ref={tocRef} role="navigation" aria-label={tr('Table of contents')} className="sticky top-28 max-h-[calc(100vh-8rem)] overflow-y-auto overscroll-contain">
            <p className="mb-4 text-base font-bold text-slate-900 dark:text-white">{tr('In this article')}</p>
            {tocList}
          </div>
        </aside>
      )}
    </div>
  );
}

type ArticleAllArticlesProps = Record<'article' | 'headings' | 'mobileTocRef' | 'tocList' | 'tocRef' | 'related', any>
  & { cover: string; html: string };

function ArticleAllArticles({ article, cover, headings, mobileTocRef, tocList, html, tocRef, related }: ArticleAllArticlesProps) {
  return (
    <article className={`${PAGE_CONTAINER} pb-20 pt-32 sm:pt-36`}>
      <Link
        href="/articles"
        className="mb-8 inline-flex items-center gap-2 text-base font-medium text-slate-600 transition-colors hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-300"
      >
        <ArrowLeft className="h-4 w-4" />{' '}{tr('All articles')}
      </Link>

      <header className="mb-10 max-w-3xl">
        <span className="mb-4 inline-block rounded-full bg-indigo-50 px-3 py-1 text-sm font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-200">
          {tr(articleCategory(article))}
        </span>
        <h1 className="mb-5 text-4xl font-bold leading-tight text-slate-900 dark:text-white sm:text-5xl">{article.title}</h1>
        <p className="mb-5 text-xl leading-relaxed text-slate-600 dark:text-slate-300">{article.shortDescription}</p>
        <p className="text-base text-slate-500 dark:text-slate-400">{tr('{ARTICLE_AUTHOR} · {value} · {value2} min read', { ARTICLE_AUTHOR: authorName(), value: formatArticleDate(article.publishedAt), value2: readMinutes(article.body) })}</p>
      </header>

      {cover && (
        <div className="mb-14 overflow-hidden rounded-3xl bg-slate-200 dark:bg-slate-700">
          <img src={cover} alt={articleCoverAlt(article)} className="h-[240px] w-full object-cover sm:h-[360px] lg:h-[440px]" />
        </div>
      )}

      <ArticleWithContents headings={headings} mobileTocRef={mobileTocRef} tocList={tocList} html={html} tocRef={tocRef} />

      {/* Related articles */}
      {related.length > 0 && (
        <section className="mt-24">
          <h2 className="mb-8 text-3xl font-bold text-slate-900 dark:text-white">{tr('Related articles')}</h2>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {related.map((a) => (
              <ArticleCard key={a._id} article={a} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}

function useTableOfContents({ headings }: { headings: any }) {
  const [activeId, setActiveId] = useState('');
  const tocRef = useRef<HTMLDivElement>(null);
  const mobileTocRef = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    if (headings.length === 0) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      let current = headings[0].id;
      for (const h of headings) {
        const el = document.getElementById(h.id);
        if (el && el.getBoundingClientRect().top <= 140) current = h.id;
      }
      setActiveId(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(frame);
    };
  }, [headings]);

  // A long list scrolls inside its own box: keep the active link in view there (the page does not move)
  useEffect(() => {
    const box = tocRef.current;
    const link = box?.querySelector<HTMLElement>('[aria-current="location"]');
    if (!box || !link) return;
    const b = box.getBoundingClientRect();
    const l = link.getBoundingClientRect();
    if (l.top < b.top) box.scrollTop -= b.top - l.top;
    else if (l.bottom > b.bottom) box.scrollTop += l.bottom - b.bottom;
  }, [activeId]);

  const goToSection = (event: React.MouseEvent, id: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    if (mobileTocRef.current) mobileTocRef.current.open = false;
    // one frame later, so the closed mobile box no longer shifts the target
    requestAnimationFrame(() => {
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      document.getElementById(id)?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
      window.history.replaceState(window.history.state, '', `#${id}`);
    });
  };

  return { goToSection, activeId, mobileTocRef, tocRef };
}

export default function ArticlePage() {
  const router = useRouter();
  const slug = typeof router.query.slug === 'string' ? router.query.slug : '';

  const { data, loading, error } = useQuery(GET_ARTICLE_BY_SLUG, {
    skip: !slug,
    variables: { slug },
    fetchPolicy: 'cache-and-network',
    errorPolicy: 'all',
  });
  const { data: listData } = useQuery(GET_PUBLISHED_ARTICLES, {
    variables: { input: { page: 1, limit: 50 } },
    fetchPolicy: 'cache-and-network',
    errorPolicy: 'all',
  });

  const original: ArticleItem | undefined = data?.getArticleBySlug;
  // memo: the table of contents below watches this object
  const article = useMemo(() => (original ? localArticle(original) : undefined), [original]);
  const { html, headings } = useMemo(() => withHeadingIds(article?.body || ''), [article?.body]);

  const related = useMemo(() => {
    if (!article) return [];
    const others = sortNewest((listData?.getPublishedArticles?.list || []) as ArticleItem[]).filter((a) => a.slug !== article.slug);
    const cat = articleCategory(article);
    // same category first, then the newest of the rest
    return [...others.filter((a) => articleCategory(a) === cat), ...others.filter((a) => articleCategory(a) !== cat)].slice(0, 3);
  }, [article, listData]);

  // Table of contents: the active section is the last heading that has passed under the header
  const { goToSection, activeId, mobileTocRef, tocRef } = useTableOfContents({ headings });

  const tocList = (
    <ArticleCover headings={headings} goToSection={goToSection} activeId={activeId} />
  );

  if (!slug || (loading && !article)) {
    return (
      <Shell>
        <div className="flex min-h-[70vh] items-center justify-center">
          <div className="inline-block h-12 w-12 animate-spin rounded-full border-b-2 border-indigo-600" />
        </div>
      </Shell>
    );
  }

  if (!article) {
    return (
      <Shell>
        <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
          <h1 className="mb-3 text-3xl font-bold text-slate-900 dark:text-white">{tr('Article not found')}</h1>
          <p className="mb-6 text-lg text-slate-600 dark:text-slate-300">
            {error ? tr('We could not load this article.') : tr('The article you are looking for does not exist.')}
          </p>
          <Link href="/articles" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-300">
            {tr('Back to articles')}
          </Link>
        </div>
      </Shell>
    );
  }

  const cover = articleCover(article);

  return (
    <Shell>
      <Head>
        <title>{article.title} | SME Connect</title>
        {article.shortDescription && <meta name="description" content={article.shortDescription} />}
      </Head>

      <ArticleAllArticles article={article} cover={cover} headings={headings} mobileTocRef={mobileTocRef} tocList={tocList} html={html} tocRef={tocRef} related={related} />
    </Shell>
  );
}
