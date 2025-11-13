'use client';

import { timeToPixels } from '@/utils/timelineHelpers';

interface PlayheadProps {
  currentTime: number;
  totalDuration: number;
  timelineWidth: number;
  onDragStart?: (e: React.MouseEvent) => void;
}

export const Playhead: React.FC<PlayheadProps> = ({
  currentTime,
  totalDuration,
  timelineWidth,
  onDragStart,
}) => {
  const left = timeToPixels(currentTime, totalDuration, timelineWidth);

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onDragStart) {
      onDragStart(e);
    }
  };

  return (
    <>
      <div
        className="absolute top-0 w-0.5 bg-red-600 z-10 pointer-events-none"
        style={{
          left: `${left + 80}px`,
          height: '100%',
        }}
      />
      

      <div
        className="absolute -top-1 w-3 h-3 bg-red-600 rounded-full z-20 cursor-ew-resize hover:scale-125 transition-transform"
        style={{
          left: `${left + 80 - 6}px`,
        }}
        onMouseDown={handleMouseDown}
        title="Drag to scrub"
      />
    </>
  );
};