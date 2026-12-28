import { tr } from '../../i18n';
import { useProfileForm } from './hooks/useProfileForm';
import { useProfileData } from './hooks/useProfileData';

interface ProfileCardHeaderProps {
  isEditMode: ReturnType<typeof useProfileForm>['isEditMode'];
  setIsEditMode: ReturnType<typeof useProfileForm>['setIsEditMode'];
  refetchProfile: ReturnType<typeof useProfileData>['refetchProfile'];
}

export function ProfileCardHeader({ isEditMode, setIsEditMode, refetchProfile }: ProfileCardHeaderProps) {
  return (
    <div className="flex items-start justify-between mb-6">
        <div>
    <h3 className="text-lg font-bold text-slate-900 dark:text-white">{tr('Profile Information')}</h3>
    <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{tr('Manage your personal information')}</p>
        </div>
        {!isEditMode && (
          <button
            onClick={() => setIsEditMode(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold text-[var(--primary)] hover:bg-indigo-50 dark:hover:bg-slate-800 border border-indigo-200 dark:border-slate-700 transition-colors"
          >
            <span translate="no" className="notranslate material-symbols-outlined text-lg">edit</span>
            {tr('Edit')}
          </button>
        )}
        {isEditMode && (
          <button
            onClick={() => {
              setIsEditMode(false);
        refetchProfile();
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors"
          >
            <span translate="no" className="notranslate material-symbols-outlined text-lg">close</span>
            {tr('Cancel')}
          </button>
        )}
      </div>
  );
}
