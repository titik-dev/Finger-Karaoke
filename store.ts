
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { Song, SongUserData } from './types';
import { MOCK_SONG } from './mockData';

interface PlaybackState {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  playbackRate: number;
  volume: number;      // 0.0 to 1.0
  isLooping: boolean;
  loopStart: number | null; // Timestamp start loop
  loopEnd: number | null;   // Timestamp end loop
}

interface SettingsState {
  transpose: number; // Dalam semitones (+/-)
  capo: number;      // Fret position (0-12)
}

interface UIState {
  isAutoScroll: boolean;
  activeTab: 'diagrams' | 'overview';
}

interface AppState {
  currentSong: Song | null;
  status: 'idle' | 'analyzing' | 'ready' | 'error';
  error: string | null;
  
  playback: PlaybackState;
  settings: SettingsState;
  ui: UIState;
  
  // User-specific data per song
  songUserData: Record<string, Partial<SongUserData>>;
  
  // Ref tidak boleh dipersist
  playerRef: any;

  // Actions
  analyzeSong: (url: string) => Promise<void>;
  reset: () => void;
  
  // Playback Actions
  setPlaying: (isPlaying: boolean) => void;
  setCurrentTime: (time: number) => void;
  setDuration: (duration: number) => void;
  setPlaybackRate: (rate: number) => void;
  setVolume: (volume: number) => void;
  toggleLoop: () => void;
  setLoopRange: (start: number | null, end: number | null) => void;
  setPlayerRef: (ref: any) => void;

  // Settings Actions
  setTranspose: (val: number) => void;
  setCapo: (val: number) => void;
  
  // UI Actions
  toggleAutoScroll: () => void;
  setActiveTab: (tab: 'diagrams' | 'overview') => void;

  // User Data Actions
  rateSong: (songId: string, rating: number) => void;
  incrementJamSession: (songId: string) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      currentSong: null,
      status: 'idle',
      error: null,
      songUserData: {},
      
      playback: {
        isPlaying: false,
        currentTime: 0,
        duration: 0,
        playbackRate: 1.0,
        volume: 0.8,
        isLooping: false,
        loopStart: null,
        loopEnd: null,
      },

      settings: {
        transpose: 0,
        capo: 0,
      },

      ui: {
        isAutoScroll: true,
        activeTab: 'diagrams',
      },
      
      playerRef: null,

      analyzeSong: async (url: string) => {
        set({ error: null });

        try {
           const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
           const match = url.match(regExp);

           if (!match || match[2].length !== 11) {
              throw new Error("URL YouTube tidak valid.");
           }
           
           const videoId = match[2];

           const partialSong: Song = {
               metadata: {
                   id: 'temp-id', // This should be unique, but for mock it's okay
                   title: 'Analyzing Song...',
                   artist: 'Please wait',
                   bpm: 0,
                   youtubeId: videoId,
                   key: '-',
                   duration: 0
               },
               beats: [],
               sections: []
           };

           set({ status: 'analyzing', currentSong: partialSong });

           await new Promise(resolve => setTimeout(resolve, 2500)); 

           const newSong: Song = {
              ...MOCK_SONG,
              metadata: {
                  ...MOCK_SONG.metadata,
                  youtubeId: videoId,
                  title: "Neon Nights (Analyzed)", 
                  artist: "Cyber Orchestra"
              }
           };

           set({ status: 'ready', currentSong: newSong, settings: { transpose: 0, capo: 0 } });

        } catch (e) {
           set({ status: 'error', error: (e as Error).message, currentSong: null });
        }
      },

      reset: () => set({ 
        currentSong: null, 
        status: 'idle', 
        error: null,
        playback: { 
            isPlaying: false, 
            currentTime: 0, 
            duration: 0, 
            playbackRate: 1.0, 
            volume: 0.8, 
            isLooping: false,
            loopStart: null,
            loopEnd: null
        },
        settings: { transpose: 0, capo: 0 },
        playerRef: null
      }),

      setPlaying: (isPlaying) => set((state) => ({ 
        playback: { ...state.playback, isPlaying } 
      })),

      setCurrentTime: (time) => set((state) => ({ 
        playback: { ...state.playback, currentTime: time } 
      })),

      setDuration: (duration) => set((state) => ({ 
        playback: { ...state.playback, duration } 
      })),

      setPlaybackRate: (rate) => set((state) => ({ 
        playback: { ...state.playback, playbackRate: rate } 
      })),

      setVolume: (volume) => set((state) => ({ 
        playback: { ...state.playback, volume } 
      })),

      toggleLoop: () => set((state) => ({ 
        playback: { ...state.playback, isLooping: !state.playback.isLooping } 
      })),

      setLoopRange: (start, end) => set((state) => ({
        playback: { 
            ...state.playback, 
            loopStart: start, 
            loopEnd: end,
            isLooping: (start !== null && end !== null) ? true : state.playback.isLooping 
        }
      })),

      setPlayerRef: (ref) => set({ playerRef: ref }),

      setTranspose: (val) => set((state) => ({
        settings: { ...state.settings, transpose: val }
      })),

      setCapo: (val) => set((state) => ({
        settings: { ...state.settings, capo: Math.max(0, val) } 
      })),

      toggleAutoScroll: () => set((state) => ({
        ui: { ...state.ui, isAutoScroll: !state.ui.isAutoScroll }
      })),

      setActiveTab: (tab) => set((state) => ({
        ui: { ...state.ui, activeTab: tab }
      })),
      
      rateSong: (songId, rating) => set((state) => ({
          songUserData: {
              ...state.songUserData,
              [songId]: {
                  ...state.songUserData[songId],
                  rating: rating
              }
          }
      })),

      incrementJamSession: (songId) => set((state) => {
          const existingData = state.songUserData[songId] || { rating: 0, jamSessions: 0 };
          return {
              songUserData: {
                  ...state.songUserData,
                  [songId]: {
                      ...existingData,
                      jamSessions: (existingData.jamSessions || 0) + 1,
                      lastPlayed: new Date().toISOString(),
                  }
              }
          };
      }),
    }),
    {
      name: 'chord-player-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        currentSong: state.currentSong,
        status: state.status,
        settings: state.settings,
        ui: state.ui,
        songUserData: state.songUserData,
        playback: { ...state.playback, isPlaying: false }
      }),
    }
  )
);
