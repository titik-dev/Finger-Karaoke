
import { Chord } from '../types';

// Array notasi musik (Chromatic Scale)
const NOTES_FLAT =  ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
const NOTES_SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

/**
 * Mengubah nada (root) naik/turun sejumlah semitone.
 */
export const transposeNote = (note: string, semitones: number): string => {
  if (semitones === 0) return note;

  // Normalisasi input ke format yang kita kenal
  let index = NOTES_FLAT.indexOf(note);
  if (index === -1) index = NOTES_SHARP.indexOf(note);
  
  // Jika note tidak dikenali (misal N.C.), kembalikan aslinya
  if (index === -1) return note;

  // Hitung index baru dengan wrapping (modulo 12)
  // Menambahkan 1200 sebelum modulo untuk menangani angka negatif dengan aman
  let newIndex = (index + semitones + 1200) % 12;

  // Sederhanakan output ke Flat untuk konsistensi UI web (bisa dikembangkan lebih lanjut nanti)
  return NOTES_FLAT[newIndex];
};

/**
 * Mengubah objek Chord utuh.
 */
export const transposeChord = (chord: Chord, semitones: number): Chord => {
  if (semitones === 0) return chord;
  return {
    ...chord,
    root: transposeNote(chord.root, semitones),
    bass: chord.bass ? transposeNote(chord.bass, semitones) : undefined
  };
};

/**
 * Menghitung representasi string dari chord untuk display
 */
export const formatChord = (chord: Chord): string => {
  const quality = chord.quality === 'min' ? 'm' : chord.quality === 'maj' ? '' : chord.quality;
  const ext = chord.extensions?.join('') || '';
  const bass = chord.bass ? `/${chord.bass}` : '';
  return `${chord.root}${quality}${ext}${bass}`;
};
