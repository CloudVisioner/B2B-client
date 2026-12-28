import { tr } from '../../../i18n';
import { useArticleFormState } from './useArticleFormState';

type ArticleModalActionsProps =
  Pick<ReturnType<typeof useArticleFormState>,
    'setIsCreating' | 'setEditingArticle' | 'setArticleContent' | 'setArticleTitle' | 'setArticleSlug'
    | 'setArticleDescription' | 'setArticleThumbnail' | 'setArticleCoverImage' | 'setArticleCoverImageFile'
    | 'setArticleStatus' | 'setArticleTags' | 'setTagsList' | 'setTagInput' | 'editingArticle'>
  & { handleSaveArticle: (isDraft: boolean) => Promise<void> };

export function ArticleModalActions({ setIsCreating, setEditingArticle, setArticleContent, setArticleTitle, setArticleSlug, setArticleDescription, setArticleThumbnail, setArticleCoverImage, setArticleCoverImageFile, setArticleStatus, setArticleTags, setTagsList, setTagInput, handleSaveArticle, editingArticle }: ArticleModalActionsProps) {
  return (
    <div className="p-6 border-t border-slate-200 flex items-center justify-end gap-3">
      <button
        onClick={() => {
          setIsCreating(false);
          setEditingArticle(null);
          setArticleContent('');
          setArticleTitle('');
          setArticleSlug('');
          setArticleDescription('');
          setArticleThumbnail('');
          setArticleCoverImage('');
          setArticleCoverImageFile(null);
          setArticleStatus('DRAFT');
          setArticleTags('');
          setTagsList([]);
          setTagInput('');
        }}
        className="px-4 py-2 text-slate-700 hover:bg-slate-100 rounded-lg font-semibold"
      >
        {tr('Cancel')}
      </button>
      <button
        onClick={() => handleSaveArticle(true)}
        className="px-4 py-2 bg-slate-600 hover:bg-slate-700 text-white rounded-lg font-semibold"
      >
        {tr('Save Draft')}
      </button>
      <button
        onClick={() => handleSaveArticle(false)}
        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold"
      >
        {editingArticle ? tr('Update') : tr('Publish')}
      </button>
    </div>
  );
}
