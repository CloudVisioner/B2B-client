import { getApiImageUrl as getImageUrl } from '@/libs/utils/apiImageUrl';
import { getUserIdFromToken } from '@/libs/utils/userIdFromToken';

export function profileIdentity({ currentUser }: {
  currentUser: any;
}) {
  const userIdFromVar = currentUser?._id && currentUser._id.trim() && currentUser._id.length === 24 ? currentUser._id : null;
  const userIdFromToken = getUserIdFromToken();
  const validUserId = userIdFromVar || (userIdFromToken && userIdFromToken.trim() && userIdFromToken.length === 24 ? userIdFromToken : null);

  return {
    getImageUrl,
    validUserId,
    getUserIdFromToken,
  };
}
