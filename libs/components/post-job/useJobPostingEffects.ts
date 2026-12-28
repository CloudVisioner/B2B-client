/** Login check of the post-job page and its two server calls. */
import { useMutation } from '@apollo/client';
import { CREATE_SERVICE_REQUEST, AI_FILL_JOB_FORM } from '../../../apollo/user/mutation';
import { isLoggedIn, getTokenRole } from '../../auth';
import { getHeaders } from '../../../apollo/utils';
import { toastError } from '../../utils/toast';
import { tr } from '../../i18n';
import { useEffect } from 'react';
import { AI_LOGIN_PATH } from '../common/AiLink';

type UseJobPostingEffectsProps =
  Record<'setIsSubmitting' | 'router' | 'setMounted' | 'currentUser', any>
  & { mounted: boolean };

export function useJobPostingEffects({ setIsSubmitting, router, setMounted, mounted, currentUser }: UseJobPostingEffectsProps) {
  const [aiFillForm, { loading: aiLoading }] = useMutation(AI_FILL_JOB_FORM, {
    context: { headers: isLoggedIn() ? getHeaders() : {} },
  });

  const [createServiceRequest] = useMutation(CREATE_SERVICE_REQUEST, {
    context: {
      headers: isLoggedIn() ? getHeaders() : {},
    },
    onCompleted: (data) => {
      setIsSubmitting(false);
      router.push('/service-requests');
    },
    onError: (error) => {
      setIsSubmitting(false);
      toastError(error, tr('We could not post your job. Please try again.'));
    },
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    // Only check authentication after component is mounted and router is ready
    if (!mounted || !router.isReady) return;

    // Check both token and userVar to ensure user is authenticated
    // This prevents false negatives during page reload
    const hasToken = isLoggedIn();
    const hasUser = currentUser?._id;

    // If neither token nor user exists, redirect to login
    if (!hasToken && !hasUser) {
      router.push(router.query.ai ? AI_LOGIN_PATH : '/login');
    } else if (getTokenRole() === 'PROVIDER' && !router.query.ai) {
      router.replace('/provider/jobs'); // only buyers post requests
    }
  }, [mounted, router, router.isReady, currentUser]);

  return {
    aiLoading,
    aiFillForm,
    createServiceRequest,
  };
}
