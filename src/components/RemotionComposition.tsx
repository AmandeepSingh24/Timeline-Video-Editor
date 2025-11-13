'use client';

import { AbsoluteFill, OffthreadVideo, useCurrentFrame, useVideoConfig } from 'remotion';
import { Clip } from '@/types/timeline';

interface RemotionCompositionProps {
  videoClips: Clip[];
  audioSrc?: string;
}

export const RemotionComposition: React.FC<RemotionCompositionProps> = ({
  videoClips,
  audioSrc,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentTime = frame / fps;

  // Find which clip should be displayed at current time
  const activeClip = videoClips.find((clip) => {
    const endTime = clip.startTime + clip.duration;
    return currentTime >= clip.startTime && currentTime < endTime;
  });

  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      {activeClip ? (
        <AbsoluteFill
          style={{
            backgroundColor: activeClip.color,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              color: 'white',
              fontSize: 48,
              fontWeight: 'bold',
              textAlign: 'center',
            }}
          >
            {activeClip.name}
          </div>
          <div
            style={{
              position: 'absolute',
              bottom: 40,
              color: 'white',
              fontSize: 24,
            }}
          >
            Time: {currentTime.toFixed(2)}s
          </div>
        </AbsoluteFill>
      ) : (
        // Show this when no clip is active (in gaps between clips)
        <AbsoluteFill
          style={{
            backgroundColor: '#000',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              color: '#666',
              fontSize: 24,
              textAlign: 'center',
            }}
          >
            No clip at {currentTime.toFixed(2)}s
          </div>
        </AbsoluteFill>
      )}
      
      {/* Audio using OffthreadVideo - works for audio files too */}
      {audioSrc && (
        <OffthreadVideo
          src={audioSrc}
          volume={1}
          startFrom={0}
          style={{ opacity: 0, position: 'absolute', pointerEvents: 'none' }}
        />
      )}
    </AbsoluteFill>
  );
};