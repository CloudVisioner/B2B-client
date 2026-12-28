import { useMutation } from '@apollo/client';
import { CREATE_ORGANIZATION } from '../../../apollo/user/mutation';
import { isLoggedIn } from '../../auth';
import { getHeaders } from '../../../apollo/utils';
import { GET_BUYER_ORGANIZATION } from '../../../apollo/user/query';

export function useBuyerOrgMutation({ setShowSuccessMessage, setIsCreated, orgExistedBeforeSaveRef, setIsEditMode, setLogoFile, refetch, successTimeoutRef, isEditMode, setFormData }: {
  setShowSuccessMessage: any;
  setIsCreated: any;
  orgExistedBeforeSaveRef: any;
  setIsEditMode: any;
  setLogoFile: any;
  refetch: any;
  successTimeoutRef: any;
  isEditMode: boolean;
  setFormData: any;
}) {
  // NOTE: Removed redundant useEffect that duplicated onCompleted logic above.
  // The onCompleted callback already handles populating formData and logoPreview
  // when orgData loads. Having both caused double state updates.

  const [createOrg, { loading: isCreating }] = useMutation(CREATE_ORGANIZATION, {
    context: {
      headers: isLoggedIn() ? getHeaders() : {},
    },
    refetchQueries: [{ query: GET_BUYER_ORGANIZATION }],
    awaitRefetchQueries: true,
    onCompleted: () => {
      setShowSuccessMessage(true);
      setIsCreated(!orgExistedBeforeSaveRef.current);
      setIsEditMode(false);
      setLogoFile(null);
      void refetch();

      if (successTimeoutRef.current) clearTimeout(successTimeoutRef.current);
      successTimeoutRef.current = setTimeout(() => {
        setShowSuccessMessage(false);
        setIsCreated(false);
      }, 3000);
    },
    onError: (error: unknown) => {
      console.error('Error saving buyer organization:', error);
    },
  });

  const handleInputChange = (field: string, value: string | string[]) => {
    if (!isEditMode) return;
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return {
    isCreating,
    createOrg,
    handleInputChange,
  };
}
