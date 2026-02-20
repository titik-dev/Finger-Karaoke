
import React from 'react';
import { getChordVoicing } from '../utils/guitarChords';

interface ChordDiagramProps {
  root: string;
  quality: string;
  className?: string;
}

export const ChordDiagram: React.FC<ChordDiagramProps> = ({ root, quality, className = "" }) => {
  const voicing = getChordVoicing(root, quality);
  
  // Config dimensions
  const width = 80;
  const height = 90;
  const numStrings = 6;
  const numFrets = 5;
  
  const xStart = 15;
  const xEnd = width - 15;
  const stringSpacing = (xEnd - xStart) / (numStrings - 1);
  
  const yStart = 20;
  const yEnd = height - 10;
  const fretSpacing = (yEnd - yStart) / numFrets;

  // Calculate base fret (if chord starts high up neck)
  const minFret = Math.min(...voicing.filter(f => f > 0));
  const maxFret = Math.max(...voicing.filter(f => f > 0));
  const baseFret = maxFret > 5 ? minFret : 1;

  return (
    <div className={`relative flex flex-col items-center select-none ${className}`}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        {/* Nut (only if baseFret is 1) */}
        {baseFret === 1 && (
          <line x1={xStart} y1={yStart} x2={xEnd} y2={yStart} stroke="currentColor" strokeWidth="4" />
        )}
        
        {/* Frets */}
        {Array.from({ length: numFrets + 1 }).map((_, i) => (
           <line 
             key={`fret-${i}`}
             x1={xStart} 
             y1={yStart + i * fretSpacing} 
             x2={xEnd} 
             y2={yStart + i * fretSpacing} 
             stroke="currentColor" 
             strokeWidth="1" 
             className="text-slate-500"
           />
        ))}

        {/* Strings */}
        {Array.from({ length: numStrings }).map((_, i) => (
           <line 
             key={`string-${i}`}
             x1={xStart + i * stringSpacing} 
             y1={yStart} 
             x2={xStart + i * stringSpacing} 
             y2={yEnd} 
             stroke="currentColor" 
             strokeWidth={i > 2 ? 1.5 : 1} // Thicker low strings
             className="text-slate-400"
           />
        ))}

        {/* Dots & Markers */}
        {voicing.map((fret, stringIndex) => {
          if (fret === -1) {
            // Mute (X)
            return (
              <text 
                key={`mute-${stringIndex}`}
                x={xStart + stringIndex * stringSpacing} 
                y={yStart - 5} 
                textAnchor="middle" 
                className="text-[10px] fill-slate-500 font-sans"
              >x</text>
            );
          }
          if (fret === 0) {
             // Open (O)
             return (
               <circle 
                 key={`open-${stringIndex}`}
                 cx={xStart + stringIndex * stringSpacing} 
                 cy={yStart - 8} 
                 r="3" 
                 stroke="currentColor" 
                 fill="transparent" 
                 strokeWidth="1.5"
                 className="text-slate-400"
               />
             );
          }
          
          // Fret position (adjusted for baseFret)
          const relativeFret = fret - baseFret + 1;
          if (relativeFret >= 1 && relativeFret <= numFrets) {
            return (
              <circle 
                key={`dot-${stringIndex}`}
                cx={xStart + stringIndex * stringSpacing} 
                cy={yStart + (relativeFret - 0.5) * fretSpacing} 
                r="5" 
                fill="currentColor" 
                className="text-indigo-500"
              />
            );
          }
          return null;
        })}
      </svg>
      
      {/* Base Fret Indicator */}
      {baseFret > 1 && (
        <span className="absolute top-[22px] left-0 text-[10px] font-bold text-slate-400">
          {baseFret}fr
        </span>
      )}
    </div>
  );
};
