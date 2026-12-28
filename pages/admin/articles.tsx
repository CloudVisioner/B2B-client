/** Admin writes, publishes and deletes articles. */
import { oneOf } from '../../libs/graphql/oneOf';
import { ArticleStatus } from '../../libs/graphql/schema.generated';
import React from 'react';
import { useRouter } from 'next/router';
import { useReactiveVar } from '@apollo/client';
import { userVar } from '../../apollo/store';
import { isLoggedIn, getTokenRole, isAdminPortalRole } from '../../libs/auth';
import { AdminSidebar } from '../../libs/components/admin/AdminSidebar';
import { AdminHeader } from '../../libs/components/admin/AdminHeader';
import { tr } from '../../libs/i18n';
import { articleActions } from '../../libs/components/admin/articles/articleActions';
import { articleInputHandlers } from '../../libs/components/admin/articles/articleInputHandlers';
import { useArticlesData } from '../../libs/components/admin/articles/useArticlesData';
import { useArticleFormState } from '../../libs/components/admin/articles/useArticleFormState';
import { ArticleFormModal } from '../../libs/components/admin/articles/ArticleFormModal';
import { ArticlesTable } from '../../libs/components/admin/articles/ArticlesTable';

type AdminArticlesActionsBarProps = Pick<ReturnType<typeof useArticleFormState>, 'searchTerm' | 'setSearchTerm' | 'statusFilter' | 'setStatusFilter' | 'setIsCreating'>;

function AdminArticlesActionsBar({ searchTerm, setSearchTerm, statusFilter, setStatusFilter, setIsCreating }: AdminArticlesActionsBarProps) {
  return (
    <div className="flex items-center justify-between mb-6">
      <div className="flex items-center gap-4 flex-1">
        <div className="relative flex-1 max-w-md">
          <span translate="no" className="absolute left-3 top-1/2 -translate-y-1/2 notranslate material-symbols-outlined text-slate-400 text-lg">search</span>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={tr('Search articles...')}
            className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(oneOf(ArticleStatus, e.target.value, 'all' as const))}
          className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
        >
          <option value="all">{tr('All Status')}</option>
          <option value="PUBLISHED">{tr('Published')}</option>
          <option value="DRAFT">{tr('Draft')}</option>
        </select>
      </div>
      <button
        onClick={() => setIsCreating(true)}
        className="px-6 py-2 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white font-semibold rounded-lg shadow-lg shadow-indigo-500/20 flex items-center gap-2"
      >
        <span translate="no" className="notranslate material-symbols-outlined">add</span>
        <span>{tr('New Article')}</span>
      </button>
    </div>
  );
}

type ArticleEditModalProps = Pick<ReturnType<typeof useArticleFormState>, 'isCreating' | 'editingArticle' | 'setIsCreating' | 'setEditingArticle' | 'setArticleContent' | 'setArticleTitle' | 'setArticleSlug' | 'setArticleDescription' | 'setArticleThumbnail' | 'setArticleCoverImage' | 'setArticleCoverImageFile' | 'setArticleStatus' | 'setArticleTags' | 'setTagsList' | 'setTagInput' | 'articleTitle' | 'articleSlug' | 'articleDescription' | 'articleContent' | 'articleThumbnail' | 'articleStatus' | 'articleCoverImage' | 'isUploadingCoverImage' | 'tagInput' | 'tagsList'>
  & Pick<ReturnType<typeof articleInputHandlers>, 'handleCoverImageFileChange' | 'handleTagInputKeyDown' | 'handleAddTag' | 'handleRemoveTag'>
  & Pick<ReturnType<typeof articleActions>, 'handleSaveArticle'>;

function ArticleEditModal({ isCreating, editingArticle, setIsCreating, setEditingArticle, setArticleContent, setArticleTitle, setArticleSlug, setArticleDescription, setArticleThumbnail, setArticleCoverImage, setArticleCoverImageFile, setArticleStatus, setArticleTags, setTagsList, setTagInput, articleTitle, articleSlug, articleDescription, articleContent, articleThumbnail, articleStatus, articleCoverImage, handleCoverImageFileChange, isUploadingCoverImage, tagInput, handleTagInputKeyDown, handleAddTag, tagsList, handleRemoveTag, handleSaveArticle }: ArticleEditModalProps) {
  return (
    (isCreating || editingArticle) && (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <ArticleFormModal
          editingArticle={editingArticle}
          setIsCreating={setIsCreating}
          setEditingArticle={setEditingArticle}
          setArticleContent={setArticleContent}
          setArticleTitle={setArticleTitle}
          setArticleSlug={setArticleSlug}
          setArticleDescription={setArticleDescription}
          setArticleThumbnail={setArticleThumbnail}
          setArticleCoverImage={setArticleCoverImage}
          setArticleCoverImageFile={setArticleCoverImageFile}
          setArticleStatus={setArticleStatus}
          setArticleTags={setArticleTags}
          setTagsList={setTagsList}
          setTagInput={setTagInput}
          articleTitle={articleTitle}
          articleSlug={articleSlug}
          articleDescription={articleDescription}
          articleContent={articleContent}
          articleThumbnail={articleThumbnail}
          articleStatus={articleStatus}
          articleCoverImage={articleCoverImage}
          handleCoverImageFileChange={handleCoverImageFileChange}
          isUploadingCoverImage={isUploadingCoverImage}
          tagInput={tagInput}
          handleTagInputKeyDown={handleTagInputKeyDown}
          handleAddTag={handleAddTag}
          tagsList={tagsList}
          handleRemoveTag={handleRemoveTag}
          handleSaveArticle={handleSaveArticle}
        />
      </div>
    )
  );
}

