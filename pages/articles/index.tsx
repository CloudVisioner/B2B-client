import React, { useMemo, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useQuery } from '@apollo/client';
import { ArrowRight } from 'lucide-react';
import Footer from '../../libs/components/layout/Footer';
import { GET_PUBLISHED_ARTICLES } from '../../apollo/admin/query';
import ArticleCard from '../../libs/components/articles/ArticleCard';
import {
  authorName,
  localArticle,
  ARTICLE_CATEGORIES,
  ArticleItem,
  PAGE_CONTAINER,
  articleCategory,
  articleCover,
  articleCoverAlt,
  formatArticleDate,
  readMinutes,
  sortNewest,
} from '../../libs/components/articles/articleDisplay';
import { tr, msg } from '../../libs/i18n';

export default function ArticlesPage() {
  const [category, setCategory] = useState<string>(msg('All'));
  const { data, loading, error } = useQuery(GET_PUBLISHED_ARTICLES, {
    variables: { input: { page: 1, limit: 50 } },
    fetchPolicy: 'cache-and-network',
    errorPolicy: 'all',
  });

  const all: ArticleItem[] = useMemo(() => sortNewest(data?.getPublishedArticles?.list || []).map(localArticle), [data]);
  const shown = category === 'All' ? all : all.filter((a) => articleCategory(a) === category);
  const featured = shown[0];
  const rest = shown.slice(1);

  const chip = (on: boolean) =>
    `rounded-full border px-4 py-2 text-base font-semibold transition-all ${
      on
        ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm'
        : 'border-slate-200 bg-white text-slate-600 hover:border-indigo-400 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:text-indigo-300'
    }`;

  return (
    <div className="app-container">
      <Head>
        <title>{tr('Articles | SME Connect')}</title>
      </Head>
      <main className="main-content min-h-screen bg-slate-50 dark:bg-slate-900">
        <div className={`${PAGE_CONTAINER} pb-20 pt-32 sm:pt-36`}>
          {/* Title */}
          <header className="mb-10 max-w-3xl">
            <p className="mb-3 text-base font-bold text-indigo-600 dark:text-indigo-400">{tr('Articles')}</p>
            <h1 className="mb-4 text-4xl font-bold text-slate-900 dark:text-white sm:text-5xl">{tr('Guides for hiring with confidence')}</h1>
            <p className="text-lg leading-relaxed text-slate-600 dark:text-slate-300">
              {tr('Practical advice for small business owners: how to describe a job, compare quotes, understand prices and work well with providers.')}
            </p>
          </header>

          {/* Category chips */}
          <div className="mb-10 flex flex-wrap gap-2" role="group" aria-label={tr('Filter by category')}>
            {[msg('All'), ...ARTICLE_CATEGORIES].map((c) => (
              <button key={c} type="button" aria-pressed={category === c} onClick={() => setCategory(c)} className={chip(category === c)}>
                {tr(c)}
              </button>
            ))}
          </div>

          {loading && all.length === 0 ? (
            <div className="py-24 text-center">
              <div className="inline-block h-12 w-12 animate-spin rounded-full border-b-2 border-indigo-600" />
              <p className="mt-4 text-slate-600 dark:text-slate-400">{tr('Loading articles...')}</p>
            </div>
          ) : error && all.length === 0 ? (
            <div className="py-24 text-center">
              <h2 className="mb-2 text-xl font-bold text-slate-900 dark:text-white">{tr('Could not load the articles')}</h2>
              <p className="text-slate-600 dark:text-slate-400">{tr('Please try again in a moment.')}</p>
            </div>
          ) : shown.length === 0 ? (
            <div className="py-24 text-center">
              <h2 className="mb-2 text-xl font-bold text-slate-900 dark:text-white">{tr('No articles here yet')}</h2>
              <p className="text-slate-600 dark:text-slate-400">{tr('Try another category.')}</p>
            </div>
          ) : (
            <>
              {/* Featured article */}
              {featured && (
                <Link
                  href={`/articles/${featured.slug}`}
                  className="group mb-12 grid overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-indigo-500 hover:shadow-xl dark:border-slate-700 dark:bg-slate-800 lg:grid-cols-2 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-slate-200 dark:bg-slate-700 lg:aspect-auto lg:min-h-[420px]">
                    {articleCover(featured) && (
                      <img
                        src={articleCover(featured)}
                        alt={articleCoverAlt(featured)}
                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                      />
                    )}
                  </div>
                  <div className="flex flex-col justify-center p-8 sm:p-12">
                    <span className="mb-4 w-fit rounded-full bg-indigo-50 px-3 py-1 text-sm font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-200">
                      {tr(articleCategory(featured))}
                    </span>
                    <h2 className="mb-4 text-3xl font-bold leading-tight text-slate-900 dark:text-white sm:text-4xl">{featured.title}</h2>
                    <p className="mb-6 text-lg leading-relaxed text-slate-600 dark:text-slate-300">{featured.shortDescription}</p>
                    <p className="mb-6 text-base text-slate-500 dark:text-slate-400">{tr('{ARTICLE_AUTHOR} · {value} · {value2} min read', { ARTICLE_AUTHOR: authorName(), value: formatArticleDate(featured.publishedAt), value2: readMinutes(featured.body) })}</p>
                    <span className="inline-flex items-center gap-2 text-base font-bold text-indigo-600 transition-all group-hover:gap-3 dark:text-indigo-300">
                      {tr('Read article')}{' '}<ArrowRight className="h-5 w-5" />
                    </span>
                  </div>
                </Link>
              )}

              {/* Grid */}
              {rest.length > 0 && (
                <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
                  {rest.map((article) => (
                    <ArticleCard key={article._id} article={article} />
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
