import React, { useState } from 'react';
import { LIMITS } from '../constants';
import { useChainBio } from '@/context/StacksContext';

const LinksManager: React.FC = () => {
  const { userLinks, addLink, updateLink, removeLink, isLoading, pendingTx } = useChainBio();

  const [newTitle, setNewTitle] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editUrl, setEditUrl] = useState('');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (userLinks.length >= LIMITS.MAX_LINKS) return;

    try {
      await addLink(newTitle, newUrl);
      setNewTitle('');
      setNewUrl('');
    } catch (err) {
      console.error('Error adding link:', err);
    }
  };

  const handleRemove = async (id: number) => {
    try {
      await removeLink(id);
    } catch (err) {
      console.error('Error removing link:', err);
    }
  };

  const handleUpdate = async (id: number) => {
    try {
      await updateLink(id, editTitle, editUrl);
      setEditingId(null);
    } catch (err) {
      console.error('Error updating link:', err);
    }
  };

  const links = userLinks || [];
  const hasPendingTx = pendingTx !== null;
  const isDisabled = hasPendingTx || isLoading;

  // Get button text based on pending transaction type
  const getButtonText = () => {
    if (pendingTx === 'adding-link') return 'Adding Link... (Confirming on Chain)';
    if (pendingTx === 'updating-link') return 'Updating Link... (Confirming on Chain)';
    if (pendingTx === 'removing-link') return 'Removing Link... (Confirming on Chain)';
    if (hasPendingTx) return 'Transaction Pending...';
    return 'Add Link';
  };

  return (
    <div className="flex flex-col h-full">
      {/* Existing Links List */}
      <div className="flex-1 space-y-4 mb-8">
        {links.length === 0 && (
          <div className="p-10 border-2 border-dashed border-zinc-50 rounded-3xl text-center">
            <p className="text-[11px] font-bold text-zinc-300 uppercase tracking-widest leading-loose">No active registry assets.<br />Use the form below to initiate.</p>
          </div>
        )}
        {links.sort((a, b) => a['link-id'] - b['link-id']).map((link, idx) => (
          <div key={link['link-id']} className="p-5 bg-zinc-50/80 rounded-3xl border border-zinc-100 group transition-all hover:bg-white hover:shadow-sm">
            {editingId === link['link-id'] ? (
              <div className="space-y-4">
                <input
                  value={editTitle}
                  onChange={e => setEditTitle(e.target.value)}
                  className="w-full text-xs font-bold px-5 py-3 soft-input bg-white"
                  maxLength={LIMITS.LINK_TITLE_MAX_LENGTH}
                  disabled={isDisabled}
                />
                <input
                  value={editUrl}
                  onChange={e => setEditUrl(e.target.value)}
                  className="w-full text-xs font-medium px-5 py-3 soft-input bg-white"
                  maxLength={LIMITS.LINK_URL_MAX_LENGTH}
                  disabled={isDisabled}
                />
                <div className="flex gap-2 justify-end pt-2">
                  <button onClick={() => setEditingId(null)} className="text-[10px] font-bold uppercase text-zinc-400 px-4 py-2 hover:text-zinc-600" disabled={isDisabled}>Cancel</button>
                  <button onClick={() => handleUpdate(link['link-id'])} className="text-[10px] font-bold uppercase bg-zinc-900 text-white px-6 py-2.5 rounded-xl shadow-lg disabled:opacity-50" disabled={isDisabled}>
                    {isDisabled ? 'Processing...' : 'Confirm'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-sm transition-transform group-hover:scale-110 ${idx % 2 === 0 ? 'bg-[#FF5C00]' : 'bg-zinc-800'}`}>
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L1 21h22L12 2zm0 3.45l8.1 14.1H3.9L12 5.45z" /></svg>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <h4 className="text-[13px] font-bold text-zinc-900 truncate tracking-tight">{link.title}</h4>
                    <span className="text-[8px] font-mono font-bold bg-zinc-900 text-white px-1.5 py-0.5 rounded-md">ID:{link['link-id']}</span>
                  </div>
                  <p className="text-[11px] font-medium text-zinc-400 truncate underline decoration-zinc-100">{link.url}</p>
                </div>
                <div className="flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => { setEditingId(link['link-id']); setEditTitle(link.title); setEditUrl(link.url); }}
                    className="w-7 h-7 bg-white rounded-lg flex items-center justify-center text-zinc-400 hover:text-zinc-900 shadow-sm border border-zinc-50"
                    disabled={isDisabled}
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                  </button>
                  <button
                    onClick={() => handleRemove(link['link-id'])}
                    className="w-7 h-7 bg-white rounded-lg flex items-center justify-center text-red-200 hover:text-red-500 shadow-sm border border-zinc-50"
                    disabled={isDisabled}
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Add Link Form at bottom */}
      {links.length < LIMITS.MAX_LINKS ? (
        <form onSubmit={handleAdd} className="mt-auto bg-zinc-50/50 p-6 rounded-3xl border border-zinc-50 space-y-4">
          <div className="flex justify-between items-center mb-1">
            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400">Initiate Link</h3>
            <div className="h-1 flex-1 mx-4 bg-zinc-100 rounded-full overflow-hidden">
              <div className="h-full bg-zinc-900 transition-all duration-700" style={{ width: `${(links.length / 10) * 100}%` }}></div>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3">
            <input
              type="text"
              value={newTitle}
              onChange={e => setNewTitle(e.target.value)}
              placeholder="Asset Title (e.g. GitHub)"
              maxLength={LIMITS.LINK_TITLE_MAX_LENGTH}
              className="soft-input px-6 py-4 text-xs font-bold bg-white"
              required
              disabled={isDisabled}
            />
            <input
              type="url"
              value={newUrl}
              onChange={e => setNewUrl(e.target.value)}
              placeholder="https://..."
              maxLength={LIMITS.LINK_URL_MAX_LENGTH}
              className="soft-input px-6 py-4 text-xs font-bold bg-white"
              required
              disabled={isDisabled}
            />
          </div>
          <button
            type="submit"
            disabled={isDisabled}
            className="w-full h-14 bg-zinc-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-black transition-all disabled:opacity-30 shadow-xl shadow-zinc-200"
          >
            {getButtonText()}
          </button>
        </form>
      ) : (
        <div className="p-6 bg-orange-50 rounded-3xl border border-orange-100 text-[10px] font-black uppercase text-center text-orange-600 tracking-[0.2em]">
          Registry Full (10/10)
        </div>
      )}
    </div>
  );
};

export default LinksManager;
