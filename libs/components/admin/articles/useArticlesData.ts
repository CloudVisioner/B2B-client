import { useQuery, useMutation } from '@apollo/client';
import { GET_ALL_ARTICLES } from '../../../../apollo/admin/query';
import { isLoggedIn } from '../../../auth';
import { CREATE_ARTICLE, UPDATE_ARTICLE, PUBLISH_ARTICLE, UNPUBLISH_ARTICLE, DELETE_ARTICLE } from '../../../../apollo/admin/mutation';
import { UPLOAD_PROFILE_IMAGE } from '../../../../apollo/user/mutation';
import { useEffect } from 'react';
import { ArticleStatus } from '../../../graphql/schema.generated';
import { useAdminPageGuard } from '@/libs/components/admin/useAdminPageGuard';

type UseArticlesDataProps =
  Record<
    'setMounted' | 'router' | 'currentUser' | 'editingArticle' | 'setTagsList' | 'setArticleTags'
    | 'setArticleCoverImage' | 'setArticleCoverImageFile' | 'setTagInput',
    any>
  & {
    mounted: boolean; page: number; limit: number; statusFilter: ArticleStatus | 'all'; searchTerm: string;
    isCreating: boolean;
  };

export function useArticlesData({ mounted, page, limit, statusFilter, searchTerm, setMounted, router, currentUser, editingArticle, setTagsList, setArticleTags, setArticleCoverImage, setArticleCoverImageFile, isCreating, setTagInput }: UseArticlesDataProps) {
  const { data: articlesData, loading: articlesLoading, error: articlesError, refetch: refetchArticles } = useQuery(GET_ALL_ARTICLES, {
    skip: !mounted || !isLoggedIn(),
    variables: {
      input: {
        page,
        limit,
        search: {
          ...(statusFilter !== 'all' && { status: statusFilter }),
          ...(searchTerm && { title: searchTerm }),
        },
      },
    },
    fetchPolicy: 'network-only',
  });

  const [createArticle] = useMutation(CREATE_ARTICLE);
  const [updateArticle] = useMutation(UPDATE_ARTICLE);
  const [publishArticle] = useMutation(PUBLISH_ARTICLE);
  const [unpublishArticle] = useMutation(UNPUBLISH_ARTICLE);
  const [deleteArticle] = useMutation(DELETE_ARTICLE);
  const [uploadImage] = useMutation(UPLOAD_PROFILE_IMAGE);

  useAdminPageGuard(router, currentUser, setMounted);

  // Initialize tags when editing
  useEffect(() => {
    if (editingArticle) {
      const tags = editingArticle.tags || [];
      setTagsList(tags);
      setArticleTags(tags.join(', '));
      setArticleCoverImage(editingArticle.articleCoverImage || '');
      setArticleCoverImageFile(null);
    } else if (isCreating && !editingArticle) {
      setTagsList([]);
      setArticleTags('');
      setTagInput('');
      setArticleCoverImage('');
      setArticleCoverImageFile(null);
    }
  }, [editingArticle, isCreating]);

  return {
    uploadImage, articlesData, updateArticle, createArticle, refetchArticles, publishArticle, unpublishArticle,
    deleteArticle, articlesLoading, articlesError,
  };
}
