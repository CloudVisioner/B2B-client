import { useMutation, useQuery } from '@apollo/client';
import { GET_PROVIDER_ORGANIZATION } from '../../../apollo/user/query';
import { isLoggedIn } from '../../auth';
import { getHeaders } from '../../../apollo/utils';
import { CREATE_PROVIDER_ORG_PROF, UPDATE_PROVIDER_ORG_PROF } from '../../../apollo/user/mutation';
import { tr } from '../../i18n';

type UseOrganizationApiProps =
  Record<'setShowSuccessMessage' | 'setIsEditMode' | 'setIsCreated' | 'successTimeoutRef', any>;

type UseCreateOrganizationArgs = Pick<UseOrganizationApiProps, 'setShowSuccessMessage' | 'setIsEditMode' | 'setIsCreated' | 'successTimeoutRef'>
  & { refetch: any };

function useCreateOrganization({ setShowSuccessMessage, setIsEditMode, setIsCreated, refetch, successTimeoutRef }: UseCreateOrganizationArgs) {
  const [createOrg, { loading: isCreating }] = useMutation(CREATE_PROVIDER_ORG_PROF, {
    context: {
      headers: isLoggedIn() ? getHeaders() : {},
    },
    refetchQueries: [
      {
        query: GET_PROVIDER_ORGANIZATION,
      },
    ],
    awaitRefetchQueries: true,
    onCompleted: (data) => {
      setShowSuccessMessage(true);
      setIsEditMode(false);
      setIsCreated(true);
      refetch();
      if (successTimeoutRef.current) clearTimeout(successTimeoutRef.current);
      successTimeoutRef.current = setTimeout(() => setShowSuccessMessage(false), 3000);
    },
    onError: (error) => {
      console.error('Error creating organization:', error);
      const errorMessage = error?.graphQLErrors?.[0]?.message || error?.message || tr('Failed to create organization. Please try again.');
      alert(errorMessage);
    },
  });

  return { isCreating, createOrg };
}

export function useOrganizationApi({ setShowSuccessMessage, setIsEditMode, setIsCreated, successTimeoutRef }: UseOrganizationApiProps) {
  // ========== APOLLO REQUESTS ==========
  const { data: orgData, loading: orgLoading, refetch, error: orgError } = useQuery(GET_PROVIDER_ORGANIZATION, {
    skip: !isLoggedIn(),
    fetchPolicy: 'network-only',
    errorPolicy: 'all',
    context: {
      headers: isLoggedIn() ? getHeaders() : {},
    },
  });

  const organizationExists = orgData?.getProviderOrganization?._id;

  const { isCreating, createOrg } = useCreateOrganization({ setShowSuccessMessage, setIsEditMode, setIsCreated, refetch, successTimeoutRef });

  const [updateOrg, { loading: isUpdating }] = useMutation(UPDATE_PROVIDER_ORG_PROF, {
    context: {
      headers: isLoggedIn() ? getHeaders() : {},
    },
    refetchQueries: [
      {
        query: GET_PROVIDER_ORGANIZATION,
      },
    ],
    awaitRefetchQueries: true,
    onCompleted: (data) => {
      setShowSuccessMessage(true);
      setIsEditMode(false);
      setIsCreated(false);
      refetch();
      if (successTimeoutRef.current) clearTimeout(successTimeoutRef.current);
      successTimeoutRef.current = setTimeout(() => setShowSuccessMessage(false), 3000);
    },
    onError: (error) => {
      console.error('Error updating organization:', error);
      const errorMessage = error?.graphQLErrors?.[0]?.message || error?.message || tr('Failed to update organization. Please try again.');
      alert(errorMessage);
    },
  });

  const isSaving = isCreating || isUpdating;

  return { orgData, orgError, organizationExists, updateOrg, createOrg, refetch, isSaving, orgLoading };
}
