import { tr } from '../../../i18n';
import { useArticleFormState } from './useArticleFormState';

interface ArticleModalActionsProps {
  setIsCreating: ReturnType<typeof useArticleFormState>['setIsCreating'];
  setEditingArticle: ReturnType<typeof useArticleFormState>['setEditingArticle'];
  setArticleContent: ReturnType<typeof useArticleFormState>['setArticleContent'];
  setArticleTitle: ReturnType<typeof useArticleFormState>['setArticleTitle'];
  setArticleSlug: ReturnType<typeof useArticleFormState>['setArticleSlug'];
  setArticleDescription: ReturnType<typeof useArticleFormState>['setArticleDescription'];
  setArticleThumbnail: ReturnType<typeof useArticleFormState>['setArticleThumbnail'];
  setArticleCoverImage: ReturnType<typeof useArticleFormState>['setArticleCoverImage'];
  setArticleCoverImageFile: ReturnType<typeof useArticleFormState>['setArticleCoverImageFile'];
  setArticleStatus: ReturnType<typeof useArticleFormState>['setArticleStatus'];
  setArticleTags: ReturnType<typeof useArticleFormState>['setArticleTags'];
  setTagsList: ReturnType<typeof useArticleFormState>['setTagsList'];
  setTagInput: ReturnType<typeof useArticleFormState>['setTagInput'];
  handleSaveArticle: (isDraft: boolean) => Promise<void>;
  editingArticle: ReturnType<typeof useArticleFormState>['editingArticle'];
}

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
