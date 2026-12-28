'use client';

import React, { useEffect, useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';
import { tr } from '../../../i18n';
import { LinkModal } from './LinkModal';
import { EditorToolbar } from './EditorToolbar';

type ArticleEditorProps = { content: string; onChange: (content: string) => void };

type UseArticleEditorArgs = { content: string; onChange: (content: string) => void; setMounted: React.Dispatch<React.SetStateAction<boolean>>; mounted: boolean };

function useArticleEditor({ content, onChange, setMounted, mounted }: UseArticleEditorArgs) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3],
        },
        blockquote: {
          HTMLAttributes: {
            class: 'border-l-4 border-slate-300 pl-4 italic my-4',
          },
        },
        codeBlock: {
          HTMLAttributes: {
            class: 'bg-slate-100 rounded-lg p-4 font-mono text-sm my-4',
          },
        },
      }),
      Image.configure({
        inline: true,
        allowBase64: true,
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: 'text-indigo-600 underline hover:text-indigo-800',
        },
      }),
    ],
    content,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: 'prose prose-slate max-w-none focus:outline-none min-h-[400px] px-4 py-3 [&_p]:my-2 [&_h1]:text-3xl [&_h1]:font-bold [&_h1]:my-4 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:my-3 [&_h3]:text-xl [&_h3]:font-bold [&_h3]:my-2 [&_ul]:list-disc [&_ul]:ml-6 [&_ol]:list-decimal [&_ol]:ml-6 [&_li]:my-1 [&_strong]:font-bold [&_em]:italic [&_code]:bg-slate-100 [&_code]:px-1 [&_code]:rounded [&_a]:text-indigo-600 [&_a]:underline',
      },
    },
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (editor && mounted && content !== editor.getHTML()) {
      editor.commands.setContent(content);
    }
  }, [content, editor, mounted]);

  return { editor };
}

export const ArticleEditor: React.FC<ArticleEditorProps> = ({ content, onChange }) => {
  const [mounted, setMounted] = useState(false);
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');

  const { editor } = useArticleEditor({ content, onChange, setMounted, mounted });

  if (!mounted || !editor) {
    return (
      <div className="border border-slate-300 rounded-lg bg-white min-h-[400px] p-4">
        <div className="animate-pulse space-y-3">
          <div className="h-4 bg-slate-200 rounded w-3/4"></div>
          <div className="h-4 bg-slate-200 rounded w-full"></div>
          <div className="h-4 bg-slate-200 rounded w-5/6"></div>
        </div>
      </div>
    );
  }

  const handleImageUpload = () => {
    const input = document.createElement('input');
    input.setAttribute('type', 'file');
    input.setAttribute('accept', 'image/*');
    input.click();

    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;

      // Check file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert(tr('Image size must be less than 5MB'));
        return;
      }

      // Convert to Base64
      const reader = new FileReader();
      reader.onload = (e) => {
        const base64 = e.target?.result as string;
        if (base64) {
          editor.chain().focus().setImage({ src: base64 }).run();
        }
      };
      reader.readAsDataURL(file);
    };
  };

  return (
    <div className="border border-slate-300 rounded-lg bg-white shadow-sm hover:shadow-md transition-shadow">
      {/* Toolbar */}
      <EditorToolbar
        editor={editor}
        setLinkUrl={setLinkUrl}
        setShowLinkModal={setShowLinkModal}
        handleImageUpload={handleImageUpload}
      />

      {/* Editor Content */}
      <div className="min-h-[400px]">
        <EditorContent editor={editor} />
      </div>

      {/* Link Modal */}
      {showLinkModal && (
        <LinkModal setShowLinkModal={setShowLinkModal} setLinkUrl={setLinkUrl} linkUrl={linkUrl} editor={editor} />
      )}
    </div>
  );
};
