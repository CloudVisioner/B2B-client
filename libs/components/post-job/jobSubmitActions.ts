/** Checking and sending the post-job form. */
import { showToast } from '../../utils/toast';
import { tr } from '../../i18n';
import { deadlineError } from '../../utils/deadline';
import { ServiceRequestStatus, ServiceRequestInput } from '../../graphql/schema.generated';
import { FormData } from './jobFormModel';

type JobSubmitActionsProps =
  Record<'organizationId' | 'router' | 'setIsSubmitting' | 'createServiceRequest', any>
  & { form: FormData };

/** Validates the form, then creates the request as a draft or published. */
export function jobSubmitActions({ organizationId, router, form, setIsSubmitting, createServiceRequest }: JobSubmitActionsProps) {
  const handleSubmit = async (status: 'DRAFT' | 'PUBLISHED') => {
    if (!organizationId) {
      showToast(tr('Please create an organization first before posting a service request.'), 'error');
      router.push('/organizations');
      return;
    }

    // Validate required fields
    if (!form.title.trim()) {
      showToast(tr('Please enter a title for your service request.'), 'error');
      return;
    }
    if (!form.description.trim()) {
      showToast(tr('Please enter a description for your service request.'), 'error');
      return;
    }
    if (!form.category) {
      showToast(tr('Please select a category.'), 'error');
      return;
    }
    if (!form.budgetRange.trim()) {
      showToast(tr('Please enter a budget range.'), 'error');
      return;
    }
    const deadlineMsg = deadlineError(form.deadline);
    if (deadlineMsg) {
      showToast(deadlineMsg, 'error');
      return;
    }

    setIsSubmitting(true);

    try {
      const input: ServiceRequestInput = {
        reqTitle: form.title.trim(),
        reqDescription: form.description.trim(),
        reqBuyerOrgId: organizationId,
        reqCategory: form.category,
        reqBudgetRange: `$${Number(form.budgetRange.trim())}`,
        reqDeadline: new Date(form.deadline).toISOString(),
        reqUrgency: form.urgency,
        reqStatus: status === 'DRAFT' ? ServiceRequestStatus.DRAFT : ServiceRequestStatus.OPEN,
      };

      // Optional fields
      if (form.subcategory) {
        input.reqSubCategory = form.subcategory;
      }
      if (form.skills.length > 0) {
        input.reqSkillsNeeded = form.skills;
      }

      await createServiceRequest({
        variables: { input },
      });
    } catch (error) {
      // Error handled in onError callback
    }
  };

  return {
    handleSubmit,
  };
}
