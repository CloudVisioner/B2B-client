import { useQuery, useMutation } from '@apollo/client';
import { GET_ALL_ARTICLES } from '../../../../apollo/admin/query';
import { isLoggedIn, getTokenRole, isAdminPortalRole } from '../../../auth';
import { CREATE_ARTICLE, UPDATE_ARTICLE, PUBLISH_ARTICLE, UNPUBLISH_ARTICLE, DELETE_ARTICLE } from '../../../../apollo/admin/mutation';
import { UPLOAD_PROFILE_IMAGE } from '../../../../apollo/user/mutation';
import { useEffect } from 'react';
import { ArticleStatus } from '../../../graphql/schema.generated';

export function useArticlesData({ mounted, page, limit, statusFilter, searchTerm, setMounted, router, currentUser, editingArticle, setTagsList, setArticleTags, setArticleCoverImage, setArticleCoverImageFile, isCreating, setTagInput }: {
  mounted: boolean;
  page: number;
  limit: number;
  statusFilter: ArticleStatus | 'all';
  searchTerm: string;
  setMounted: any;
  router: any;
  currentUser: any;
  editingArticle: any;
  setTagsList: any;
  setArticleTags: any;
  setArticleCoverImage: any;
  setArticleCoverImageFile: any;
  isCreating: boolean;
  setTagInput: any;
}) {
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

  useEffect(() => {
    setMounted(true);
    if (!isLoggedIn()) {
      router.push('/admin/login');
      return;
    }
    const role = getTokenRole();
    if (role && !isAdminPortalRole(role)) {
      router.push(role === 'PROVIDER' ? '/provider/dashboard' : '/dashboard');
      return;
    }
  }, [router, currentUser]);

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
    uploadImage,
    articlesData,
    updateArticle,
    createArticle,
    refetchArticles,
    publishArticle,
    unpublishArticle,
    deleteArticle,
    articlesLoading,
    articlesError,
  };
}
