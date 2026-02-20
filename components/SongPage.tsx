
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../store';
import { ArrowLeft, HelpCircle, X, Keyboard, Sliders, Loader2 } from 'lucide-react';
import { YouTubePlayer } from './YouTubePlayer';
import { BeatGrid } from './BeatGrid';
import { ChordPanel } from './ChordPanel';
import { Skeleton } from './Skeleton';
import { useShallow } from 'zustand/react/shallow';
import { Rating } from './Rating';
import { TopToolbar } from './TopToolbar';

export const SongPage: React.FC = () => {
  const navigate = useNavigate();
  
  const { currentSong, status, songUserData, playback, setPlaying, incrementJamSession, rateSong } = useAppStore(
    useShallow((state) => ({
      currentSong: state.currentSong,
      status: state.status,
      songUserData: state.songUserData,
      playback: state.playback,
      setPlaying: state.setPlaying,
      incrementJamSession: state.incrementJamSession,
      rateSong: state.rateSong,
    }))
  );
  
  const [showHelp, setShowHelp] = useState(false);
  const [hasJammed, setHasJammed] = useState(false);

  useEffect(() => {
    if (status === 'idle' || status === 'error') {
      navigate('/');
    }
  }, [status, navigate]);
  
  useEffect(() => {
    if (playback.isPlaying && !hasJammed && currentSong?.metadata.id) {
        incrementJamSession(currentSong.metadata.id);
        setHasJammed(true);
    }
  }, [playback.isPlaying, hasJammed, incrementJamSession, currentSong?.metadata.id]);

  const isLoading = status === 'analyzing';

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
        if (e.code === 'Escape' && showHelp) {
            e.preventDefault();
            setShowHelp(false);
        }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showHelp]);
  
  const formatLastPlayed = (isoString?: string) => {
    if (!isoString) return 'Never';
    const date = new Date(isoString);
    const now = new Date();
    const diffSeconds = (now.getTime() - date.getTime()) / 1000;

    if (diffSeconds < 60) return 'Just now';
    if (diffSeconds < 3600) return `${Math.floor(diffSeconds / 60)}m ago`;
    if (diffSeconds < 86400) return `${Math.floor(diffSeconds / 3600)}h ago`;
    
    return date.toLocaleDateString();
  };

  if (!currentSong) return null;
  
  const currentUserData = songUserData[currentSong.metadata.id] || { rating: 0, jamSessions: 0 };

  return (
    <div className="h-screen bg-slate-950 text-slate-100 flex flex-col font-sans overflow-hidden">
      
      {/* HEADER */}
      <header className="h-14 border-b border-slate-800 bg-slate-900 flex items-center justify-between px-4 shrink-0 z-50">
        <div className="flex items-center gap-4">
          <button onClick={() => { setPlaying(false); navigate('/'); }} className="p-2 hover:bg-slate-800 rounded-full text-slate-400 hover:text-white transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex flex-col">
            {isLoading ? (
               <Skeleton className="w-32 h-4 mb-1" />
            ) : (
               <h1 className="font-bold text-sm md:text-base leading-none text-slate-100">{currentSong.metadata.title}</h1>
            )}
            {isLoading ? (
               <Skeleton className="w-20 h-3" />
            ) : (
               <span className="text-xs text-slate-500">{currentSong.metadata.artist}</span>
            )}
          </div>
        </div>
        
        {isLoading && (
            <div className="flex items-center gap-2 px-3 py-1 bg-indigo-900/30 border border-indigo-500/30 rounded-full text-xs text-indigo-300 animate-pulse">
                <Loader2 className="w-3 h-3 animate-spin" />
                <span>Analyzing Audio...</span>
            </div>
        )}

        <div className="flex items-center gap-2">
           <button onClick={() => setShowHelp(!showHelp)} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg">
             <HelpCircle className="w-5 h-5" />
           </button>
        </div>
      </header>

      {/* HELP MODAL */}
      {showHelp && (
        <div className="absolute top-16 right-4 w-72 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-[60] p-4 animate-in fade-in slide-in-from-top-2">
           <div className="flex items-center justify-between mb-3 pb-3 border-b border-slate-800">
             <h3 className="font-bold text-white flex items-center gap-2"><Keyboard className="w-4 h-4 text-indigo-400" /> Shortcuts</h3>
             <button onClick={() => setShowHelp(false)} className="text-slate-500 hover:text-white"><X className="w-4 h-4" /></button>
           </div>
           <div className="space-y-2 text-sm text-slate-400">
             <div className="flex justify-between"><span>Play/Pause</span><kbd className="bg-slate-800 px-1 rounded">Space</kbd></div>
             <div className="flex justify-between"><span>Seek -5s</span><kbd className="bg-slate-800 px-1 rounded">←</kbd></div>
             <div className="flex justify-between"><span>Seek +5s</span><kbd className="bg-slate-800 px-1 rounded">→</kbd></div>
           </div>
        </div>
      )}

      {/* MAIN WORKSPACE (Split Layout) */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        
        {/* LEFT AREA: Workstation */}
        <div className="flex-1 flex flex-col min-w-0 bg-slate-950 relative order-2 md:order-1">
          <TopToolbar isLoading={isLoading} />
          
          <div className={`flex-1 flex flex-col transition-opacity duration-500 ${isLoading ? 'opacity-0' : 'opacity-100'}`}>
            <div className="flex-1 bg-slate-950 flex flex-col justify-center relative border-b border-slate-800">
              <div className="absolute top-2 left-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest pointer-events-none flex items-center gap-2">
                  <Sliders className="w-3 h-3" /> Timeline
              </div>
              <BeatGrid isLoading={isLoading} />
            </div>
            <ChordPanel />
          </div>
        </div>

        {/* RIGHT AREA: Video & Details */}
        <div className="w-full md:w-[350px] lg:w-[380px] bg-black flex flex-col border-l border-slate-800 shrink-0 order-1 md:order-2">
           <div className="aspect-video w-full bg-black border-b border-slate-800 shadow-2xl relative z-20">
              <YouTubePlayer url={`https://www.youtube.com/watch?v=${currentSong.metadata.youtubeId}`} />
           </div>
           
           <div className={`flex-1 p-5 bg-slate-900/50 space-y-6 overflow-y-auto hidden md:block transition-opacity duration-500 ${isLoading ? 'opacity-0' : 'opacity-100'}`}>
              {isLoading ? (
                 <div className="space-y-4">
                    <Skeleton className="w-3/4 h-8" />
                    <Skeleton className="w-1/2 h-4" />
                    <div className="grid grid-cols-2 gap-3 pt-2">
                       <Skeleton className="h-16 rounded-lg" />
                       <Skeleton className="h-16 rounded-lg" />
                    </div>
                    <Skeleton className="h-10 rounded-lg" />
                    <Skeleton className="h-12 rounded-lg" />
                 </div>
              ) : (
                <>
                  <div>
                     <h2 className="text-lg font-bold text-white mb-1 leading-snug">{currentSong.metadata.title}</h2>
                     <p className="text-sm text-slate-400">{currentSong.metadata.artist}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                     <div className="p-3 bg-slate-800/40 rounded-lg border border-slate-800 flex flex-col items-center justify-center">
                        <div className="text-[10px] text-slate-500 uppercase font-bold mb-1">Key</div>
                        <div className="text-lg font-mono font-bold text-indigo-400">{currentSong.metadata.key}</div>
                     </div>
                     <div className="p-3 bg-slate-800/40 rounded-lg border border-slate-800 flex flex-col items-center justify-center">
                        <div className="text-[10px] text-slate-500 uppercase font-bold mb-1">BPM</div>
                        <div className="text-lg font-mono font-bold text-emerald-400">{currentSong.metadata.bpm}</div>
                     </div>
                  </div>

                  <div className="space-y-3 pt-2 border-t border-slate-800/50">
                    <div className="flex justify-between text-xs">
                        <span className="text-slate-500">Jam Sessions</span>
                        <span className="text-slate-300 font-mono">{currentUserData.jamSessions || 0}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                        <span className="text-slate-500">Last Played</span>
                        <span className="text-slate-300">{formatLastPlayed(currentUserData.lastPlayed)}</span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-800/50">
                    <p className="text-xs text-slate-500 uppercase font-bold text-center mb-2">Rate this analysis</p>
                    <Rating
                        rating={currentUserData.rating || 0}
                        onRate={(newRating) => rateSong(currentSong.metadata.id, newRating)}
                        className="justify-center"
                    />
                  </div>
                </>
              )}
           </div>
        </div>

      </div>
    </div>
  );
};
