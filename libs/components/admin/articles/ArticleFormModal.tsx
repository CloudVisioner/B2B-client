import { tr } from '../../../i18n';
import { ArticleFormFields } from './ArticleFormFields';
import { ArticleModalActions } from './ArticleModalActions';
import { useArticleFormState } from './useArticleFormState';

interface ArticleFormModalProps {
  editingArticle: ReturnType<typeof useArticleFormState>['editingArticle'];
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
  articleTitle: ReturnType<typeof useArticleFormState>['articleTitle'];
  articleSlug: ReturnType<typeof useArticleFormState>['articleSlug'];
  articleDescription: ReturnType<typeof useArticleFormState>['articleDescription'];
  articleContent: ReturnType<typeof useArticleFormState>['articleContent'];
  articleThumbnail: ReturnType<typeof useArticleFormState>['articleThumbnail'];
  articleStatus: ReturnType<typeof useArticleFormState>['articleStatus'];
  articleCoverImage: ReturnType<typeof useArticleFormState>['articleCoverImage'];
  handleCoverImageFileChange: any;
  isUploadingCoverImage: ReturnType<typeof useArticleFormState>['isUploadingCoverImage'];
  tagInput: ReturnType<typeof useArticleFormState>['tagInput'];
  handleTagInputKeyDown: any;
  handleAddTag: () => void;
  tagsList: ReturnType<typeof useArticleFormState>['tagsList'];
  handleRemoveTag: (tagToRemove: string) => void;
  handleSaveArticle: (isDraft: boolean) => Promise<void>;
}

export function ArticleFormModal({ editingArticle, setIsCreating, setEditingArticle, setArticleContent, setArticleTitle, setArticleSlug, setArticleDescription, setArticleThumbnail, setArticleCoverImage, setArticleCoverImageFile, setArticleStatus, setArticleTags, setTagsList, setTagInput, articleTitle, articleSlug, articleDescription, articleContent, articleThumbnail, articleStatus, articleCoverImage, handleCoverImageFileChange, isUploadingCoverImage, tagInput, handleTagInputKeyDown, handleAddTag, tagsList, handleRemoveTag, handleSaveArticle }: ArticleFormModalProps) {
  return (
    <div className="bg-white rounded-2xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-y-auto">
      <div className="p-6 border-b border-slate-200 flex items-center justify-between">
        <h3 className="text-xl font-bold text-slate-900">
          {editingArticle ? tr('Edit Article') : tr('Create New Article')}
        </h3>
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
          className="p-2 hover:bg-slate-100 rounded-lg"
        >
          <span translate="no" className="notranslate material-symbols-outlined text-slate-600">close</span>
        </button>
      </div>
      <ArticleFormFields
        articleTitle={articleTitle}
        setArticleTitle={setArticleTitle}
        articleSlug={articleSlug}
        setArticleSlug={setArticleSlug}
        articleDescription={articleDescription}
        setArticleDescription={setArticleDescription}
        articleContent={articleContent}
        setArticleContent={setArticleContent}
        articleThumbnail={articleThumbnail}
        setArticleThumbnail={setArticleThumbnail}
        articleStatus={articleStatus}
        editingArticle={editingArticle}
        setArticleStatus={setArticleStatus}
        articleCoverImage={articleCoverImage}
        setArticleCoverImage={setArticleCoverImage}
        setArticleCoverImageFile={setArticleCoverImageFile}
        handleCoverImageFileChange={handleCoverImageFileChange}
        isUploadingCoverImage={isUploadingCoverImage}
        tagInput={tagInput}
        setTagInput={setTagInput}
        handleTagInputKeyDown={handleTagInputKeyDown}
        handleAddTag={handleAddTag}
        tagsList={tagsList}
        handleRemoveTag={handleRemoveTag}
      />
      <ArticleModalActions
        setIsCreating={setIsCreating}
        setEditingArticle={setEditingArticle}
        setArticleContent={setArticleContent}
        setArticleTitle={setArticleTitle}
        setArticleSlug={setArticleSlug}
        setArticleDescription={setArticleDescription}
        setArticleThumbnail={setArticleThumbnail}
        setArticleCoverImage={setArticleCoverImage}
        setArticleCoverImageFile={setArticleCoverImageFile}
        setArticleStatus={setArticleStatus}
        setArticleTags={setArticleTags}
        setTagsList={setTagsList}
        setTagInput={setTagInput}
        handleSaveArticle={handleSaveArticle}
        editingArticle={editingArticle}
      />
    </div>
  );
}
