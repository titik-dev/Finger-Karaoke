
// Format: [E, A, D, G, B, e]
// -1 = Mute (x), 0 = Open, 1+ = Fret number

export const GUITAR_CHORDS: Record<string, number[]> = {
  'C': [-1, 3, 2, 0, 1, 0],
  'Cm': [-1, 3, 5, 5, 4, 3], // Barred at 3rd
  'C7': [-1, 3, 2, 3, 1, 0],
  
  'D': [-1, -1, 0, 2, 3, 2],
  'Dm': [-1, -1, 0, 2, 3, 1],
  'D7': [-1, -1, 0, 2, 1, 2],
  
  'E': [0, 2, 2, 1, 0, 0],
  'Em': [0, 2, 2, 0, 0, 0],
  'E7': [0, 2, 0, 1, 0, 0],
  
  'F': [1, 3, 3, 2, 1, 1], // Barred 1st
  'Fm': [1, 3, 3, 1, 1, 1],
  'F7': [1, 3, 1, 2, 1, 1],
  
  'G': [3, 2, 0, 0, 0, 3],
  'Gm': [3, 5, 5, 3, 3, 3], // Barred 3rd
  'G7': [3, 2, 0, 0, 0, 1],
  
  'A': [-1, 0, 2, 2, 2, 0],
  'Am': [-1, 0, 2, 2, 1, 0],
  'A7': [-1, 0, 2, 0, 2, 0],
  
  'B': [-1, 2, 4, 4, 4, 2], // Barred 2nd
  'Bm': [-1, 2, 4, 4, 3, 2],
  'B7': [-1, 2, 1, 2, 0, 2],
  
  // Sharps/Flats (Simplified for demo)
  'Bb': [-1, 1, 3, 3, 3, 1],
  'Eb': [-1, 6, 5, 3, 4, 3],
  'Ab': [4, 6, 6, 5, 4, 4],
};

export const getChordVoicing = (root: string, quality: string): number[] => {
  let suffix = '';
  if (quality === 'min') suffix = 'm';
  if (quality === 'dim') suffix = 'dim'; // Not implemented fully
  
  const key = `${root}${suffix}`;
  
  // Return exact match or fallback to generic open strings/muted
  return GUITAR_CHORDS[key] || [-1,-1,-1,-1,-1,-1];
};
