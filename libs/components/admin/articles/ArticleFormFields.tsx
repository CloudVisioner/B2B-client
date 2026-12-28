import { tr } from '../../../i18n';
import { ArticleEditor } from './ArticleEditor';
import { ArticleCoverField } from './ArticleCoverField';
import { ArticleStatusAndTags } from './ArticleStatusAndTags';
import { useArticleFormState } from './useArticleFormState';

type ArticleFormFieldsProps =
  Pick<ReturnType<typeof useArticleFormState>,
    'articleTitle' | 'setArticleTitle' | 'articleSlug' | 'setArticleSlug' | 'articleDescription'
    | 'setArticleDescription' | 'articleContent' | 'setArticleContent' | 'articleThumbnail'
    | 'setArticleThumbnail' | 'articleStatus' | 'editingArticle' | 'setArticleStatus' | 'articleCoverImage'
    | 'setArticleCoverImage' | 'setArticleCoverImageFile' | 'isUploadingCoverImage' | 'tagInput' | 'setTagInput'
    | 'tagsList'>
  & Record<'handleCoverImageFileChange' | 'handleTagInputKeyDown', any>
  & { handleAddTag: () => void; handleRemoveTag: (tagToRemove: string) => void };

type ArticleThumbnailFieldProps = Pick<ArticleFormFieldsProps, 'articleThumbnail' | 'setArticleThumbnail' | 'articleStatus' | 'editingArticle' | 'setArticleStatus'>;

function ArticleThumbnailField({ articleThumbnail, setArticleThumbnail, articleStatus, editingArticle, setArticleStatus }: ArticleThumbnailFieldProps) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-2">{tr('Thumbnail URL')}</label>
        <input
          type="url"
          value={articleThumbnail}
          onChange={(e) => setArticleThumbnail(e.target.value)}
          className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          placeholder="https://example.com/image.jpg"
        />
      </div>
      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-2">{tr('Status')}</label>
        <select
          value={articleStatus || editingArticle?.status || 'DRAFT'}
          onChange={(e) => setArticleStatus(e.target.value)}
          className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="DRAFT">{tr('Draft')}</option>
          <option value="PUBLISHED">{tr('Published')}</option>
        </select>
      </div>
    </div>
  );
}

export function ArticleFormFields({ articleTitle, setArticleTitle, articleSlug, setArticleSlug, articleDescription, setArticleDescription, articleContent, setArticleContent, articleThumbnail, setArticleThumbnail, articleStatus, editingArticle, setArticleStatus, articleCoverImage, setArticleCoverImage, setArticleCoverImageFile, handleCoverImageFileChange, isUploadingCoverImage, tagInput, setTagInput, handleTagInputKeyDown, handleAddTag, tagsList, handleRemoveTag }: ArticleFormFieldsProps) {
  return (
    <div className="p-6 space-y-4">
      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-2">{tr('Title *')}</label>
        <input
          type="text"
          value={articleTitle}
          onChange={(e) => setArticleTitle(e.target.value)}
          className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          placeholder={tr('Enter article title')}
        />
      </div>
      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-2">{tr('Slug *')}</label>
        <input
          type="text"
          value={articleSlug}
          onChange={(e) => setArticleSlug(e.target.value)}
          className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
          placeholder={tr('article-url-slug')}
        />
      </div>
      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-2">{tr('Short Description')}</label>
        <textarea
          rows={3}
          value={articleDescription}
          onChange={(e) => setArticleDescription(e.target.value)}
          className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          placeholder={tr('Brief description of the article')}
        />
      </div>
      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-2">{tr('Content *')}</label>
        <ArticleEditor
          content={articleContent}
          onChange={setArticleContent}
        />
      </div>
      <ArticleThumbnailField articleThumbnail={articleThumbnail} setArticleThumbnail={setArticleThumbnail} articleStatus={articleStatus} editingArticle={editingArticle} setArticleStatus={setArticleStatus} />
      <ArticleCoverField
        articleCoverImage={articleCoverImage}
        setArticleCoverImage={setArticleCoverImage}
        setArticleCoverImageFile={setArticleCoverImageFile}
        handleCoverImageFileChange={handleCoverImageFileChange}
        isUploadingCoverImage={isUploadingCoverImage}
      />
      <ArticleStatusAndTags
        tagInput={tagInput}
        setTagInput={setTagInput}
        handleTagInputKeyDown={handleTagInputKeyDown}
        handleAddTag={handleAddTag}
        tagsList={tagsList}
        handleRemoveTag={handleRemoveTag}
      />
    </div>
  );
}
