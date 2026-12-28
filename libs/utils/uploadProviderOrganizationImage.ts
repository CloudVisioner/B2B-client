import { getJwtToken } from '@/libs/auth';
import { GRAPHQL_URL } from '@/config/urls';
import { getUploadErrorMessage } from '@/libs/utils/uploadError';
import { tr } from '@/libs/i18n';

/** Uploads a provider company image and returns its stored path. */
export async function uploadProviderOrganizationImage(file: File): Promise<string> {
  const formDataObj = new FormData();
  const token = getJwtToken();
  const apiUrl = GRAPHQL_URL;
  formDataObj.append('operations', JSON.stringify({
    query: `mutation UploadOrganizationImage($file: Upload!, $target: String!) {
      imageUploader(file: $file, target: $target)
    }`,
    variables: { file: null, target: 'organization' }
  }));
  formDataObj.append('map', JSON.stringify({ '0': ['variables.file'] }));
  formDataObj.append('0', file);
  const response = await fetch(apiUrl, {
    method: 'POST',
    headers: {
      'apollo-require-preflight': 'true',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: formDataObj,
  });
  if (!response.ok) {
    throw new Error(await getUploadErrorMessage(response));
  }
  const result = await response.json();
  if (result.errors) {
    throw new Error(result.errors[0]?.message || tr('Upload failed'));
  }
  const uploadedUrl = result.data?.imageUploader;
  if (!uploadedUrl) {
    throw new Error('No URL returned from upload');
  }
  return uploadedUrl;
}
