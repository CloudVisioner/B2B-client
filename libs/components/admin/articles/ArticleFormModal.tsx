import { tr } from '../../../i18n';
import { ArticleFormFields } from './ArticleFormFields';
import { ArticleModalActions } from './ArticleModalActions';
import { useArticleFormState } from './useArticleFormState';

type ArticleFormModalProps =
  Pick<ReturnType<typeof useArticleFormState>,
    'editingArticle' | 'setIsCreating' | 'setEditingArticle' | 'setArticleContent' | 'setArticleTitle'
    | 'setArticleSlug' | 'setArticleDescription' | 'setArticleThumbnail' | 'setArticleCoverImage'
    | 'setArticleCoverImageFile' | 'setArticleStatus' | 'setArticleTags' | 'setTagsList' | 'setTagInput'
    | 'articleTitle' | 'articleSlug' | 'articleDescription' | 'articleContent' | 'articleThumbnail'
    | 'articleStatus' | 'articleCoverImage' | 'isUploadingCoverImage' | 'tagInput' | 'tagsList'>
  & Record<'handleCoverImageFileChange' | 'handleTagInputKeyDown', any>
  & {
    handleAddTag: () => void; handleRemoveTag: (tagToRemove: string) => void;
    handleSaveArticle: (isDraft: boolean) => Promise<void>;
  };

type ArticleFormModalFooterProps = Pick<ArticleFormModalProps, 'setIsCreating' | 'setEditingArticle' | 'setArticleContent' | 'setArticleTitle' | 'setArticleSlug' | 'setArticleDescription' | 'setArticleThumbnail' | 'setArticleCoverImage' | 'setArticleCoverImageFile' | 'setArticleStatus' | 'setArticleTags' | 'setTagsList' | 'setTagInput'>;

function ArticleFormModalFooter({ setIsCreating, setEditingArticle, setArticleContent, setArticleTitle, setArticleSlug, setArticleDescription, setArticleThumbnail, setArticleCoverImage, setArticleCoverImageFile, setArticleStatus, setArticleTags, setTagsList, setTagInput }: ArticleFormModalFooterProps) {
  return (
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
  );
}

export function ArticleFormModal({ editingArticle, setIsCreating, setEditingArticle, setArticleContent, setArticleTitle, setArticleSlug, setArticleDescription, setArticleThumbnail, setArticleCoverImage, setArticleCoverImageFile, setArticleStatus, setArticleTags, setTagsList, setTagInput, articleTitle, articleSlug, articleDescription, articleContent, articleThumbnail, articleStatus, articleCoverImage, handleCoverImageFileChange, isUploadingCoverImage, tagInput, handleTagInputKeyDown, handleAddTag, tagsList, handleRemoveTag, handleSaveArticle }: ArticleFormModalProps) {
  return (
    <div className="bg-white rounded-2xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-y-auto">
      <div className="p-6 border-b border-slate-200 flex items-center justify-between">
        <h3 className="text-xl font-bold text-slate-900">
          {editingArticle ? tr('Edit Article') : tr('Create New Article')}
        </h3>
        <ArticleFormModalFooter setIsCreating={setIsCreating} setEditingArticle={setEditingArticle} setArticleContent={setArticleContent} setArticleTitle={setArticleTitle} setArticleSlug={setArticleSlug} setArticleDescription={setArticleDescription} setArticleThumbnail={setArticleThumbnail} setArticleCoverImage={setArticleCoverImage} setArticleCoverImageFile={setArticleCoverImageFile} setArticleStatus={setArticleStatus} setArticleTags={setArticleTags} setTagsList={setTagsList} setTagInput={setTagInput} />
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
