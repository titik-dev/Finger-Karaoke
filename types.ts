
export interface Chord {
  root: string;
  quality: string; // "min", "maj", "dim", etc.
  bass?: string;
  extensions?: string[]; // "7", "9", etc.
}

export interface Beat {
  timestamp: number; // in seconds
  isDownbeat: boolean;
  chord?: Chord; // null if N.C.
  lyrics?: string; // Optional for karaoke style
}

export interface Section {
  label: string; // "Intro", "Verse", "Chorus"
  startBeatIndex: number;
  endBeatIndex: number;
  color: string; // Hex color for UI
}

export interface SongMetadata {
  id: string;
  title: string;
  artist: string;
  bpm: number;
  youtubeId: string;
  key: string;
  duration: number;
}

export interface Song {
  metadata: SongMetadata;
  beats: Beat[];
  sections: Section[];
}

export interface SongUserData {
  rating: number; // 0-5
  jamSessions: number;
  lastPlayed: string; // ISO String for timestamp
}
