/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo, useEffect } from 'react';
import { Search, Monitor, Filter, Heart, Menu, X, Settings, Disc, Calendar, Trash2, Play } from 'lucide-react';
import { Channel, Playlist, Recording } from './types';
import { PlaylistManager } from './components/PlaylistManager';
import { VideoJSPlayer } from './components/VideoPlayer';
import { ScheduleModal } from './components/ScheduleModal';
import { cn } from './lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [playlists, setPlaylists] = useState<Playlist[]>(() => {
    const saved = localStorage.getItem('vision_iptv_playlists');
    return saved ? JSON.parse(saved) : [];
  });
  const [currentPlaylist, setCurrentPlaylist] = useState<Playlist | undefined>(playlists[0]);
  const [selectedChannel, setSelectedChannel] = useState<Channel | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Tudo');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [favorites, setFavorites] = useState<string[]>(() => {
    const saved = localStorage.getItem('vision_iptv_favorites');
    return saved ? JSON.parse(saved) : [];
  });

  const [recordings, setRecordings] = useState<Recording[]>(() => {
    const saved = localStorage.getItem('vision_iptv_recordings');
    return saved ? JSON.parse(saved) : [];
  });
  const [isScheduling, setIsScheduling] = useState<Channel | null>(null);
  const [showApkModal, setShowApkModal] = useState(false);
  const [view, setView] = useState<'live' | 'movies' | 'series' | 'recordings'>('live');

  // Categorization helpers
  const isMovieGroup = (group: string) => {
    const g = group.toLowerCase();
    return g.includes('filme') || g.includes('movie') || g.includes('cinema');
  };

  const isSeriesGroup = (group: string) => {
    const g = group.toLowerCase();
    return g.includes('serie') || g.includes('série') || g.includes('series');
  };

  const categories = useMemo(() => {
    if (!currentPlaylist) return ['Tudo'];
    const groups = currentPlaylist.channels.map(c => c.group.title);
    
    let filteredGroups = [...new Set(groups)];
    
    if (view === 'movies') {
      filteredGroups = filteredGroups.filter(g => isMovieGroup(g));
    } else if (view === 'series') {
      filteredGroups = filteredGroups.filter(g => isSeriesGroup(g));
    } else if (view === 'live') {
      filteredGroups = filteredGroups.filter(g => !isMovieGroup(g) && !isSeriesGroup(g));
    }

    return ['Tudo', 'Favoritos', ...filteredGroups];
  }, [currentPlaylist, view]);

  const filteredChannels = useMemo(() => {
    if (!currentPlaylist) return [];
    
    let base = currentPlaylist.channels;

    // Filter by main view first
    if (view === 'live') {
      base = base.filter(c => !isMovieGroup(c.group.title) && !isSeriesGroup(c.group.title));
    } else if (view === 'movies') {
      base = base.filter(c => isMovieGroup(c.group.title));
    } else if (view === 'series') {
      base = base.filter(c => isSeriesGroup(c.group.title));
    }

    // Filter by specific sub-category
    if (selectedCategory === 'Favoritos') {
      base = base.filter(c => favorites.includes(c.url));
    } else if (selectedCategory !== 'Tudo') {
      base = base.filter(c => c.group.title === selectedCategory);
    }

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      base = base.filter(c => c.name.toLowerCase().includes(q));
    }

    return base;
  }, [currentPlaylist, view, selectedCategory, searchQuery, favorites]);

  const toggleFavorite = (url: string) => {
    setFavorites(prev => 
      prev.includes(url) ? prev.filter(f => f !== url) : [...prev, url]
    );
  };

  const handleAddPlaylist = (pl: Playlist) => {
    setPlaylists(prev => [...prev, pl]);
    setCurrentPlaylist(pl);
  };

  const handleRemovePlaylist = (id: string) => {
    setPlaylists(prev => prev.filter(p => p.id !== id));
    if (currentPlaylist?.id === id) setCurrentPlaylist(undefined);
  };

  const handleSchedule = (recording: Recording) => {
    setRecordings(prev => [...prev, recording]);
  };

  const removeRecording = (id: string) => {
    setRecordings(prev => prev.filter(r => r.id !== id));
  };

  return (
    <div className="flex h-screen bg-[#050505] overflow-hidden">
      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: isSidebarOpen ? 300 : 0, opacity: isSidebarOpen ? 1 : 0 }}
        className="h-full bg-[#050505] border-r border-white/10 flex flex-col relative z-30"
      >
        <div className="p-10 shrink-0">
          <h1 className="text-2xl font-black tracking-tighter text-primary">
            IPTV.BOLD
          </h1>
          <p className="text-[10px] text-white/40 uppercase tracking-[0.2em] mt-2 font-bold">
            System Version 4.0.2
          </p>
        </div>

        <nav className="px-10 mb-8 space-y-4">
          <button 
            onClick={() => { setView('live'); setSelectedCategory('Tudo'); setSelectedChannel(null); }}
            className={cn("text-4xl font-black transition-all uppercase tracking-tighter block w-full text-left", 
              view === 'live' ? "text-primary" : "text-white opacity-20 hover:opacity-100")}
          >
            01 LIVE
          </button>
          <button 
            onClick={() => { setView('movies'); setSelectedCategory('Tudo'); setSelectedChannel(null); }}
            className={cn("text-4xl font-black transition-all uppercase tracking-tighter block w-full text-left", 
              view === 'movies' ? "text-primary" : "text-white opacity-20 hover:opacity-100")}
          >
            02 MOVIES
          </button>
          <button 
            onClick={() => { setView('series'); setSelectedCategory('Tudo'); setSelectedChannel(null); }}
            className={cn("text-4xl font-black transition-all uppercase tracking-tighter block w-full text-left", 
              view === 'series' ? "text-primary" : "text-white opacity-20 hover:opacity-100")}
          >
            03 SERIES
          </button>
          <button 
            onClick={() => { setView('recordings'); setSelectedCategory('Tudo'); setSelectedChannel(null); }}
            className={cn("text-4xl font-black transition-all uppercase tracking-tighter block w-full text-left", 
              view === 'recordings' ? "text-primary" : "text-white opacity-20 hover:opacity-100")}
          >
            04 DVR
          </button>
        </nav>

        <div className="flex-1 overflow-y-auto custom-scrollbar px-6">
          {view !== 'recordings' ? (
            <>
              <PlaylistManager
                playlists={playlists}
                onAddPlaylist={handleAddPlaylist}
                onRemovePlaylist={handleRemovePlaylist}
                onSelectPlaylist={setCurrentPlaylist}
                currentPlaylistId={currentPlaylist?.id}
              />

              {currentPlaylist && (
                <div className="py-10 border-t border-white/10">
                  <h3 className="text-[10px] uppercase tracking-[0.2em] text-white/40 font-black mb-6 px-4">Categorias</h3>
                  <div className="space-y-4">
                    {categories.slice(0, 8).map((cat, i) => (
                      <button
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        className={cn(
                          "w-full text-left px-4 py-2 text-2xl font-black transition-all uppercase tracking-tighter truncate",
                          selectedCategory === cat 
                            ? "text-primary translate-x-1" 
                            : "text-white opacity-20 hover:opacity-100"
                        )}
                      >
                        {cat === 'Tudo' ? 'TUDO' : cat.substring(0, 15)}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="py-2">
              <h3 className="text-[10px] uppercase tracking-[0.2em] text-white/40 font-black mb-6 px-4 tracking-tighter">Gravações</h3>
              <div className="space-y-4 px-4 overflow-hidden">
                {recordings.length === 0 && (
                  <p className="text-[10px] uppercase tracking-[0.2em] text-white/20 font-black text-center py-10">Sem gravações</p>
                )}
                {recordings.map(rec => (
                   <div key={rec.id} className="p-4 border border-white/10 bg-white/5 relative group">
                      <div className="flex justify-between items-start mb-2">
                         <span className={cn("text-[8px] font-black uppercase tracking-widest px-2 py-0.5", 
                           rec.status === 'scheduled' ? "bg-zinc-800 text-zinc-400" : 
                           rec.status === 'recording' ? "bg-red-600 text-white animate-pulse" : 
                           rec.status === 'completed' ? "bg-green-600 text-white" : "bg-zinc-900 text-zinc-600")}>
                           {rec.status}
                         </span>
                         <button onClick={() => removeRecording(rec.id)} className="text-white/20 hover:text-primary transition-colors">
                            <Trash2 size={12} />
                         </button>
                      </div>
                      <h4 className="text-xs font-black uppercase tracking-tighter truncate">{rec.title}</h4>
                      <p className="text-[10px] text-white/40 font-bold uppercase tracking-widest mt-1">
                        {new Date(rec.startTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} • {rec.duration}m
                      </p>
                   </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="p-8 border-t border-white/5 bg-[#050505] space-y-4">
          <button 
            onClick={() => setShowApkModal(true)}
            className="w-full py-4 bg-primary text-white font-black uppercase tracking-widest text-[10px] flex items-center justify-center gap-2 hover:bg-white hover:text-black transition-all"
          >
            <Disc size={14} className="animate-pulse" /> OBTER APK MOBILE
          </button>
          <div className="flex justify-between items-center px-1">
            <span className="text-[10px] text-white/40 uppercase font-bold tracking-widest leading-none">Network: Connected</span>
            <span className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]"></span>
          </div>
          <button className="flex items-center gap-3 w-full p-2 text-white/20 hover:text-white transition-colors text-[10px] uppercase font-black tracking-widest">
            <Settings size={14} />
            System Configuration
          </button>
        </div>
      </motion.aside>

      {/* APK MODAL */}
      <AnimatePresence>
        {showApkModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/95 backdrop-blur-2xl">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-[#0a0a0a] border border-white/10 p-12 max-w-2xl w-full relative"
            >
              <button 
                onClick={() => setShowApkModal(false)}
                className="absolute top-8 right-8 text-white/20 hover:text-white transition-colors"
              >
                <X size={32} />
              </button>

              <span className="text-primary font-black text-sm uppercase tracking-widest mb-6 block">• EXPORTAÇÃO MOBILE</span>
              <h2 className="text-5xl font-black uppercase tracking-tighter mb-8 leading-tight">Como baixar o<br/>Aplicativo APK</h2>
              
              <div className="space-y-8 text-white/60">
                <div className="flex gap-6">
                  <div className="w-12 h-12 bg-white/5 border border-white/10 flex items-center justify-center shrink-0 font-black text-white/20">01</div>
                  <div>
                    <h4 className="text-white font-bold uppercase mb-2">Versão PWA (Recomendado)</h4>
                    <p className="text-sm">Abra este link no Chrome do seu Android, clique nos três pontos e selecione <strong>"Instalar Aplicativo"</strong>. Ele funcionará como um app nativo.</p>
                  </div>
                </div>

                <div className="flex gap-6">
                  <div className="w-12 h-12 bg-white/5 border border-white/10 flex items-center justify-center shrink-0 font-black text-white/20">02</div>
                  <div>
                    <h4 className="text-white font-bold uppercase mb-2">Build Nativa (APK)</h4>
                    <p className="text-sm">Para gerar um arquivo .apk real, você pode exportar este código para o GitHub e usar o <strong>Capacitor</strong> ou <strong>Cordova</strong> para empacotar o projeto.</p>
                  </div>
                </div>

                <div className="pt-8 flex gap-4">
                  <button 
                    onClick={() => {
                      alert("Iniciando preparação do manifesto PWA...");
                      setShowApkModal(false);
                    }}
                    className="flex-1 py-4 bg-white text-black font-black uppercase tracking-widest text-xs hover:bg-primary hover:text-white transition-all"
                  >
                    CONFIGURAR PARA CELULAR
                  </button>
                  <button 
                    onClick={() => setShowApkModal(false)}
                    className="flex-1 py-4 border border-white/10 text-white font-black uppercase tracking-widest text-xs hover:bg-white/5 transition-all"
                  >
                    ENTENDI
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full bg-[#050505] relative z-10">
        {/* Header */}
        <header className="h-20 border-b border-white/5 flex items-center justify-between px-12 shrink-0 sticky top-0 z-20">
          <div className="flex items-center gap-8 flex-1">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 hover:bg-white/5 rounded-none text-white/40 hover:text-white transition-all"
            >
              {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            <div className="relative max-w-md w-full">
              <Search className="absolute left-0 top-1/2 -translate-y-1/2 text-white/20" size={16} />
              <input
                type="text"
                placeholder="PROCURAR CANAL..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent border-none py-2 pl-8 pr-4 focus:ring-0 outline-none text-xs font-black tracking-widest uppercase placeholder:text-white/10 transition-all"
              />
            </div>
          </div>
          <div className="flex items-center gap-8 text-[11px] font-black uppercase tracking-widest text-white/40">
            <span className="hover:text-white cursor-pointer transition-colors" onClick={() => setView('live')}>TV AO VIVO</span>
            <span className="hover:text-white cursor-pointer transition-colors" onClick={() => setView('recordings')}>GRAVAÇÕES</span>
            <span className="hover:text-white cursor-pointer transition-colors">CONTA</span>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-12 flex flex-col gap-6 custom-scrollbar">
          {selectedChannel ? (
            <motion.div 
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full space-y-8"
            >
              <div className="flex items-end justify-between border-b border-white/10 pb-8">
                <div className="flex items-center gap-8">
                  <button 
                    onClick={() => setSelectedChannel(null)}
                    className="p-4 bg-white text-black hover:bg-primary hover:text-white transition-all font-black uppercase tracking-widest text-xs"
                  >
                    VOLTAR
                  </button>
                  <div>
                    <span className="text-primary font-black text-sm uppercase tracking-widest mb-2 block">• Reproduzindo Agora</span>
                    <h2 className="text-6xl font-black uppercase tracking-tighter leading-none">{selectedChannel.name}</h2>
                  </div>
                </div>
                <div className="flex gap-4">
                  <button 
                    onClick={() => setIsScheduling(selectedChannel)}
                    className="p-4 border border-white/10 text-white/40 hover:text-primary transition-all flex items-center gap-2 font-black text-xs tracking-widest"
                  >
                    <Disc size={20} className="text-primary" /> AGENDAR DVR
                  </button>
                  <button 
                    onClick={() => toggleFavorite(selectedChannel.url)}
                    className={cn(
                      "p-4 border transition-all",
                      favorites.includes(selectedChannel.url) 
                        ? "bg-primary text-white border-primary" 
                        : "bg-transparent border-white/10 text-white/40 hover:text-white"
                    )}
                  >
                    <Heart size={24} fill={favorites.includes(selectedChannel.url) ? "currentColor" : "none"} />
                  </button>
                </div>
              </div>
              <div className="aspect-video w-full rounded-none overflow-hidden border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)] bg-black relative">
                <VideoJSPlayer 
                  options={{
                    autoplay: true,
                    controls: true,
                    responsive: true,
                    fluid: true,
                    sources: [{
                      src: selectedChannel.url,
                      type: 'application/x-mpegURL'
                    }]
                  }}
                />
              </div>
            </motion.div>
          ) : view === 'recordings' ? (
            <div className="space-y-12">
               <div>
                 <span className="text-primary font-black text-sm uppercase tracking-widest mb-4 block">• Digital Video Recorder</span>
                 <h2 className="huge-text">Suas<br/>Gravações</h2>
               </div>
               
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                 {recordings.filter(r => r.status === 'completed').map((rec, i) => (
                    <motion.div
                      key={rec.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="channel-card p-8 flex flex-col justify-between h-[240px] relative group"
                    >
                      <div>
                        <div className="flex justify-between items-start mb-4">
                           <span className="text-white/20 font-mono text-[10px] uppercase font-bold tracking-widest">DR 00{i+1}</span>
                           <span className="bg-green-600/20 text-green-500 font-black text-[8px] uppercase tracking-widest px-2 py-0.5">Disponível</span>
                        </div>
                        <h3 className="text-3xl font-black uppercase tracking-tighter leading-none group-hover:text-primary transition-colors">
                          {rec.title}
                        </h3>
                        <p className="text-[10px] text-white/40 font-black uppercase tracking-[0.2em] mt-4">{rec.channelName}</p>
                      </div>
                      
                      <div className="flex items-center justify-between pt-6 border-t border-white/5">
                        <span className="text-[10px] font-black tracking-widest text-white/20">Saved @ {new Date(rec.startTime).toLocaleDateString()}</span>
                        <Play size={20} className="text-primary group-hover:scale-125 transition-transform" />
                      </div>
                    </motion.div>
                 ))}
               </div>

               {recordings.filter(r => r.status === 'completed').length === 0 && (
                 <div className="flex flex-col items-center justify-center py-20 text-center">
                    <Disc size={64} className="text-white/5 mb-6" />
                    <p className="text-[10px] uppercase tracking-[0.4em] text-white/20 font-black">Nenhuma Gravação disponível no momento</p>
                 </div>
               )}

               <div className="pt-12 border-t border-white/10">
                 <h3 className="text-primary font-black text-xs uppercase tracking-[0.2em] mb-8">• Agendamentos Ativos</h3>
                 <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
                   {recordings.filter(r => r.status === 'scheduled').map((rec) => (
                      <div key={rec.id} className="border border-white/5 p-6 bg-white/5 relative opacity-60 hover:opacity-100 transition-opacity">
                         <span className="absolute top-4 right-4 text-white/10"><Calendar size={14} /></span>
                         <h4 className="text-sm font-black uppercase tracking-tighter mb-4">{rec.title}</h4>
                         <div className="space-y-1">
                            <p className="text-[9px] font-black uppercase tracking-widest text-primary">{new Date(rec.startTime).toLocaleString()}</p>
                            <p className="text-[9px] font-bold uppercase tracking-widest text-white/40">{rec.duration} MINUTOS</p>
                         </div>
                      </div>
                   ))}
                 </div>
               </div>
            </div>
          ) : (
            <>
              {!currentPlaylist ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center gap-8">
                  <span className="text-primary font-black text-sm uppercase tracking-widest mb-4 block animate-pulse">• Sistema Pronto</span>
                  <h2 className="huge-text opacity-10">Start<br/>System</h2>
                  <p className="text-[10px] uppercase tracking-[0.4em] text-white/40 font-black max-w-xs mx-auto">
                    Conecte uma lista M3U para inicializar os módulos de transmissão.
                  </p>
                </div>
              ) : (
                <div className="space-y-12">
                  <div>
                    <span className="text-primary font-black text-sm uppercase tracking-widest mb-4 block">• Escolha {view === 'live' ? 'um Canal' : view === 'movies' ? 'um Filme' : 'uma Série'}</span>
                    <h2 className="huge-text">
                      {view === 'live' ? 'Canais' : view === 'movies' ? 'Filmes' : 'Séries'}<br/>
                      {selectedCategory === 'Tudo' ? 'DISPONÍVEIS' : selectedCategory.toUpperCase()}
                    </h2>
                  </div>

                  <div className={cn(
                    "grid gap-6",
                    view === 'live' 
                      ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" 
                      : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
                  )}>
                    {filteredChannels.map((channel, i) => (
                      <motion.div
                        key={`${channel.url}-${i}`}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: Math.min(i * 0.05, 0.8) }}
                        onClick={() => setSelectedChannel(channel)}
                        className={cn(
                          "channel-card group p-6 flex flex-col justify-between relative",
                          view === 'live' ? "h-[200px]" : "aspect-[2/3]"
                        )}
                      >
                        <div className="flex justify-between items-start">
                          <div className={cn("overflow-hidden pr-2", view === 'live' ? "" : "w-full")}>
                            <span className="text-white/20 font-mono text-[10px] uppercase font-bold tracking-widest block mb-1">
                              {view === 'live' ? `CH ${String(i + 1).padStart(3, '0')}` : 'VOD CONTENT'}
                            </span>
                            <h3 className={cn(
                              "font-black uppercase tracking-tight leading-none group-hover:text-primary transition-colors truncate",
                              view === 'live' ? "text-2xl" : "text-lg mt-1"
                            )}>
                              {channel.name}
                            </h3>
                          </div>
                          {view === 'live' && (
                            <div className="w-10 h-10 shrink-0 bg-black border border-white/5 p-1 group-hover:border-primary/30 transition-all">
                              {channel.tvg.logo ? (
                                <img 
                                  src={channel.tvg.logo} 
                                  alt="" 
                                  className="w-full h-full object-contain grayscale group-hover:grayscale-0 transition-all"
                                  referrerPolicy="no-referrer"
                                  onError={(e) => (e.currentTarget.style.display = 'none')}
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-white/20 font-mono text-xs">{channel.name[0]}</div>
                              )}
                            </div>
                          )}
                        </div>
                        
                        {view !== 'live' && channel.tvg.logo && (
                          <div className="absolute inset-0 z-0 opacity-20 group-hover:opacity-40 transition-opacity">
                             <img 
                                src={channel.tvg.logo} 
                                alt="" 
                                className="w-full h-full object-cover"
                                referrerPolicy="no-referrer"
                              />
                          </div>
                        )}

                        <div className="flex items-end justify-between relative z-10">
                          <div className="overflow-hidden pr-4">
                            <span className="text-[10px] text-white/40 uppercase font-black tracking-widest block truncate">
                              {channel.group.title}
                            </span>
                          </div>
                          <div className="flex items-center gap-3">
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                setIsScheduling(channel);
                              }}
                              className="p-1 text-white/10 hover:text-primary transition-all opacity-0 group-hover:opacity-100"
                              title="Agendar Gravação"
                            >
                              <Disc size={14} />
                            </button>
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleFavorite(channel.url);
                              }}
                              className={cn(
                                "p-1 transition-all",
                                favorites.includes(channel.url) ? "text-primary" : "text-white/10 hover:text-white"
                              )}
                            >
                              <Heart size={14} fill={favorites.includes(channel.url) ? "currentColor" : "none"} />
                            </button>
                            <span className="text-[10px] font-black tracking-widest text-white/40 group-hover:text-primary transition-colors">LIVE</span>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  <div className="mt-20 flex items-center justify-between pt-12 border-t border-white/10">
                    <div className="flex items-center space-x-12 text-[10px] text-white/40 font-black uppercase tracking-[0.2em]">
                      <span>{currentPlaylist.channels.length} Canais Carregados</span>
                      <span>Lista: {currentPlaylist.name}</span>
                    </div>
                    <div className="flex space-x-2">
                      <div className="w-12 h-1 bg-primary"></div>
                      <div className="w-12 h-1 bg-white/10"></div>
                      <div className="w-12 h-1 bg-white/10"></div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </main>

      <AnimatePresence>
        {isScheduling && (
          <ScheduleModal
            channel={isScheduling}
            onSchedule={handleSchedule}
            onClose={() => setIsScheduling(null)}
          />
        )}
      </AnimatePresence>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #18181b;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #27272a;
        }
        
        input[type=\"date\"]::-webkit-calendar-picker-indicator,
        input[type=\"time\"]::-webkit-calendar-picker-indicator {
          filter: invert(1);
          cursor: pointer;
        }
      `}</style>
    </div>
  );
}
