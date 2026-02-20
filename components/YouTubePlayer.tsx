
import React, { useEffect, useRef } from 'react';
import ReactPlayer from 'react-player/youtube';
import { useAppStore } from '../store';

interface YouTubePlayerProps {
  url: string;
}

export const YouTubePlayer: React.FC<YouTubePlayerProps> = ({ url }) => {
  const playerRef = useRef<ReactPlayer>(null);
  
  // PERFORMANCE: Atomic Selectors
  const isPlaying = useAppStore(state => state.playback.isPlaying);
  const playbackRate = useAppStore(state => state.playback.playbackRate);
  const volume = useAppStore(state => state.playback.volume);
  const isLooping = useAppStore(state => state.playback.isLooping);
  const loopStart = useAppStore(state => state.playback.loopStart);
  const loopEnd = useAppStore(state => state.playback.loopEnd);
  
  const setPlaying = useAppStore(state => state.setPlaying);
  const setCurrentTime = useAppStore(state => state.setCurrentTime);
  const setDuration = useAppStore(state => state.setDuration);
  const setPlayerRef = useAppStore(state => state.setPlayerRef);

  // Expose ref ke store global
  useEffect(() => {
    setPlayerRef(playerRef.current);
  }, [setPlayerRef]);

  // High-Frequency Polling Loop & Custom A-B Loop Logic
  useEffect(() => {
    let animationFrameId: number;

    const loop = () => {
      if (isPlaying && playerRef.current) {
        const time = playerRef.current.getCurrentTime();
        
        if (time !== null) {
          // A-B Loop Check
          if (isLooping && loopStart !== null && loopEnd !== null) {
             // Buffer zone 0.1s untuk mencegah stutter
             if (time >= loopEnd || time < loopStart - 0.5) {
                playerRef.current.seekTo(loopStart, 'seconds');
                setCurrentTime(loopStart); // Optimistic update
             } else {
                setCurrentTime(time);
             }
          } else {
             setCurrentTime(time);
          }
        }
        animationFrameId = requestAnimationFrame(loop);
      }
    };

    if (isPlaying) {
      loop();
    } else {
      cancelAnimationFrame(animationFrameId);
    }

    return () => cancelAnimationFrame(animationFrameId);
  }, [isPlaying, isLooping, loopStart, loopEnd, setCurrentTime]);

  // Force seek saat loopStart berubah ketika pause (agar UI responsif)
  useEffect(() => {
     if (!isPlaying && isLooping && loopStart !== null && playerRef.current) {
         playerRef.current.seekTo(loopStart, 'seconds');
         setCurrentTime(loopStart);
     }
  }, [loopStart]);

  return (
    <div className="w-full h-full bg-black rounded-lg overflow-hidden border border-slate-800 shadow-2xl">
      <ReactPlayer
        ref={playerRef}
        url={url}
        width="100%"
        height="100%"
        playing={isPlaying}
        playbackRate={playbackRate}
        volume={volume}
        // Matikan native loop jika kita pakai custom A-B loop
        loop={isLooping && loopStart === null} 
        controls={false}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onDuration={(d) => setDuration(d)}
        config={{
          youtube: {
            playerVars: { showinfo: 0, controls: 0, modestbranding: 1, rel: 0 }
          }
        }}
      />
    </div>
  );
};
