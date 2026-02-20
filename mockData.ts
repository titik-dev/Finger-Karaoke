
import { Song } from './types';

export const MOCK_SONG: Song = {
  metadata: {
    id: "song-123",
    title: "Neon Nights",
    artist: "Cyber Orchestra",
    bpm: 120,
    youtubeId: "jfKfPfyJRdk", // Lofi hip hop radio
    key: "Cm",
    duration: 185
  },
  sections: [
    { label: "Intro", startBeatIndex: 0, endBeatIndex: 15, color: "#94a3b8" }, // Slate 400
    { label: "Verse 1", startBeatIndex: 16, endBeatIndex: 47, color: "#60a5fa" }, // Blue 400
    { label: "Chorus", startBeatIndex: 48, endBeatIndex: 79, color: "#f472b6" }, // Pink 400
  ],
  beats: Array.from({ length: 100 }, (_, i) => {
    // Generate Chords Pattern
    let chord = undefined;
    if (i % 8 === 0) chord = { root: "C", quality: "min", extensions: ["7"] };
    else if (i % 8 === 4) chord = { root: "F", quality: "min" };

    // Generate Lyrics for Verse 1 (starts at beat 16)
    let lyric = undefined;
    if (i >= 16 && i <= 47) {
       const lyricsMap: {[key: number]: string} = {
         16: "Walking", 17: "down", 18: "the", 19: "street",
         24: "Lights", 25: "are", 26: "flashing",
         32: "Shadows", 33: "at", 34: "my", 35: "feet",
         40: "Can't", 41: "stop", 42: "dashing"
       };
       lyric = lyricsMap[i];
    }

    return {
      timestamp: i * 0.5, // 120 BPM = 0.5s per beat
      isDownbeat: i % 4 === 0,
      chord,
      lyrics: lyric
    };
  })
};
