
import React, { useCallback, useEffect } from 'react';
import { useAppStore } from '../store';
import { useShallow } from 'zustand/react/shallow';
import { Play, Pause, Volume2, Repeat, ChevronDown, ChevronUp } from 'lucide-react';

interface TopToolbarProps {
    isLoading: boolean;
}

const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
};

export const TopToolbar: React.FC<TopToolbarProps> = ({ isLoading }) => {
    const { currentSong, playback, settings, setPlaying, setCurrentTime, setTranspose, setCapo, setPlaybackRate, setVolume, toggleLoop, playerRef } = useAppStore(
        useShallow((state) => ({
            currentSong: state.currentSong,
            playback: state.playback,
            settings: state.settings,
            setPlaying: state.setPlaying,
            setCurrentTime: state.setCurrentTime,
            setTranspose: state.setTranspose,
            setCapo: state.setCapo,
            setPlaybackRate: state.setPlaybackRate,
            setVolume: state.setVolume,
            toggleLoop: state.toggleLoop,
            playerRef: state.playerRef,
        }))
    );

    const togglePlay = useCallback(() => {
        setPlaying(!playback.isPlaying);
    }, [playback.isPlaying, setPlaying]);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (isLoading) return;
            if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
            switch (e.code) {
                case 'Space': e.preventDefault(); togglePlay(); break;
                case 'ArrowLeft': 
                    e.preventDefault(); 
                    const rw = Math.max(0, playback.currentTime - 5);
                    setCurrentTime(rw); playerRef?.seekTo(rw, 'seconds'); break;
                case 'ArrowRight': 
                    e.preventDefault(); 
                    const ff = Math.min(playback.duration || Infinity, playback.currentTime + 5);
                    setCurrentTime(ff); playerRef?.seekTo(ff, 'seconds'); break;
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [togglePlay, playback.currentTime, playback.duration, playerRef, setCurrentTime, isLoading]);
    
    if (!currentSong) return null;

    return (
        <div className="p-4 border-b border-slate-800 bg-slate-900/50 flex flex-col gap-4 pointer-events-auto relative">
            {isLoading && <div className="absolute inset-0 bg-slate-950/50 z-50 cursor-wait" />}
            
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <button onClick={togglePlay} className="w-12 h-12 flex items-center justify-center bg-indigo-600 hover:bg-indigo-500 text-white rounded-full shadow-lg shadow-indigo-900/30 transition-all active:scale-95">
                        {playback.isPlaying ? <Pause className="fill-current w-5 h-5" /> : <Play className="fill-current w-5 h-5 translate-x-0.5" />}
                    </button>
                    <div className="flex flex-col">
                        <span className="text-2xl font-mono font-bold text-slate-200">{formatTime(playback.currentTime)}</span>
                        <span className="text-xs text-slate-500 font-mono">/ {formatTime(playback.duration || currentSong.metadata.duration)}</span>
                    </div>
                </div>

                <div className="flex items-center gap-3 md:gap-6 overflow-x-auto pb-1 md:pb-0 hide-scrollbar">
                    <div className="flex flex-col items-center group">
                        <span className="text-[9px] uppercase font-bold text-slate-500 mb-1">Vol</span>
                        <div className="flex items-center bg-slate-800 rounded-lg p-1.5 h-8">
                            <Volume2 className="w-4 h-4 text-slate-400 mr-2" />
                            <input type="range" min={0} max={1} step={0.05} value={playback.volume} onChange={(e) => setVolume(parseFloat(e.target.value))} className="w-16 accent-indigo-500 h-1.5 rounded-full" />
                        </div>
                    </div>
                    <div className="flex flex-col items-center">
                        <span className="text-[9px] uppercase font-bold text-slate-500 mb-1">Tempo</span>
                        <select value={playback.playbackRate} onChange={(e) => setPlaybackRate(parseFloat(e.target.value))} className="bg-slate-800 text-slate-300 text-xs font-bold rounded-lg p-1.5 h-8 border-none focus:ring-1 focus:ring-indigo-500 cursor-pointer">
                            <option value="0.5">50%</option>
                            <option value="0.75">75%</option>
                            <option value="1.0">100%</option>
                            <option value="1.25">125%</option>
                            <option value="1.5">150%</option>
                        </select>
                    </div>
                    <div className="flex flex-col items-center">
                        <span className="text-[9px] uppercase font-bold text-slate-500 mb-1">Loop</span>
                        <button onClick={toggleLoop} className={`h-8 px-3 rounded-lg flex items-center justify-center transition-all active:scale-95 ${playback.isLooping ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'}`}>
                            <Repeat className="w-4 h-4" />
                        </button>
                    </div>
                    <div className="w-px h-8 bg-slate-800" />
                    <div className="flex flex-col items-center">
                        <span className="text-[9px] uppercase font-bold text-slate-500 mb-1">Transpose</span>
                        <div className="flex items-center bg-slate-800 rounded-lg p-1 h-8">
                            <button onClick={() => setTranspose(settings.transpose - 1)} className="w-6 flex justify-center hover:text-white text-slate-400 transition-colors active:scale-90"><ChevronDown className="w-4 h-4" /></button>
                            <span className={`w-6 text-center font-bold text-sm ${settings.transpose !== 0 ? 'text-indigo-400' : 'text-slate-300'}`}>{settings.transpose}</span>
                            <button onClick={() => setTranspose(settings.transpose + 1)} className="w-6 flex justify-center hover:text-white text-slate-400 transition-colors active:scale-90"><ChevronUp className="w-4 h-4" /></button>
                        </div>
                    </div>
                    <div className="flex flex-col items-center">
                        <span className="text-[9px] uppercase font-bold text-slate-500 mb-1">Capo</span>
                        <div className="flex items-center bg-slate-800 rounded-lg p-1 h-8">
                            <button onClick={() => setCapo(settings.capo - 1)} disabled={settings.capo <= 0} className="w-6 flex justify-center hover:text-white text-slate-400 disabled:opacity-30 transition-colors active:scale-90"><ChevronDown className="w-4 h-4" /></button>
                            <span className={`w-6 text-center font-bold text-sm ${settings.capo > 0 ? 'text-emerald-400' : 'text-slate-300'}`}>{settings.capo}</span>
                            <button onClick={() => setCapo(settings.capo + 1)} className="w-6 flex justify-center hover:text-white text-slate-400 transition-colors active:scale-90"><ChevronUp className="w-4 h-4" /></button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="relative group pt-2">
                <input
                    type="range" min={0} max={playback.duration || currentSong.metadata.duration} step={0.1}
                    value={playback.currentTime}
                    onChange={(e) => {
                        const t = parseFloat(e.target.value);
                        setCurrentTime(t);
                        playerRef?.seekTo(t, 'seconds');
                    }}
                    className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500 hover:accent-indigo-400 transition-all"
                />
            </div>
        </div>
    );
};
