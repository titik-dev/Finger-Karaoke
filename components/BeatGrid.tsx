import React, { useEffect, useRef, useMemo, useState } from 'react';
import { useAppStore } from '../store';
import { transposeChord } from '../utils/chord.utils';
import { useShallow } from 'zustand/react/shallow';
import { Skeleton } from './Skeleton';

interface BeatGridProps {
  isLoading?: boolean;
}

export const BeatGrid: React.FC<BeatGridProps> = ({ isLoading = false }) => {
  const currentSong = useAppStore(state => state.currentSong);
  const isPlaying = useAppStore(state => state.playback.isPlaying);
  const currentTime = useAppStore(state => state.playback.currentTime);
  const loopStart = useAppStore(state => state.playback.loopStart);
  const loopEnd = useAppStore(state => state.playback.loopEnd);
  const isLooping = useAppStore(state => state.playback.isLooping);
  
  const settings = useAppStore(useShallow(state => state.settings)); 
  const setCurrentTime = useAppStore(state => state.setCurrentTime);
  const setLoopRange = useAppStore(state => state.setLoopRange);
  const playerRef = useAppStore(state => state.playerRef);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const activeBeatRef = useRef<HTMLDivElement>(null);

  // Drag Selection State
  const [isDragging, setIsDragging] = useState(false);
  const [dragStartIndex, setDragStartIndex] = useState<number | null>(null);
  const [dragEndIndex, setDragEndIndex] = useState<number | null>(null);

  // Constants
  const BEAT_WIDTH = 56; // Matches w-[56px] in className

  const netSemitones = settings.transpose - settings.capo;

  const activeBeatIndex = useMemo(() => {
    if (!currentSong) return -1;
    let index = -1;
    for (let i = 0; i < currentSong.beats.length; i++) {
        if (currentSong.beats[i].timestamp <= currentTime) {
            index = i;
        } else {
            break;
        }
    }
    return index;
  }, [currentTime, currentSong]);

  // SKELETON RENDER
  if (isLoading || !currentSong) {
    return (
      <div className="w-full relative">
         <div className="flex overflow-hidden pb-12 pt-8 px-4 gap-0">
            {Array.from({ length: 20 }).map((_, i) => (
               <div key={i} className={`relative w-[56px] h-[72px] flex-shrink-0 border-r border-slate-800/30 ${i % 4 === 0 ? 'border-l-2 border-l-slate-800' : ''}`}>
                  <Skeleton className="absolute inset-2 opacity-10" />
               </div>
            ))}
         </div>
         <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-slate-950 to-transparent pointer-events-none" />
      </div>
    );
  }

  // Smart Auto Scroll (Only if not dragging and playing)
  useEffect(() => {
    if (activeBeatRef.current && scrollContainerRef.current && isPlaying && !isDragging) {
        const element = activeBeatRef.current;
        element.scrollIntoView({
            behavior: 'smooth',
            block: 'nearest',
            inline: 'center'
        });
    }
  }, [activeBeatIndex, isPlaying, isDragging]);

  // --- MOUSE HANDLERS FOR SELECTION ---

  const getBeatIndexFromEvent = (e: React.MouseEvent | React.TouchEvent) => {
      if (!scrollContainerRef.current) return -1;
      
      const containerRect = scrollContainerRef.current.getBoundingClientRect();
      const scrollLeft = scrollContainerRef.current.scrollLeft;
      
      let clientX;
      if ('touches' in e) {
          clientX = e.touches[0].clientX;
      } else {
          clientX = (e as React.MouseEvent).clientX;
      }

      // 50vw padding adjustment (karena container punya px-[50vw])
      const paddingOffset = window.innerWidth / 2;
      
      // Calculate relative X position inside the scroll content
      const relativeX = (clientX - containerRect.left) + scrollLeft - paddingOffset;
      
      const index = Math.floor(relativeX / BEAT_WIDTH);
      
      // Clamp index
      return Math.max(0, Math.min(index, currentSong.beats.length - 1));
  };

  const handleMouseDown = (e: React.MouseEvent) => {
      // Prevent drag text selection
      e.preventDefault(); 
      const index = getBeatIndexFromEvent(e);
      if (index >= 0) {
          setIsDragging(true);
          setDragStartIndex(index);
          setDragEndIndex(index);
      }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
      if (!isDragging) return;
      const index = getBeatIndexFromEvent(e);
      if (index >= 0) {
          setDragEndIndex(index);
      }
  };

  const handleMouseUp = () => {
      if (!isDragging) return;
      setIsDragging(false);

      if (dragStartIndex !== null && dragEndIndex !== null) {
          const start = Math.min(dragStartIndex, dragEndIndex);
          const end = Math.max(dragStartIndex, dragEndIndex);

          if (start === end) {
              // CLICK: Seek
              const timestamp = currentSong.beats[start].timestamp;
              setCurrentTime(timestamp);
              if (playerRef) playerRef.seekTo(timestamp, 'seconds');
              // Clear loop if simple click
              setLoopRange(null, null);
          } else {
              // DRAG: Loop Range
              const startTime = currentSong.beats[start].timestamp;
              // End time is the start of the beat AFTER the selection
              const endTime = (end + 1 < currentSong.beats.length) 
                   ? currentSong.beats[end + 1].timestamp 
                   : currentSong.beats[end].timestamp + 0.5; // fallback duration

              setLoopRange(startTime, endTime);
              if (playerRef) playerRef.seekTo(startTime, 'seconds');
          }
      }
      setDragStartIndex(null);
      setDragEndIndex(null);
  };

  // --- RENDER HELPERS ---

  // Determine if a beat is inside the current loop range OR drag selection
  const isBeatInLoop = (index: number) => {
      // Priority: Dragging
      if (isDragging && dragStartIndex !== null && dragEndIndex !== null) {
          const s = Math.min(dragStartIndex, dragEndIndex);
          const e = Math.max(dragStartIndex, dragEndIndex);
          return index >= s && index <= e;
      }
      // Loop State
      if (isLooping && loopStart !== null && loopEnd !== null) {
          const beatTime = currentSong.beats[index].timestamp;
          // Approximate check
          return beatTime >= loopStart - 0.1 && beatTime < loopEnd - 0.1;
      }
      return false;
  };

  return (
    <div className="w-full relative group select-none">
      {/* Playhead Marker */}
      <div className="absolute left-1/2 top-[-10px] bottom-[-10px] w-0.5 bg-indigo-500 z-30 shadow-[0_0_10px_rgba(99,102,241,0.8)] hidden md:block pointer-events-none" />

      {/* Helper Text */}
      <div className="absolute top-2 right-4 z-40 text-[10px] text-slate-500 bg-slate-900/80 px-2 py-1 rounded border border-slate-800 pointer-events-none">
         Drag to loop • Click to seek
      </div>

      <div 
        className="flex overflow-x-auto pb-12 pt-8 px-[50vw] custom-scrollbar snap-none cursor-crosshair" 
        ref={scrollContainerRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <div className="flex items-stretch">
          {currentSong.beats.map((beat, index) => {
            const isActive = index === activeBeatIndex;
            const isBarStart = beat.isDownbeat; 
            const inLoop = isBeatInLoop(index);
            
            const displayChord = beat.chord ? transposeChord(beat.chord, netSemitones) : undefined;
            
            return (
              <div key={index} className="flex flex-col relative group/beat">
                {/* Bar Number */}
                {isBarStart && (
                  <div className="absolute -top-6 left-0 text-[10px] text-slate-500 font-mono pl-1 border-l-2 border-slate-600 h-3">
                    {Math.floor(index / 4) + 1}
                  </div>
                )}

                {/* LOOP MARKERS (Start/End) */}
                {inLoop && !isBeatInLoop(index - 1) && (
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-indigo-500 z-20 rounded-l-md shadow-lg" />
                )}
                {inLoop && !isBeatInLoop(index + 1) && (
                    <div className="absolute right-0 top-0 bottom-0 w-1 bg-indigo-500 z-20 rounded-r-md shadow-lg" />
                )}

                <div
                  ref={isActive ? activeBeatRef : null}
                  className={`
                    relative w-[56px] h-[72px] flex-shrink-0 transition-colors duration-100 
                    flex flex-col items-center justify-center outline-none border-r border-slate-800/50
                    ${isBarStart ? 'border-l-2 border-l-slate-700' : 'border-l border-l-transparent'}
                    
                    /* Background Logic */
                    ${isActive ? 'bg-indigo-500/10' : ''}
                    ${inLoop && !isActive ? 'bg-indigo-500/20' : ''}
                    ${!isActive && !inLoop ? 'hover:bg-slate-800/50' : ''}
                  `}
                >
                  {/* Top Loop Border */}
                  {inLoop && <div className="absolute top-0 left-0 right-0 h-1 bg-indigo-500/50" />}
                  {/* Bottom Loop Border */}
                  {inLoop && <div className="absolute bottom-0 left-0 right-0 h-1 bg-indigo-500/50" />}

                  {/* Chord Label */}
                  <div className="flex flex-col items-center justify-center flex-1 z-10 pointer-events-none">
                    {displayChord ? (
                      <div className={`flex items-baseline gap-0.5 ${isActive ? 'scale-110 transition-transform' : ''}`}>
                        <span className={`text-lg font-bold tracking-tight ${isActive || inLoop ? 'text-white' : 'text-slate-200'}`}>
                          {displayChord.root}
                        </span>
                        <span className={`text-[10px] font-semibold ${isActive || inLoop ? 'text-indigo-200' : 'text-slate-400'}`}>
                          {displayChord.quality === 'min' ? 'm' : displayChord.quality}
                          {displayChord.extensions?.join('')}
                        </span>
                      </div>
                    ) : (
                       !beat.lyrics && <div className="w-1 h-1 rounded-full bg-slate-800" />
                    )}
                  </div>

                  {/* Lyrics Preview */}
                  {beat.lyrics && (
                    <div className={`absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-medium px-1.5 py-0.5 rounded-full ${isActive ? 'bg-indigo-600 text-white' : 'text-slate-500 bg-slate-900 border border-slate-800'}`}>
                      {beat.lyrics}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};