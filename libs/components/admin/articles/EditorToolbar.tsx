import { tr } from '../../../i18n';

type EditorToolbarProps =
  Record<'editor' | 'setLinkUrl' | 'setShowLinkModal', any>
  & { handleImageUpload: () => void };

function EditorToolbarUndoRedo({ editor }: Pick<EditorToolbarProps, 'editor'>) {
  return (
    <div className="flex items-center gap-1">
      <button
        onClick={() => editor.chain().focus().undo().run()}
        disabled={!editor.can().chain().focus().undo().run()}
        className="p-2 rounded-lg transition-colors text-slate-600 hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed"
        title={tr('Undo (Ctrl+Z)')}
      >
        <span translate="no" className="notranslate material-symbols-outlined text-lg">undo</span>
      </button>
      <button
        onClick={() => editor.chain().focus().redo().run()}
        disabled={!editor.can().chain().focus().redo().run()}
        className="p-2 rounded-lg transition-colors text-slate-600 hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed"
        title={tr('Redo (Ctrl+Y)')}
      >
        <span translate="no" className="notranslate material-symbols-outlined text-lg">redo</span>
      </button>
    </div>
  );
}

function EditorToolbarBlockElements({ editor }: Pick<EditorToolbarProps, 'editor'>) {
  return (
    <div className="flex items-center gap-1 border-r border-slate-300 pr-2 mr-2">
      <button
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
        className={`p-2 rounded-lg transition-colors ${
            editor.isActive('blockquote')
              ? 'bg-indigo-100 text-indigo-700'
              : 'text-slate-600 hover:bg-slate-200'
          }`}
        title={tr('Blockquote')}
      >
        <span translate="no" className="notranslate material-symbols-outlined text-lg">format_quote</span>
      </button>
      <button
        onClick={() => editor.chain().focus().toggleCodeBlock().run()}
        className={`p-2 rounded-lg transition-colors ${
            editor.isActive('codeBlock')
              ? 'bg-indigo-100 text-indigo-700'
              : 'text-slate-600 hover:bg-slate-200'
          }`}
        title={tr('Code Block')}
      >
        <span translate="no" className="notranslate material-symbols-outlined text-lg">code_blocks</span>
      </button>
      <button
        onClick={() => editor.chain().focus().setHorizontalRule().run()}
        className="p-2 rounded-lg transition-colors text-slate-600 hover:bg-slate-200"
        title={tr('Horizontal Rule')}
      >
        <span translate="no" className="notranslate material-symbols-outlined text-lg">remove</span>
      </button>
    </div>
  );
}

type EditorToolbarLinksMediaProps = Pick<EditorToolbarProps, 'editor' | 'setLinkUrl' | 'setShowLinkModal' | 'handleImageUpload'>;

function EditorToolbarLinksMedia({ editor, setLinkUrl, setShowLinkModal, handleImageUpload }: EditorToolbarLinksMediaProps) {
  return (
    <div className="flex items-center gap-1 border-r border-slate-300 pr-2 mr-2">
      <button
        onClick={() => {
          const previousUrl = editor.getAttributes('link').href;
          if (previousUrl) {
            setLinkUrl(previousUrl);
          } else {
            setLinkUrl('');
          }
          setShowLinkModal(true);
        }}
        className={`p-2 rounded-lg transition-colors ${
            editor.isActive('link')
              ? 'bg-indigo-100 text-indigo-700'
              : 'text-slate-600 hover:bg-slate-200'
          }`}
        title={tr('Insert/Edit Link')}
      >
        <span translate="no" className="notranslate material-symbols-outlined text-lg">link</span>
      </button>
      <button
        onClick={() => {
          if (editor.isActive('link')) {
            editor.chain().focus().unsetLink().run();
          }
        }}
        disabled={!editor.isActive('link')}
        className="p-2 rounded-lg transition-colors text-slate-600 hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed"
        title={tr('Remove Link')}
      >
        <span translate="no" className="notranslate material-symbols-outlined text-lg">link_off</span>
      </button>
      <button
        onClick={handleImageUpload}
        className="p-2 rounded-lg transition-colors text-slate-600 hover:bg-slate-200"
        title={tr('Insert Image')}
      >
        <span translate="no" className="notranslate material-symbols-outlined text-lg">image</span>
      </button>
    </div>
  );
}

