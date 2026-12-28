import { tr } from '../../../i18n';

function LinkUrlField({ linkUrl, setLinkUrl, editor, setShowLinkModal }: Record<'setLinkUrl' | 'editor' | 'setShowLinkModal', any> & { linkUrl: string }) {
  return (
    <div>
      <label className="block text-sm font-semibold text-slate-700 mb-2">{tr('URL')}</label>
      <input
        type="url"
        value={linkUrl}
        onChange={(e) => setLinkUrl(e.target.value)}
        placeholder="https://example.com"
        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
        autoFocus
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            if (linkUrl) {
              editor.chain().focus().setLink({ href: linkUrl }).run();
              setShowLinkModal(false);
              setLinkUrl('');
            }
          }
          if (e.key === 'Escape') {
            setShowLinkModal(false);
            setLinkUrl('');
          }
        }}
      />
    </div>
  );
}

export function LinkModal({ setShowLinkModal, setLinkUrl, linkUrl, editor }: Record<'setShowLinkModal' | 'setLinkUrl' | 'editor', any> & { linkUrl: string }) {
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-slate-900">{tr('Insert Link')}</h3>
          <button
            onClick={() => {
              setShowLinkModal(false);
              setLinkUrl('');
            }}
            className="p-1 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <span translate="no" className="notranslate material-symbols-outlined text-slate-600">close</span>
          </button>
        </div>
        <div className="space-y-4">
          <LinkUrlField linkUrl={linkUrl} setLinkUrl={setLinkUrl} editor={editor} setShowLinkModal={setShowLinkModal} />
          <div className="flex items-center justify-end gap-3">
            <button
              onClick={() => {
                setShowLinkModal(false);
                setLinkUrl('');
              }}
              className="px-4 py-2 text-slate-700 hover:bg-slate-100 rounded-lg font-semibold transition-colors"
            >
              {tr('Cancel')}
            </button>
            <button
              onClick={() => {
                if (linkUrl) {
                  // If no text is selected, insert the URL as text
                  if (editor.state.selection.empty) {
                    editor.chain().focus().insertContent(`<a href="${linkUrl}">${linkUrl}</a>`).run();
                  } else {
                    editor.chain().focus().setLink({ href: linkUrl }).run();
                  }
                  setShowLinkModal(false);
                  setLinkUrl('');
                }
              }}
              disabled={!linkUrl}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white rounded-lg font-semibold transition-colors"
            >
              {tr('Insert Link')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
