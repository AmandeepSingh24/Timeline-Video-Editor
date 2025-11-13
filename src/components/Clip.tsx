'use client';

import { Clip as ClipType } from '@/types/timeline';
import { timeToPixels } from '@/utils/timelineHelpers';

interface ClipProps {
  clip: ClipType;
  totalDuration: number;
  timelineWidth: number;
  onDragStart: (clipId: string, startX: number) => void;
  isHovered: boolean;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
}

export const Clip: React.FC<ClipProps> = ({
  clip,
  totalDuration,
  timelineWidth,
  onDragStart,
  isHovered,
  onMouseEnter,
  onMouseLeave,
}) => {
  const left = timeToPixels(clip.startTime, totalDuration, timelineWidth);
  const width = timeToPixels(clip.duration, totalDuration, timelineWidth);

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onDragStart(clip.id, e.clientX);
  };

  return (
    <div
      className="absolute top-2 h-16 rounded cursor-grab active:cursor-grabbing"
      style={{
        left: `${left}px`,
        width: `${width}px`,
        backgroundColor: clip.color,
        border: isHovered ? '2px solid white' : '2px solid transparent',
        boxShadow: isHovered ? '0 0 10px rgba(255,255,255,0.5)' : 'none',
      }}
      onMouseDown={handleMouseDown}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <div className="p-2 text-white text-sm font-semibold overflow-hidden text-ellipsis whitespace-nowrap">
        {clip.name}
      </div>
      <div className="absolute bottom-1 right-2 text-white text-xs opacity-70">
        {clip.duration.toFixed(1)}s
      </div>
      {isHovered && (
        <div className="absolute top-0 right-0 bg-yellow-500 text-black text-xs px-1 rounded-bl">
          Press S
        </div>
      )}
    </div>
  );
};