function EditorToolbarHeadings({ editor }: Pick<EditorToolbarProps, 'editor'>) {
  return (
    <div className="flex items-center gap-1 border-r border-slate-300 pr-2 mr-2">
      <button
        onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
        className={`p-2 rounded-lg transition-colors ${
            editor.isActive('heading', { level: 1 })
              ? 'bg-indigo-100 text-indigo-700'
              : 'text-slate-600 hover:bg-slate-200'
          }`}
        title={tr('Heading 1')}
      >
        <span translate="no" className="notranslate material-symbols-outlined text-lg">title</span>
      </button>
      <button
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        className={`p-2 rounded-lg transition-colors ${
            editor.isActive('heading', { level: 2 })
              ? 'bg-indigo-100 text-indigo-700'
              : 'text-slate-600 hover:bg-slate-200'
          }`}
        title={tr('Heading 2')}
      >
        <span translate="no" className="notranslate material-symbols-outlined text-lg">text_fields</span>
      </button>
      <button
        onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        className={`p-2 rounded-lg transition-colors ${
            editor.isActive('heading', { level: 3 })
              ? 'bg-indigo-100 text-indigo-700'
              : 'text-slate-600 hover:bg-slate-200'
          }`}
        title={tr('Heading 3')}
      >
        <span translate="no" className="notranslate material-symbols-outlined text-lg">text_fields</span>
      </button>
      <button
        onClick={() => editor.chain().focus().setParagraph().run()}
        className={`p-2 rounded-lg transition-colors ${
            editor.isActive('paragraph')
              ? 'bg-indigo-100 text-indigo-700'
              : 'text-slate-600 hover:bg-slate-200'
          }`}
        title={tr('Paragraph')}
      >
        <span translate="no" className="notranslate material-symbols-outlined text-lg">text_snippet</span>
      </button>
    </div>
  );
}

function EditorToolbarTextFormatting({ editor }: Pick<EditorToolbarProps, 'editor'>) {
  return (
    <div className="flex items-center gap-1 border-r border-slate-300 pr-2 mr-2">
      <button
        onClick={() => editor.chain().focus().toggleBold().run()}
        disabled={!editor.can().chain().focus().toggleBold().run()}
        className={`p-2 rounded-lg transition-colors ${
            editor.isActive('bold')
              ? 'bg-indigo-100 text-indigo-700'
              : 'text-slate-600 hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed'
          }`}
        title={tr('Bold (Ctrl+B)')}
      >
        <span translate="no" className="notranslate material-symbols-outlined text-lg">format_bold</span>
      </button>
      <button
        onClick={() => editor.chain().focus().toggleItalic().run()}
        disabled={!editor.can().chain().focus().toggleItalic().run()}
        className={`p-2 rounded-lg transition-colors ${
            editor.isActive('italic')
              ? 'bg-indigo-100 text-indigo-700'
              : 'text-slate-600 hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed'
          }`}
        title={tr('Italic (Ctrl+I)')}
      >
        <span translate="no" className="notranslate material-symbols-outlined text-lg">format_italic</span>
      </button>
      <button
        onClick={() => editor.chain().focus().toggleStrike().run()}
        disabled={!editor.can().chain().focus().toggleStrike().run()}
        className={`p-2 rounded-lg transition-colors ${
            editor.isActive('strike')
              ? 'bg-indigo-100 text-indigo-700'
              : 'text-slate-600 hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed'
          }`}
        title={tr('Strikethrough')}
      >
        <span translate="no" className="notranslate material-symbols-outlined text-lg">strikethrough_s</span>
      </button>
      <button
        onClick={() => editor.chain().focus().toggleCode().run()}
        disabled={!editor.can().chain().focus().toggleCode().run()}
        className={`p-2 rounded-lg transition-colors ${
            editor.isActive('code')
              ? 'bg-indigo-100 text-indigo-700'
              : 'text-slate-600 hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed'
          }`}
        title={tr('Inline Code')}
      >
        <span translate="no" className="notranslate material-symbols-outlined text-lg">code</span>
      </button>
    </div>
  );
}

export function EditorToolbar({ editor, setLinkUrl, setShowLinkModal, handleImageUpload }: EditorToolbarProps) {
  return (
    <div className="border-b border-slate-200 bg-slate-50 px-4 py-2 flex items-center gap-2 flex-wrap">
      {/* Text Formatting */}
      <EditorToolbarTextFormatting editor={editor} />

      {/* Headings */}
      <EditorToolbarHeadings editor={editor} />

      {/* Lists */}
      <div className="flex items-center gap-1 border-r border-slate-300 pr-2 mr-2">
        <button
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={`p-2 rounded-lg transition-colors ${
              editor.isActive('bulletList')
                ? 'bg-indigo-100 text-indigo-700'
                : 'text-slate-600 hover:bg-slate-200'
            }`}
          title={tr('Bullet List')}
        >
          <span translate="no" className="notranslate material-symbols-outlined text-lg">format_list_bulleted</span>
        </button>
        <button
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={`p-2 rounded-lg transition-colors ${
              editor.isActive('orderedList')
                ? 'bg-indigo-100 text-indigo-700'
                : 'text-slate-600 hover:bg-slate-200'
            }`}
          title={tr('Ordered List')}
        >
          <span translate="no" className="notranslate material-symbols-outlined text-lg">format_list_numbered</span>
        </button>
      </div>

      {/* Block Elements */}
      <EditorToolbarBlockElements editor={editor} />

      {/* Links & Media */}
      <EditorToolbarLinksMedia editor={editor} setLinkUrl={setLinkUrl} setShowLinkModal={setShowLinkModal} handleImageUpload={handleImageUpload} />

      {/* Undo/Redo */}
      <EditorToolbarUndoRedo editor={editor} />
    </div>
  );
}