type AdminArticlesBodyProps = Pick<ReturnType<typeof useArticleFormState>, 'searchTerm' | 'setSearchTerm' | 'statusFilter' | 'setStatusFilter' | 'setIsCreating' | 'setEditingArticle' | 'setArticleTitle' | 'setArticleSlug' | 'setArticleDescription' | 'setArticleContent' | 'setArticleThumbnail' | 'setArticleCoverImage' | 'setArticleCoverImageFile' | 'setArticleStatus' | 'setTagsList' | 'setArticleTags' | 'isCreating' | 'editingArticle' | 'setTagInput' | 'articleTitle' | 'articleSlug' | 'articleDescription' | 'articleContent' | 'articleThumbnail' | 'articleStatus' | 'articleCoverImage' | 'isUploadingCoverImage' | 'tagInput' | 'tagsList'>
  & Pick<ReturnType<typeof useArticlesData>, 'articlesLoading' | 'articlesError'>
  & Pick<ReturnType<typeof articleActions>, 'formatDate' | 'handleUnpublishArticle' | 'handlePublishArticle' | 'handleDeleteArticle' | 'handleSaveArticle'>
  & Pick<ReturnType<typeof articleInputHandlers>, 'handleCoverImageFileChange' | 'handleTagInputKeyDown' | 'handleAddTag' | 'handleRemoveTag'>
  & { articles: any };

function AdminArticlesBody({ searchTerm, setSearchTerm, statusFilter, setStatusFilter, setIsCreating, articlesLoading, articlesError, articles, formatDate, setEditingArticle, setArticleTitle, setArticleSlug, setArticleDescription, setArticleContent, setArticleThumbnail, setArticleCoverImage, setArticleCoverImageFile, setArticleStatus, setTagsList, setArticleTags, handleUnpublishArticle, handlePublishArticle, handleDeleteArticle, isCreating, editingArticle, setTagInput, articleTitle, articleSlug, articleDescription, articleContent, articleThumbnail, articleStatus, articleCoverImage, handleCoverImageFileChange, isUploadingCoverImage, tagInput, handleTagInputKeyDown, handleAddTag, tagsList, handleRemoveTag, handleSaveArticle }: AdminArticlesBodyProps) {
  return (
    <main className="flex-1 overflow-y-auto bg-[#F9FAFB]">
      <div className="max-w-7xl mx-auto px-4 py-6 md:px-8 md:py-10">
        {/* Actions Bar */}
        <AdminArticlesActionsBar searchTerm={searchTerm} setSearchTerm={setSearchTerm} statusFilter={statusFilter} setStatusFilter={setStatusFilter} setIsCreating={setIsCreating} />

        {/* Articles Table */}
        <ArticlesTable
          articlesLoading={articlesLoading}
          articlesError={articlesError}
          articles={articles}
          formatDate={formatDate}
          setEditingArticle={setEditingArticle}
          setArticleTitle={setArticleTitle}
          setArticleSlug={setArticleSlug}
          setArticleDescription={setArticleDescription}
          setArticleContent={setArticleContent}
          setArticleThumbnail={setArticleThumbnail}
          setArticleCoverImage={setArticleCoverImage}
          setArticleCoverImageFile={setArticleCoverImageFile}
          setArticleStatus={setArticleStatus}
          setTagsList={setTagsList}
          setArticleTags={setArticleTags}
          setIsCreating={setIsCreating}
          handleUnpublishArticle={handleUnpublishArticle}
          handlePublishArticle={handlePublishArticle}
          handleDeleteArticle={handleDeleteArticle}
        />

        {/* Create/Edit Article Modal */}
        <ArticleEditModal isCreating={isCreating} editingArticle={editingArticle} setIsCreating={setIsCreating} setEditingArticle={setEditingArticle} setArticleContent={setArticleContent} setArticleTitle={setArticleTitle} setArticleSlug={setArticleSlug} setArticleDescription={setArticleDescription} setArticleThumbnail={setArticleThumbnail} setArticleCoverImage={setArticleCoverImage} setArticleCoverImageFile={setArticleCoverImageFile} setArticleStatus={setArticleStatus} setArticleTags={setArticleTags} setTagsList={setTagsList} setTagInput={setTagInput} articleTitle={articleTitle} articleSlug={articleSlug} articleDescription={articleDescription} articleContent={articleContent} articleThumbnail={articleThumbnail} articleStatus={articleStatus} articleCoverImage={articleCoverImage} handleCoverImageFileChange={handleCoverImageFileChange} isUploadingCoverImage={isUploadingCoverImage} tagInput={tagInput} handleTagInputKeyDown={handleTagInputKeyDown} handleAddTag={handleAddTag} tagsList={tagsList} handleRemoveTag={handleRemoveTag} handleSaveArticle={handleSaveArticle} />
      </div>
    </main>
  );
}

