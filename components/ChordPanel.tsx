
import React, { useEffect, useMemo, useRef } from 'react';
import { useAppStore } from '../store';
import { ChordDiagram } from './ChordDiagram';
import { transposeChord, formatChord } from '../utils/chord.utils';
import { Skeleton } from './Skeleton';
import { useShallow } from 'zustand/react/shallow';
import { ToggleLeft, ToggleRight, LayoutGrid, ListMusic, GitCommitHorizontal } from 'lucide-react';
import { ChordOverview } from './ChordOverview'; // Import new component

const TabButton = ({ isActive, onClick, children }: { isActive: boolean, onClick: () => void, children: React.ReactNode }) => (
    <button
        onClick={onClick}
        className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors flex items-center gap-2 ${
            isActive ? 'bg-slate-700 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
        }`}
    >
        {children}
    </button>
);


export const ChordPanel: React.FC = () => {
  const currentSong = useAppStore(state => state.currentSong);
  const status = useAppStore(state => state.status);
  const playback = useAppStore(useShallow(state => state.playback));
  const settings = useAppStore(useShallow(state => state.settings));
  const ui = useAppStore(useShallow(state => state.ui));
  const toggleAutoScroll = useAppStore(state => state.toggleAutoScroll);
  const setActiveTab = useAppStore(state => state.setActiveTab);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const activeCardRef = useRef<HTMLDivElement>(null);

  const isLoading = status === 'analyzing';
  const netSemitones = settings.transpose - settings.capo;

  // Derived State: Current Chord (for diagrams view)
  const currentChordData = useMemo(() => {
    if (isLoading || !currentSong) return null;
    const activeBeat = currentSong.beats.slice().reverse().find(b => b.timestamp <= playback.currentTime);
    if (!activeBeat?.chord) return null;
    return transposeChord(activeBeat.chord, netSemitones);
  }, [playback.currentTime, currentSong, netSemitones, isLoading]);

  // Derived State: Unique Chords List (for diagrams view)
  const uniqueChords = useMemo(() => {
    if (isLoading || !currentSong) return [];
    const chordsMap = new Set<string>();
    const result = [];
    for (const beat of currentSong.beats) {
      if (beat.chord) {
        const tChord = transposeChord(beat.chord, netSemitones);
        const label = formatChord(tChord);
        if (!chordsMap.has(label)) {
          chordsMap.add(label);
          result.push(tChord);
        }
      }
    }
    return result;
  }, [currentSong, netSemitones, isLoading]);

  // Logic: Auto-Scroll to Active Chord (for diagrams view)
  useEffect(() => {
    if (ui.activeTab === 'diagrams' && ui.isAutoScroll && activeCardRef.current && scrollContainerRef.current) {
        const container = scrollContainerRef.current;
        const element = activeCardRef.current;
        
        const containerLeft = container.scrollLeft;
        const containerRight = containerLeft + container.clientWidth;
        const elemLeft = element.offsetLeft;
        const elemRight = elemLeft + element.clientWidth;

        if (elemLeft < containerLeft || elemRight > containerRight) {
             element.scrollIntoView({
                behavior: 'smooth',
                block: 'nearest',
                inline: 'center'
            });
        }
    }
  }, [currentChordData, ui.isAutoScroll, ui.activeTab]);

  return (
    <div className="h-56 bg-slate-900 border-t border-slate-800 p-4 flex flex-col relative group/panel">
      {/* Header / Controls */}
      <div className="flex items-center justify-between mb-3 shrink-0">
         {/* Tabs */}
         <div className="flex items-center gap-2 bg-slate-800/70 p-1 rounded-xl">
             <TabButton isActive={ui.activeTab === 'diagrams'} onClick={() => setActiveTab('diagrams')}>
                 <LayoutGrid className="w-3.5 h-3.5" /> Diagrams
             </TabButton>
             <TabButton isActive={ui.activeTab === 'overview'} onClick={() => setActiveTab('overview')}>
                 <GitCommitHorizontal className="w-3.5 h-3.5" /> Overview
             </TabButton>
         </div>

         {/* Right Controls */}
         <div className="flex items-center gap-4">
             {/* Auto-Scroll Toggle (Only for Diagrams) */}
             {ui.activeTab === 'diagrams' && (
                <button 
                    onClick={toggleAutoScroll}
                    className="flex items-center gap-2 text-[10px] uppercase font-bold text-slate-500 hover:text-indigo-400 transition-colors animate-in fade-in"
                    title="Toggle Auto-Scroll"
                >
                    <span>Animated</span>
                    {ui.isAutoScroll ? (
                        <ToggleRight className="w-5 h-5 text-indigo-500" />
                    ) : (
                        <ToggleLeft className="w-5 h-5 text-slate-600" />
                    )}
                </button>
             )}
             
             {/* Summary / List (Placeholder for now) */}
             <button disabled className="text-slate-600 hover:text-slate-400 disabled:opacity-50 disabled:cursor-not-allowed">
                 <ListMusic className="w-4 h-4" />
             </button>
         </div>
      </div>
      
      {/* Conditional Content */}
      <div className="flex-1 overflow-hidden">
        {ui.activeTab === 'diagrams' ? (
          <div 
            ref={scrollContainerRef}
            className="flex items-center gap-4 pb-2 h-full overflow-x-auto custom-scrollbar"
          >
            {isLoading 
              ? Array.from({length: 6}).map((_, i) => (
                  <div key={i} className="flex flex-col items-center p-2 rounded-xl border border-slate-800 bg-slate-800/20 shrink-0">
                      <Skeleton className="w-8 h-4 mb-2" />
                      <Skeleton className="w-20 h-24" />
                  </div>
                ))
              : uniqueChords.map((chord, i) => {
                const isCurrent = currentChordData && formatChord(currentChordData) === formatChord(chord);
                return (
                  <div 
                    key={i} 
                    ref={isCurrent ? activeCardRef : null}
                    className={`
                      relative flex flex-col items-center p-2 rounded-xl border transition-all duration-300 shrink-0 cursor-pointer
                      ${isCurrent 
                          ? 'bg-indigo-900/30 border-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.3)] scale-105 z-10' 
                          : 'bg-slate-800/30 border-slate-800 hover:bg-slate-800 hover:border-slate-700 opacity-70 hover:opacity-100'
                      }
                    `}
                  >
                      <div className={`font-bold text-sm mb-1 ${isCurrent ? 'text-white' : 'text-slate-400'}`}>
                          {formatChord(chord)}
                      </div>
                      <ChordDiagram 
                        root={chord.root} 
                        quality={chord.quality} 
                        className={isCurrent ? 'text-indigo-400' : 'text-slate-500'} 
                      />
                      {isCurrent && (
                          <div className="absolute -bottom-1 w-1 h-1 bg-indigo-500 rounded-full shadow-[0_0_5px_rgba(99,102,241,1)]" />
                      )}
                  </div>
                )
              })}
            <div className="w-8 shrink-0" />
          </div>
        ) : (
          <ChordOverview />
        )}
      </div>
    </div>
  );
};
