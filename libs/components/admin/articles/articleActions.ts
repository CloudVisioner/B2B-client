import { tr } from '../../../i18n';
import { ArticleStatus } from '../../../graphql/schema.generated';
import { formatAdminDate as formatDate } from '@/libs/utils/formatAdminDate';

type ArticleActionsProps =
  Record<
    'editingArticle' | 'updateArticle' | 'createArticle' | 'setIsCreating' | 'setEditingArticle'
    | 'setArticleContent' | 'setArticleTitle' | 'setArticleSlug' | 'setArticleDescription'
    | 'setArticleThumbnail' | 'setArticleCoverImage' | 'setArticleCoverImageFile' | 'setArticleStatus'
    | 'setArticleTags' | 'setTagsList' | 'setTagInput' | 'refetchArticles' | 'publishArticle'
    | 'unpublishArticle' | 'deleteArticle',
    any>
  & {
    articleTitle: string; articleContent: string; articleSlug: string; articleDescription: string;
    articleThumbnail: string; articleCoverImage: string; tagsList: string[];
  };

type ArticlePublishActionsArgs = Pick<ArticleActionsProps, 'publishArticle' | 'refetchArticles' | 'unpublishArticle' | 'deleteArticle'>;

function articlePublishActions({ publishArticle, refetchArticles, unpublishArticle, deleteArticle }: ArticlePublishActionsArgs) {
  const handlePublishArticle = async (articleId: string) => {
    try {
      await publishArticle({ variables: { articleId } });
      await refetchArticles();
      alert(tr('Article published successfully'));
    } catch (error: any) {
      alert(tr('Error: {value}', { value: error.message || tr('Failed to publish article') }));
    }
  };

  const handleUnpublishArticle = async (articleId: string) => {
    try {
      await unpublishArticle({ variables: { articleId } });
      await refetchArticles();
      alert(tr('Article unpublished successfully'));
    } catch (error: any) {
      alert(tr('Error: {value}', { value: error.message || tr('Failed to unpublish article') }));
    }
  };

  const handleDeleteArticle = async (articleId: string) => {
    if (!confirm(tr('Are you sure you want to delete this article? This action cannot be undone.'))) return;
    try {
      await deleteArticle({ variables: { articleId } });
      await refetchArticles();
      alert(tr('Article deleted successfully'));
    } catch (error: any) {
      alert(tr('Error: {value}', { value: error.message || tr('Failed to delete article') }));
    }
  };

  return { handleUnpublishArticle, handlePublishArticle, handleDeleteArticle };
}

export function articleActions({ articleTitle, articleContent, articleSlug, articleDescription, editingArticle, articleThumbnail, articleCoverImage, tagsList, updateArticle, createArticle, setIsCreating, setEditingArticle, setArticleContent, setArticleTitle, setArticleSlug, setArticleDescription, setArticleThumbnail, setArticleCoverImage, setArticleCoverImageFile, setArticleStatus, setArticleTags, setTagsList, setTagInput, refetchArticles, publishArticle, unpublishArticle, deleteArticle }: ArticleActionsProps) {
  const handleSaveArticle = async (isDraft: boolean) => {
    if (!articleTitle.trim()) {
      alert(tr('Please enter a title'));
      return;
    }
    if (!articleContent.trim()) {
      alert(tr('Please enter article content'));
      return;
    }

    try {
      const now = new Date();
      const isoDate = now.toISOString();

      const articleData = {
        title: articleTitle,
        slug: articleSlug || articleTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
        shortDescription: articleDescription,
        body: articleContent,
        thumbnail: editingArticle ? articleThumbnail : articleThumbnail || undefined,
        articleCoverImage: editingArticle ? articleCoverImage : articleCoverImage || undefined,
        tags: tagsList,
        status: isDraft ? ArticleStatus.DRAFT : ArticleStatus.PUBLISHED,
        ...(isDraft ? {} : { publishedAt: isoDate }),
      };

      if (editingArticle) {
        await updateArticle({
          variables: {
            input: {
              articleId: editingArticle._id,
              ...articleData,
            },
          },
        });
        alert(tr('Article updated successfully'));
      } else {
        await createArticle({
          variables: {
            input: articleData,
          },
        });
        alert(tr('Article {value} successfully', { value: isDraft ? tr('saved as draft') : tr('published') }));
      }

      // Reset form
      setIsCreating(false);
      setEditingArticle(null);
      setArticleContent('');
      setArticleTitle('');
      setArticleSlug('');
      setArticleDescription('');
      setArticleThumbnail('');
      setArticleCoverImage('');
      setArticleCoverImageFile(null);
      setArticleStatus('DRAFT');
      setArticleTags('');
      setTagsList([]);
      setTagInput('');
      await refetchArticles();
    } catch (error: any) {
      alert(tr('Error: {value}', { value: error.message || tr('Failed to save article') }));
    }
  };

  const { handleUnpublishArticle, handlePublishArticle, handleDeleteArticle } = articlePublishActions({ publishArticle, refetchArticles, unpublishArticle, deleteArticle });

  return { formatDate, handleUnpublishArticle, handlePublishArticle, handleDeleteArticle, handleSaveArticle };
}
