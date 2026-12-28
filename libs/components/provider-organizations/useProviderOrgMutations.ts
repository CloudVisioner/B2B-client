import { useMutation } from '@apollo/client';
import { CREATE_PROVIDER_ORG_PROF, UPDATE_PROVIDER_ORG_PROF } from '../../../apollo/user/mutation';
import { isLoggedIn } from '../../auth';
import { getHeaders } from '../../../apollo/utils';
import { GET_PROVIDER_ORGANIZATION } from '../../../apollo/user/query';
import { tr } from '../../i18n';

export function useProviderOrgMutations({ isMountedRef, setIsEditMode, flashSuccess }: Record<'isMountedRef' | 'setIsEditMode', any> & { flashSuccess: () => void }) {
  const [createOrg, { loading: isCreating }] = useMutation(CREATE_PROVIDER_ORG_PROF, {
    context: {
      headers: isLoggedIn() ? getHeaders() : {},
    },
    refetchQueries: [{ query: GET_PROVIDER_ORGANIZATION }],
    awaitRefetchQueries: true,
    onCompleted: async (data) => {
      if (!isMountedRef.current) return;
      setIsEditMode(false);
      flashSuccess();
    },
    onError: (error) => {
      console.error('Error creating organization:', error);
      const errorMessage = error?.graphQLErrors?.[0]?.message || error?.message || tr('Failed to create organization. Please try again.');
      alert(errorMessage);
    },
  });

  const [updateOrg, { loading: isUpdating }] = useMutation(UPDATE_PROVIDER_ORG_PROF, {
    context: {
      headers: isLoggedIn() ? getHeaders() : {},
    },
    refetchQueries: [{ query: GET_PROVIDER_ORGANIZATION }],
    awaitRefetchQueries: true,
    onCompleted: async (data) => {
      if (!isMountedRef.current) return;
      setIsEditMode(false);
      flashSuccess();
    },
    onError: (error) => {
      console.error('Error updating organization:', error);
      const errorMessage = error?.graphQLErrors?.[0]?.message || error?.message || tr('Failed to update organization. Please try again.');
      alert(errorMessage);
    },
  });

  const isSaving = isCreating || isUpdating;

  return {
    updateOrg,
    createOrg,
    isSaving,
  };
}
