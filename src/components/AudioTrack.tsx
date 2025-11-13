'use client';

import { Track } from '@/types/timeline';
import { timeToPixels } from '@/utils/timelineHelpers';

interface AudioTrackProps {
  track: Track;
  totalDuration: number;
  timelineWidth: number;
}

export const AudioTrack: React.FC<AudioTrackProps> = ({
  track,
  totalDuration,
  timelineWidth,
}) => {

  const waveformHeights = [30, 60, 45, 75, 50, 80, 40, 65, 55, 70, 35, 60, 50, 75, 45, 65, 55, 70, 40, 60];

  return (
    <div className="relative bg-gray-800 rounded" style={{ height: '60px' }}>
      <div className="absolute left-0 top-0 bottom-0 w-20 bg-gray-700 flex items-center justify-center rounded-l">
        <span className="text-white text-sm font-semibold">Audio</span>
      </div>
      <div className="ml-20 relative" style={{ height: '60px' }}>
        {track.clips.map((clip) => {
          const left = timeToPixels(clip.startTime, totalDuration, timelineWidth);
          const width = timeToPixels(clip.duration, totalDuration, timelineWidth);
          
          return (
            <div
              key={clip.id}
              className="absolute top-0.5 h-14 rounded"
              style={{
                left: `${left}px`,
                width: `${width}px`,
                backgroundColor: '#4ade80',
                opacity: 0.7,
              }}
            >
              <div className="p-2 text-white text-xs font-semibold overflow-hidden">
                {clip.name}
              </div>
              {}
              <div className="absolute bottom-2 left-2 right-2 flex items-end justify-between gap-0.5">
                {waveformHeights.map((height, i) => (
                  <div
                    key={i}
                    className="bg-white opacity-50"
                    style={{
                      width: '2px',
                      height: `${height}%`,
                    }}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};