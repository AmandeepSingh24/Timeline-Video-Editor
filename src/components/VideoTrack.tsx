'use client';

import { Track } from '@/types/timeline';
import { Clip } from './Clip';

interface VideoTrackProps {
  track: Track;
  totalDuration: number;
  timelineWidth: number;
  onDragStart: (trackId: string, clipId: string, startX: number) => void;
  hoveredClipId: string | null;
  onClipHover: (clipId: string | null) => void;
}

export const VideoTrack: React.FC<VideoTrackProps> = ({
  track,
  totalDuration,
  timelineWidth,
  onDragStart,
  hoveredClipId,
  onClipHover,
}) => {
  return (
    <div className="relative mb-1 bg-gray-800 rounded" style={{ height: '80px' }}>
      <div className="absolute left-0 top-0 bottom-0 w-20 bg-gray-700 flex items-center justify-center rounded-l">
        <span className="text-white text-sm font-semibold">Video</span>
      </div>
      <div className="ml-20 relative" style={{ height: '80px' }}>
        {track.clips.map((clip) => (
          <Clip
            key={clip.id}
            clip={clip}
            totalDuration={totalDuration}
            timelineWidth={timelineWidth}
            onDragStart={(clipId, startX) => onDragStart(track.id, clipId, startX)}
            isHovered={hoveredClipId === clip.id}
            onMouseEnter={() => onClipHover(clip.id)}
            onMouseLeave={() => onClipHover(null)}
          />
        ))}
      </div>
    </div>
  );
};