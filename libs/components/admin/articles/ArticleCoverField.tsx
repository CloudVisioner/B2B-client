import { tr } from '../../../i18n';
import { ArticleItem, articleCover } from '../../articles/articleDisplay';
import { useArticleFormState } from './useArticleFormState';

interface ArticleCoverFieldProps {
  articleCoverImage: ReturnType<typeof useArticleFormState>['articleCoverImage'];
  setArticleCoverImage: ReturnType<typeof useArticleFormState>['setArticleCoverImage'];
  setArticleCoverImageFile: ReturnType<typeof useArticleFormState>['setArticleCoverImageFile'];
  handleCoverImageFileChange: any;
  isUploadingCoverImage: ReturnType<typeof useArticleFormState>['isUploadingCoverImage'];
}

export function ArticleCoverField({ articleCoverImage, setArticleCoverImage, setArticleCoverImageFile, handleCoverImageFileChange, isUploadingCoverImage }: ArticleCoverFieldProps) {
  return (
    <div>
      <label className="block text-sm font-semibold text-slate-700 mb-2">{tr('Article Cover Image')}</label>
      <div className="space-y-3">
        {articleCoverImage && (
          <div className="relative mx-auto w-full max-w-3xl overflow-hidden rounded-xl border border-slate-300 bg-slate-100 shadow-sm aspect-[1200/630]">
            <img
              src={articleCover({ articleCoverImage } as ArticleItem)}
              alt={tr('Cover preview')}
              className="h-full w-full object-contain object-center"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.style.display = 'none';
              }}
            />
            <button
              type="button"
              onClick={() => {
                setArticleCoverImage('');
                setArticleCoverImageFile(null);
              }}
              className="absolute top-2 right-2 p-2 bg-red-500 hover:bg-red-600 text-white rounded-full shadow-lg"
              title={tr('Remove cover image')}
            >
              <span translate="no" className="notranslate material-symbols-outlined text-sm">close</span>
            </button>
          </div>
        )}
        <label className="block cursor-pointer">
          <input
            type="file"
            accept="image/*"
            onChange={handleCoverImageFileChange}
            disabled={isUploadingCoverImage}
            className="hidden"
          />
          <div className="px-4 py-2 border-2 border-dashed border-slate-300 rounded-lg hover:border-indigo-500 hover:bg-indigo-50 transition-colors text-center">
            {isUploadingCoverImage ? (
              <span className="text-slate-500">{tr('Uploading...')}</span>
            ) : (
              <span className="text-slate-700 font-medium">
                {articleCoverImage ? tr('Change Cover Image') : tr('Upload Cover Image')}
              </span>
            )}
          </div>
        </label>
        <p className="text-xs text-slate-500">
          {tr('Upload a cover image that will appear on article cards. Recommended size: 1200x630px')}
        </p>
      </div>
    </div>
  );
}
