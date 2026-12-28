/** Builds the update from the edit form. */
import { ServiceRequestUpdate } from '../../graphql/schema.generated';
import { deadlineError } from '../../utils/deadline';
import { showToast } from '../../utils/toast';
import { firstAmount } from './requestDisplay';

/** Sends only what should change: a saved budget range or deadline is not rewritten unless edited. */
export async function saveRequestEdit(formData: any, editingRequest: any, updateServiceRequest: (options: any) => Promise<any>) {
  try {
    const input: ServiceRequestUpdate = {
      _id: editingRequest._id,
    };

    if (formData.title) input.reqTitle = formData.title.trim();
    if (formData.description) input.reqDescription = formData.description.trim();
    // Sent only when changed, so a saved range like "3,000 - 5,000" is not cut to one number.
    if (formData.budgetRange && formData.budgetRange !== firstAmount(editingRequest.reqBudgetRange)) {
      input.reqBudgetRange = '$' + Number(formData.budgetRange).toLocaleString('en-US');
    }
    const oldDeadline = editingRequest.reqDeadline ? new Date(editingRequest.reqDeadline).toISOString().split('T')[0] : '';
    if (formData.deadline && formData.deadline !== oldDeadline) {
      const deadlineMsg = deadlineError(formData.deadline);
      if (deadlineMsg) {
        showToast(deadlineMsg, 'error');
        return;
      }
      input.reqDeadline = new Date(formData.deadline).toISOString();
    }
    if (formData.category) {
      input.reqCategory = formData.category;
      input.reqSubCategory = formData.subcategory || null;
    }
    input.reqUrgency = formData.urgency;
    input.reqSkillsNeeded = formData.skills;
    // Note: reqStatus is not updated here - only editable when DRAFT or OPEN
    // Status changes should use UPDATE_SERVICE_REQUEST_STATUS mutation

    await updateServiceRequest({ variables: { input } });
  } catch (error) {
    // Error handled in onError callback
  }
}
