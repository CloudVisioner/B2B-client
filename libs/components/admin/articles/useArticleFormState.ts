import { useState } from 'react';
import { ArticleStatus } from '../../../graphql/schema.generated';

export function useArticleFormState() {
  const [mounted, setMounted] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ArticleStatus>('all');
  const [isCreating, setIsCreating] = useState(false);
  const [editingArticle, setEditingArticle] = useState<any>(null);
  const [articleContent, setArticleContent] = useState<string>('');
  const [articleTitle, setArticleTitle] = useState<string>('');
  const [articleSlug, setArticleSlug] = useState<string>('');
  const [articleDescription, setArticleDescription] = useState<string>('');
  const [articleThumbnail, setArticleThumbnail] = useState<string>('');
  const [articleCoverImage, setArticleCoverImage] = useState<string>('');
  const [articleCoverImageFile, setArticleCoverImageFile] = useState<File | null>(null);
  const [isUploadingCoverImage, setIsUploadingCoverImage] = useState(false);
  const [articleStatus, setArticleStatus] = useState<string>('DRAFT');
  const [articleTags, setArticleTags] = useState<string>('');
  const [tagInput, setTagInput] = useState<string>('');
  const [tagsList, setTagsList] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [limit] = useState(20);

  return {
    mounted,
    page,
    limit,
    statusFilter,
    searchTerm,
    setMounted,
    editingArticle,
    setTagsList,
    setArticleTags,
    setArticleCoverImage,
    setArticleCoverImageFile,
    isCreating,
    setTagInput,
    setIsUploadingCoverImage,
    tagInput,
    tagsList,
    articleTitle,
    articleContent,
    articleSlug,
    articleDescription,
    articleThumbnail,
    articleCoverImage,
    setIsCreating,
    setEditingArticle,
    setArticleContent,
    setArticleTitle,
    setArticleSlug,
    setArticleDescription,
    setArticleThumbnail,
    setArticleStatus,
    setSearchTerm,
    setStatusFilter,
    articleStatus,
    isUploadingCoverImage,
  };
}