export default function AdminArticlesPage() {
  const router = useRouter();
  const currentUser = useReactiveVar(userVar);
  const {
    mounted, page, limit, statusFilter, searchTerm, setMounted, editingArticle, setTagsList, setArticleTags,
    setArticleCoverImage, setArticleCoverImageFile, isCreating, setTagInput, setIsUploadingCoverImage, tagInput,
    tagsList, articleTitle, articleContent, articleSlug, articleDescription, articleThumbnail, articleCoverImage,
    setIsCreating, setEditingArticle, setArticleContent, setArticleTitle, setArticleSlug, setArticleDescription,
    setArticleThumbnail, setArticleStatus, setSearchTerm, setStatusFilter, articleStatus, isUploadingCoverImage,
  } = useArticleFormState();

  const {
    uploadImage, articlesData, updateArticle, createArticle, refetchArticles, publishArticle, unpublishArticle,
    deleteArticle, articlesLoading, articlesError,
  } = useArticlesData({ mounted, page, limit, statusFilter, searchTerm, setMounted, router, currentUser, editingArticle, setTagsList, setArticleTags, setArticleCoverImage, setArticleCoverImageFile, isCreating, setTagInput });

  const { handleCoverImageFileChange, handleTagInputKeyDown, handleAddTag, handleRemoveTag } = articleInputHandlers({ setIsUploadingCoverImage, uploadImage, setArticleCoverImage, setArticleCoverImageFile, tagInput, tagsList, setTagsList, setArticleTags, setTagInput });

  const articles = articlesData?.getAllArticles?.list || [];

  const { formatDate, handleUnpublishArticle, handlePublishArticle, handleDeleteArticle, handleSaveArticle } = articleActions({ articleTitle, articleContent, articleSlug, articleDescription, editingArticle, articleThumbnail, articleCoverImage, tagsList, updateArticle, createArticle, setIsCreating, setEditingArticle, setArticleContent, setArticleTitle, setArticleSlug, setArticleDescription, setArticleThumbnail, setArticleCoverImage, setArticleCoverImageFile, setArticleStatus, setArticleTags, setTagsList, setTagInput, refetchArticles, publishArticle, unpublishArticle, deleteArticle });

  if (!mounted) {
    return (
      <div className="flex h-screen w-full bg-slate-50 overflow-hidden">
        <div className="w-64 flex-shrink-0 h-full border-r border-slate-200 bg-white" />
        <div className="flex flex-1 flex-col overflow-hidden">
          <div className="h-16 bg-white border-b" />
          <main className="flex-1 overflow-y-auto" />
        </div>
      </div>
    );
  }

  if (!isLoggedIn()) return null;

  const role = getTokenRole();
  if (role && !isAdminPortalRole(role)) {
    return null;
  }

  return (
    <div className="flex h-screen w-full bg-[#F9FAFB] overflow-hidden antialiased">
      {/* Sidebar - Navigation */}
      <AdminSidebar />

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        {/* ── Header ── */}
        <AdminHeader title={tr('Articles Management')} subtitle={tr('Create and manage blog articles and resources')} />

        {/* ── Scrollable Body ── */}
        <AdminArticlesBody searchTerm={searchTerm} setSearchTerm={setSearchTerm} statusFilter={statusFilter} setStatusFilter={setStatusFilter} setIsCreating={setIsCreating} articlesLoading={articlesLoading} articlesError={articlesError} articles={articles} formatDate={formatDate} setEditingArticle={setEditingArticle} setArticleTitle={setArticleTitle} setArticleSlug={setArticleSlug} setArticleDescription={setArticleDescription} setArticleContent={setArticleContent} setArticleThumbnail={setArticleThumbnail} setArticleCoverImage={setArticleCoverImage} setArticleCoverImageFile={setArticleCoverImageFile} setArticleStatus={setArticleStatus} setTagsList={setTagsList} setArticleTags={setArticleTags} handleUnpublishArticle={handleUnpublishArticle} handlePublishArticle={handlePublishArticle} handleDeleteArticle={handleDeleteArticle} isCreating={isCreating} editingArticle={editingArticle} setTagInput={setTagInput} articleTitle={articleTitle} articleSlug={articleSlug} articleDescription={articleDescription} articleContent={articleContent} articleThumbnail={articleThumbnail} articleStatus={articleStatus} articleCoverImage={articleCoverImage} handleCoverImageFileChange={handleCoverImageFileChange} isUploadingCoverImage={isUploadingCoverImage} tagInput={tagInput} handleTagInputKeyDown={handleTagInputKeyDown} handleAddTag={handleAddTag} tagsList={tagsList} handleRemoveTag={handleRemoveTag} handleSaveArticle={handleSaveArticle} />
      </div>
    </div>
  );
}
