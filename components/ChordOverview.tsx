
import React, { useMemo, useRef } from 'react';
import { useAppStore } from '../store';
import { Skeleton } from './Skeleton';
import { formatChord, transposeChord } from '../utils/chord.utils';
import { useShallow } from 'zustand/react/shallow';

interface ChordEvent {
  chordLabel: string;
  startTime: number;
  endTime: number;
  sectionColor: string;
}

export const ChordOverview: React.FC = () => {
  const currentSong = useAppStore((state) => state.currentSong);
  const { currentTime, duration } = useAppStore(useShallow((state) => state.playback));
  const settings = useAppStore(useShallow((state) => state.settings));
  const setCurrentTime = useAppStore((state) => state.setCurrentTime);
  const playerRef = useAppStore((state) => state.playerRef);
  const status = useAppStore((state) => state.status);

  const isLoading = status === 'analyzing';
  const netSemitones = settings.transpose - settings.capo;

  const chordEvents = useMemo<ChordEvent[]>(() => {
    if (!currentSong || currentSong.beats.length === 0) return [];

    const events: ChordEvent[] = [];
    let lastChordStr: string | null = null;
    let currentEvent: Partial<ChordEvent> = {};
    const totalDuration = duration || currentSong.metadata.duration;

    currentSong.beats.forEach((beat, index) => {
      const currentChord = beat.chord ? formatChord(transposeChord(beat.chord, netSemitones)) : 'N.C.';
      
      if (currentChord !== lastChordStr) {
        // End the previous event
        if (currentEvent.startTime !== undefined) {
          currentEvent.endTime = beat.timestamp;
          if (currentEvent.endTime > currentEvent.startTime) {
             events.push(currentEvent as ChordEvent);
          }
        }
        
        // Start a new event
        const section = currentSong.sections.find(
          (s) => index >= s.startBeatIndex && index <= s.endBeatIndex
        );
        
        currentEvent = {
          chordLabel: currentChord,
          startTime: beat.timestamp,
          sectionColor: section ? section.color : '#334155', // slate-700 fallback
        };
        lastChordStr = currentChord;
      }
    });

    // Add the last event
    if (currentEvent.startTime !== undefined) {
      currentEvent.endTime = totalDuration;
       if (currentEvent.endTime > currentEvent.startTime) {
          events.push(currentEvent as ChordEvent);
       }
    }
    
    return events;
  }, [currentSong, netSemitones, duration]);
  
  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const totalDuration = duration || currentSong?.metadata.duration || 0;
    if (totalDuration === 0) return;
    
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const percentage = clickX / rect.width;
    const time = totalDuration * percentage;

    setCurrentTime(time);
    playerRef?.seekTo(time, 'seconds');
  };

  if (isLoading) {
    return (
      <div className="w-full h-full flex items-center p-2">
        <Skeleton className="w-full h-10 rounded-lg" />
      </div>
    );
  }
  
  if (!currentSong) return null;

  const totalDuration = duration || currentSong.metadata.duration;
  const playheadPosition = totalDuration > 0 ? (currentTime / totalDuration) * 100 : 0;

  return (
    <div className="h-full flex flex-col justify-center relative p-2">
      <div 
        className="w-full relative bg-slate-800/50 rounded-lg h-10 flex cursor-pointer border border-slate-700/50 overflow-hidden"
        onClick={handleSeek}
      >
        {chordEvents.map((event, index) => {
          const eventDuration = event.endTime - event.startTime;
          const width = totalDuration > 0 ? (eventDuration / totalDuration) * 100 : 0;
          const left = totalDuration > 0 ? (event.startTime / totalDuration) * 100 : 0;
          
          return (
            <div
              key={index}
              className="absolute h-full flex items-center justify-center text-xs font-bold text-white"
              style={{
                left: `${left}%`,
                width: `${width}%`,
                backgroundColor: event.sectionColor,
              }}
            >
              {width > 3 && <span className="truncate px-1">{event.chordLabel}</span>}
            </div>
          );
        })}
        
        {/* Playhead */}
        <div 
          className="absolute top-0 bottom-0 w-0.5 bg-white z-10 pointer-events-none"
          style={{ left: `${playheadPosition}%` }}
        >
          <div className="absolute -top-1 -left-1 w-2.5 h-2.5 bg-white rounded-full shadow-lg" />
        </div>
      </div>
    </div>
  );
};
