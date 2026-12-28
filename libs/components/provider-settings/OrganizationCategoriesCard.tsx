import { tr } from '../../i18n';
import { CATEGORIES } from '../../utils/categories';
import { SUBCATEGORIES } from './subcategories';
import { organizationInputHandlers } from './organizationInputHandlers';
import { useOrganizationForm } from './useOrganizationForm';

type OrganizationCategoriesCardProps =
  Pick<ReturnType<typeof organizationInputHandlers>, 'handleCategoryToggle' | 'handleSubCategoryToggle'>
  & Pick<ReturnType<typeof useOrganizationForm>, 'isEditMode' | 'formData'>;

function OrganizationCategoriesCardCategoriesSelection({ handleCategoryToggle, isEditMode, formData }: Pick<OrganizationCategoriesCardProps, 'handleCategoryToggle' | 'isEditMode' | 'formData'>) {
  return (
    <div>
      <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">
        {tr('Categories')}
      </label>
      <div className="flex flex-wrap gap-3">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.value}
            type="button"
            onClick={() => handleCategoryToggle(cat.value)}
            disabled={!isEditMode}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                formData.organizationCategories.includes(cat.value)
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              } ${!isEditMode ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
          >
            {tr(cat.label)}
          </button>
        ))}
      </div>
    </div>
  );
}

export function OrganizationCategoriesCard({ handleCategoryToggle, isEditMode, formData, handleSubCategoryToggle }: OrganizationCategoriesCardProps) {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8">
      <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">{tr('Categories & Subcategories')}</h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
        {tr('Select your organization\'s specialties to help buyers find you.')}
      </p>

      <div className="space-y-6">
        {/* Categories Selection */}
        <OrganizationCategoriesCardCategoriesSelection handleCategoryToggle={handleCategoryToggle} isEditMode={isEditMode} formData={formData} />

        {/* Subcategories - Show for all selected categories */}
        {formData.organizationCategories.length > 0 && (
          <div>
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">
              {tr('Subcategories')}
            </label>
            {formData.organizationCategories.map((category) => {
              const subCats = SUBCATEGORIES[category];
              if (!subCats || subCats.length === 0) return null;

              return (
                <div key={category} className="mb-4">
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                    {tr(CATEGORIES.find((c) => c.value === category)?.label)}
                  </p>
                  <div className="flex flex-wrap gap-3">
                    {subCats.map((subCat) => (
                      <button
                        key={subCat.value}
                        type="button"
                        onClick={() => handleSubCategoryToggle(subCat.value)}
                        disabled={!isEditMode}
                        className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                            formData.organizationSubCategories.includes(subCat.value)
                              ? 'bg-purple-600 text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                          } ${!isEditMode ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                      >
                        {tr(subCat.label)}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-2">
              {tr('Select subcategories for each category you\'ve chosen. You can select multiple subcategories.')}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
