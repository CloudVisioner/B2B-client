import { tr } from '../../../i18n';
import { useArticleFormState } from './useArticleFormState';

interface ArticleStatusAndTagsProps {
  tagInput: ReturnType<typeof useArticleFormState>['tagInput'];
  setTagInput: ReturnType<typeof useArticleFormState>['setTagInput'];
  handleTagInputKeyDown: any;
  handleAddTag: () => void;
  tagsList: ReturnType<typeof useArticleFormState>['tagsList'];
  handleRemoveTag: (tagToRemove: string) => void;
}

export function ArticleStatusAndTags({ tagInput, setTagInput, handleTagInputKeyDown, handleAddTag, tagsList, handleRemoveTag }: ArticleStatusAndTagsProps) {
  return (
    <div>
      <label className="block text-sm font-semibold text-slate-700 mb-2">{tr('Tags')}</label>
      <div className="space-y-3">
        {/* Tag Input */}
        <div className="flex gap-2">
          <input
            type="text"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={handleTagInputKeyDown}
            className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder={tr('Enter tag and press Enter')}
          />
          <button
            type="button"
            onClick={handleAddTag}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold transition-colors"
          >
            {tr('Add')}
          </button>
        </div>

        {/* Tags Display */}
        {tagsList.length > 0 && (
          <div className="flex flex-wrap gap-2 p-3 bg-slate-50 rounded-lg border border-slate-200">
            {tagsList.map((tag, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-purple-100 text-purple-700 rounded-full text-sm font-semibold"
              >
                {tag}
                <button
                  type="button"
                  onClick={() => handleRemoveTag(tag)}
                  className="hover:bg-purple-200 rounded-full p-0.5 transition-colors"
                  title={tr('Remove tag')}
                >
                  <span translate="no" className="notranslate material-symbols-outlined text-sm">close</span>
                </button>
              </span>
            ))}
          </div>
        )}

        {/* Helper Text */}
        <p className="text-xs text-slate-500">
          {tr('Add tags to help categorize your article. Press Enter or click Add to add a tag.')}
        </p>
      </div>
    </div>
  );
}
