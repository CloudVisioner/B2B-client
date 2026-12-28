import { JobPreviewDetails } from './JobPreviewDetails';
import { tr } from '../../i18n';
import { useJobFormState } from './useJobFormState';
import { useBuyerOrganizationLookup } from './useBuyerOrganizationLookup';

interface JobReviewStepProps {
  setStep: ReturnType<typeof useJobFormState>['setStep'];
  userOrganization: ReturnType<typeof useBuyerOrganizationLookup>['userOrganization'];
  form: ReturnType<typeof useJobFormState>['form'];
}

export function JobReviewStep({ setStep, userOrganization, form }: JobReviewStepProps) {
  return (
    <>
      {/* Full preview */}
      <JobPreviewDetails setStep={setStep} userOrganization={userOrganization} form={form} />

      {/* Terms note */}
      <div className="flex items-start gap-3 p-5 bg-amber-50 border border-amber-100 rounded-xl">
        <span translate="no" className="notranslate material-symbols-outlined text-amber-600 text-xl mt-0.5">info</span>
        <div>
          <p className="text-sm font-bold text-amber-900">{tr('Before you post')}</p>
          <p className="text-xs text-amber-700 mt-0.5 leading-relaxed">
            {tr('By publishing this request, you agree to SME Connect\'s Terms of Service. Providers will be able to view your request and submit quotes. You can edit or close this request at any time.')}
          </p>
        </div>
      </div>
    </>
  );
}
