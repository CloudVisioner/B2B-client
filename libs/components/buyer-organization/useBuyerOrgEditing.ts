import { useEffect } from 'react';
import { useMutation } from '@apollo/client';
import { CREATE_ORGANIZATION } from '../../../apollo/user/mutation';
import { isLoggedIn } from '../../auth';
import { getHeaders } from '../../../apollo/utils';
import { GET_BUYER_ORGANIZATION } from '../../../apollo/user/query';

type UseBuyerOrgEditingProps =
  Record<
    'hasInitializedEditModeRef' | 'organizationExists' | 'setIsEditMode' | 'orgData' | 'setIsSaved'
    | 'setShowSuccessMessage' | 'setLogoFile' | 'refetch' | 'successTimeoutRef',
    any>;

export function useBuyerOrgEditing({ hasInitializedEditModeRef, organizationExists, setIsEditMode, orgData, setIsSaved, setShowSuccessMessage, setLogoFile, refetch, successTimeoutRef }: UseBuyerOrgEditingProps) {
  // Auto-enable/disable edit mode on initial load only
  useEffect(() => {
    if (hasInitializedEditModeRef.current) return; // Don't interfere after user interactions

    if (organizationExists) {
      // Organization exists, disable edit mode to show data
      setIsEditMode(false);
      hasInitializedEditModeRef.current = true;
    } else if (!organizationExists && orgData !== undefined) {
      // Organization doesn't exist and we've confirmed no data, enable edit mode for creation
      setIsEditMode(true);
      hasInitializedEditModeRef.current = true;
    }
  }, [organizationExists, orgData]);

  const [createOrg, { loading: isCreating }] = useMutation(CREATE_ORGANIZATION, {
    context: {
      headers: isLoggedIn() ? getHeaders() : {},
    },
    refetchQueries: [{ query: GET_BUYER_ORGANIZATION }],
    awaitRefetchQueries: true,
    onCompleted: () => {
      setIsSaved(true);
      setShowSuccessMessage(true);
      setIsEditMode(false);
      setLogoFile(null);
      void refetch();

      if (successTimeoutRef.current) clearTimeout(successTimeoutRef.current);
      successTimeoutRef.current = setTimeout(() => {
        setIsSaved(false);
        setShowSuccessMessage(false);
      }, 3000);
    },
    onError: (error: unknown) => {
      console.error('Error saving buyer organization:', error);
    },
  });

  return {
    isCreating,
    createOrg,
  };
}
