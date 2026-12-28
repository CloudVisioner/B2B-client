import React from 'react';
import Link from 'next/link';
import { ArticleItem, articleCategory, articleCover, articleCoverAlt, formatArticleDate, readMinutes, localArticle } from './articleDisplay';
import { tr } from '../../i18n';

/** Card for the grid and for "Related articles": lifts on hover, the cover zooms. */
const ArticleCard: React.FC<{ article: ArticleItem }> = ({ article }) => {
  const cover = articleCover(article, 'card');
  return (
    <Link
      href={`/articles/${article.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-indigo-500 hover:shadow-xl dark:border-slate-700 dark:bg-slate-800 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-slate-200 dark:bg-slate-700">
        {cover && (
          <img
            src={cover}
            alt={articleCoverAlt(article)}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <span className="mb-3 w-fit rounded-full bg-indigo-50 px-3 py-1 text-sm font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-200">
          {tr(articleCategory(article))}
        </span>
        <h3 className="mb-2 text-xl font-bold leading-snug text-slate-900 transition-colors group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-300">
          {localArticle(article).title}
        </h3>
        <p className="mb-5 line-clamp-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">{localArticle(article).shortDescription}</p>
        <p className="mt-auto text-sm text-slate-500 dark:text-slate-400">{tr('{value} · {value2} min read', { value: formatArticleDate(article.publishedAt), value2: readMinutes(localArticle(article).body) })}</p>
      </div>
    </Link>
  );
};

export default ArticleCard;
