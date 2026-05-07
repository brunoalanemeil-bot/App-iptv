/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Plus, Link as LinkIcon, Trash2, List as ListIcon } from 'lucide-react';
import { Playlist } from '../types';
import { generateId } from '../lib/utils';
import { parseM3U } from '../lib/parser';
import { motion, AnimatePresence } from 'motion/react';

interface PlaylistManagerProps {
  playlists: Playlist[];
  onAddPlaylist: (playlist: Playlist) => void;
  onRemovePlaylist: (id: string) => void;
  onSelectPlaylist: (playlist: Playlist) => void;
  currentPlaylistId?: string;
}

export const PlaylistManager = ({
  playlists,
  onAddPlaylist,
  onRemovePlaylist,
  onSelectPlaylist,
  currentPlaylistId,
}: PlaylistManagerProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [url, setUrl] = useState('');
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const channels = await parseM3U(url);
      const newPlaylist: Playlist = {
        id: generateId(),
        name: name || 'Minha Lista',
        url,
        channels,
        lastUpdated: Date.now(),
      };
      onAddPlaylist(newPlaylist);
      setUrl('');
      setName('');
      setIsOpen(false);
    } catch (err) {
      setError('Não foi possível carregar a lista. Verifique a URL.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <ListIcon size={20} className="text-blue-500" />
          Suas Listas
        </h2>
        <button
          onClick={() => setIsOpen(true)}
          className="p-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
          title="Adicionar Lista"
        >
          <Plus size={20} />
        </button>
      </div>

      <div className="flex flex-col gap-2">
        {playlists.length === 0 && (
          <p className="text-zinc-500 text-sm text-center py-8">
            Nenhuma lista adicionada ainda.
          </p>
        )}
        {playlists.map((pl) => (
          <div
            key={pl.id}
            onClick={() => onSelectPlaylist(pl)}
            className={`group flex items-center justify-between p-4 rounded-none cursor-pointer border transition-all ${
              currentPlaylistId === pl.id
                ? 'bg-primary/10 border-primary'
                : 'bg-[#111] border-white/10 hover:border-white/30'
            }`}
          >
            <div className="flex flex-col overflow-hidden">
              <span className="font-bold truncate uppercase tracking-tight">{pl.name}</span>
              <span className="text-[10px] text-white/40 uppercase font-bold">
                {pl.channels.length} CANAIS
              </span>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onRemovePlaylist(pl.id);
              }}
              className="p-2 opacity-0 group-hover:opacity-100 hover:text-primary transition-all"
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>

      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-[#050505] border border-white/10 p-10 rounded-none w-full max-w-lg shadow-2xl"
            >
              <h3 className="text-4xl font-black mb-8 uppercase tracking-tighter">Adicionar Lista</h3>
              <form onSubmit={handleAdd} className="flex flex-col gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-[0.2em] text-white/40 font-black">
                    Nome da Lista
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="EX: CANAIS PREMIUM"
                    className="w-full bg-white/5 border border-white/10 rounded-none p-4 focus:border-primary outline-none font-bold uppercase"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-[0.2em] text-white/40 font-black">
                    URL M3U
                  </label>
                  <div className="relative">
                    <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={16} />
                    <input
                      type="url"
                      required
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      placeholder="HTTPS://..."
                      className="w-full bg-white/5 border border-white/10 rounded-none py-4 pl-12 pr-4 focus:border-primary outline-none font-mono text-sm"
                    />
                  </div>
                </div>
                {error && <p className="text-primary text-xs font-bold uppercase">{error}</p>}
                <div className="flex gap-4 pt-4">
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="flex-1 py-4 font-black uppercase tracking-widest text-xs border border-white/10 hover:bg-white/5 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="flex-1 py-4 bg-white text-black font-black uppercase tracking-widest text-xs hover:bg-primary hover:text-white transition-colors disabled:opacity-50"
                  >
                    {isLoading ? 'CARREGANDO...' : 'ADICIONAR'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
