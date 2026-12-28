import { tr } from '../../../i18n';
import { articleCover } from '../../articles/articleDisplay';
import { codeLabel } from '../../../i18n/labels';
import { useArticlesData } from './useArticlesData';
import { useArticleFormState } from './useArticleFormState';

type ArticlesTableProps =
  Pick<ReturnType<typeof useArticlesData>, 'articlesLoading' | 'articlesError'>
  & Pick<ReturnType<typeof useArticleFormState>,
    'setEditingArticle' | 'setArticleTitle' | 'setArticleSlug' | 'setArticleDescription' | 'setArticleContent'
    | 'setArticleThumbnail' | 'setArticleCoverImage' | 'setArticleCoverImageFile' | 'setArticleStatus'
    | 'setTagsList' | 'setArticleTags' | 'setIsCreating'>
  & {
    articles: any; formatDate: (dateString: string) => string;
    handleUnpublishArticle: (articleId: string) => Promise<void>;
    handlePublishArticle: (articleId: string) => Promise<void>;
    handleDeleteArticle: (articleId: string) => Promise<void>;
  };

function ArticlesTableHead({ article }: { article: any }) {
  return (
    <td className="px-6 py-4">
      <div className="flex items-center gap-3">
        {(article.articleCoverImage || article.thumbnail) && (
          <img
            src={articleCover(article, 'card')}
            alt={article.title}
            className="w-12 h-12 object-cover rounded-lg"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.style.display = 'none';
            }}
          />
        )}
        <span className="text-sm font-semibold text-slate-900">{article.title}</span>
      </div>
    </td>
  );
}

type ArticleRowProps = Pick<ArticlesTableProps, 'setEditingArticle' | 'setArticleTitle' | 'setArticleSlug' | 'setArticleDescription' | 'setArticleContent' | 'setArticleThumbnail' | 'setArticleCoverImage' | 'setArticleCoverImageFile' | 'setArticleStatus' | 'setTagsList' | 'setArticleTags' | 'setIsCreating' | 'handleUnpublishArticle' | 'handlePublishArticle' | 'handleDeleteArticle'>
  & { article: any };

function ArticleRow({ setEditingArticle, article, setArticleTitle, setArticleSlug, setArticleDescription, setArticleContent, setArticleThumbnail, setArticleCoverImage, setArticleCoverImageFile, setArticleStatus, setTagsList, setArticleTags, setIsCreating, handleUnpublishArticle, handlePublishArticle, handleDeleteArticle }: ArticleRowProps) {
  return (
    <td className="px-6 py-4">
      <div className="flex items-center gap-2">
        <button
          onClick={() => {
            setEditingArticle(article);
            setArticleTitle(article.title);
            setArticleSlug(article.slug);
            setArticleDescription(article.shortDescription || '');
            setArticleContent(article.body || '');
            setArticleThumbnail(article.thumbnail || '');
            setArticleCoverImage(article.articleCoverImage || '');
            setArticleCoverImageFile(null);
            setArticleStatus(article.status);
            setTagsList(article.tags || []);
            setArticleTags((article.tags || []).join(', '));
            setIsCreating(true);
          }}
          className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg"
          title={tr('Edit')}
        >
          <span translate="no" className="notranslate material-symbols-outlined text-lg">edit</span>
        </button>
        {article.status === 'PUBLISHED' ? (
          <button
            onClick={() => handleUnpublishArticle(article._id)}
            className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg"
            title={tr('Unpublish')}
          >
            <span translate="no" className="notranslate material-symbols-outlined text-lg">visibility_off</span>
          </button>
        ) : (
          <button
            onClick={() => handlePublishArticle(article._id)}
            className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg"
            title={tr('Publish')}
          >
            <span translate="no" className="notranslate material-symbols-outlined text-lg">publish</span>
          </button>
        )}
        <button
          onClick={() => handleDeleteArticle(article._id)}
          className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
          title={tr('Delete')}
        >
          <span translate="no" className="notranslate material-symbols-outlined text-lg">delete</span>
        </button>
      </div>
    </td>
  );
}

export function ArticlesTable({ articlesLoading, articlesError, articles, formatDate, setEditingArticle, setArticleTitle, setArticleSlug, setArticleDescription, setArticleContent, setArticleThumbnail, setArticleCoverImage, setArticleCoverImageFile, setArticleStatus, setTagsList, setArticleTags, setIsCreating, handleUnpublishArticle, handlePublishArticle, handleDeleteArticle }: ArticlesTableProps) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase">{tr('Title')}</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase">{tr('Slug')}</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase">{tr('Status')}</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase">{tr('Created')}</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase">{tr('Updated')}</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase">{tr('Actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {articlesLoading ? (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                  {tr('Loading articles...')}
                </td>
              </tr>
            ) : articlesError ? (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-red-500">{tr('Error loading articles: {message}', { message: articlesError.message })}</td>
              </tr>
            ) : articles.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                  {tr('No articles found')}
                </td>
              </tr>
            ) : (
              articles.map((article: any) => (
              <tr key={article._id} className="hover:bg-slate-50">
                <ArticlesTableHead article={article} />
                <td className="px-6 py-4"><span className="text-sm font-mono text-slate-500">{article.slug}</span></td>
                <td className="px-6 py-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            article.status === 'PUBLISHED' ? 'bg-emerald-100 text-emerald-700' :
                            'bg-amber-100 text-amber-700'
                          }`}>{codeLabel('article', article.status)}</span>
                </td>
                <td className="px-6 py-4"><span className="text-sm text-slate-500">{formatDate(article.createdAt)}</span></td>
                <td className="px-6 py-4"><span className="text-sm text-slate-500">{formatDate(article.updatedAt)}</span></td>
                <ArticleRow setEditingArticle={setEditingArticle} article={article} setArticleTitle={setArticleTitle} setArticleSlug={setArticleSlug} setArticleDescription={setArticleDescription} setArticleContent={setArticleContent} setArticleThumbnail={setArticleThumbnail} setArticleCoverImage={setArticleCoverImage} setArticleCoverImageFile={setArticleCoverImageFile} setArticleStatus={setArticleStatus} setTagsList={setTagsList} setArticleTags={setArticleTags} setIsCreating={setIsCreating} handleUnpublishArticle={handleUnpublishArticle} handlePublishArticle={handlePublishArticle} handleDeleteArticle={handleDeleteArticle} />
              </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
