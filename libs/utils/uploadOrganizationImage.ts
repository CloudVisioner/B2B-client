import { getJwtToken } from '../auth';
import { GRAPHQL_URL } from '@/config/urls';
import { getUploadErrorMessage } from '@/libs/utils/uploadError';
import { tr } from '../i18n';

/** Same GraphQL HTTP endpoint as `apollo/client` `createUploadLink`. */
function getGraphqlUri(): string {
  return (
    GRAPHQL_URL
  );
}

/**
 * Multipart upload for organization logo (`imageUploader`, target `organization`).
 * Returns the stored path or URL string from the API.
 */
export async function uploadOrganizationImage(file: File): Promise<string> {
  const formData = new FormData();
  const token = getJwtToken();
  const uri = getGraphqlUri();

  formData.append(
    'operations',
    JSON.stringify({
      query: `mutation ImageUploader($file: Upload!, $target: String!) {
        imageUploader(file: $file, target: $target)
      }`,
      variables: { file: null, target: 'organization' },
    }),
  );
  formData.append('map', JSON.stringify({ '0': ['variables.file'] }));
  formData.append('0', file);

  const response = await fetch(uri, {
    method: 'POST',
    headers: {
      'apollo-require-preflight': 'true',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: formData,
  });

  if (!response.ok) {
    throw new Error(await getUploadErrorMessage(response));
  }

  const result = await response.json();
  if (result.errors?.length) {
    throw new Error(result.errors[0]?.message || tr('Upload failed'));
  }

  const url = result.data?.imageUploader;
  if (typeof url !== 'string' || !url.trim()) {
    throw new Error('No URL returned from upload');
  }
  return url.trim();
}
