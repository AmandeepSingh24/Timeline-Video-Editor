// Convert pixels to time
export const pixelsToTime = (
  pixels: number,
  totalDuration: number,
  timelineWidth: number
): number => {
  return (pixels / timelineWidth) * totalDuration;
};

// Convert time to pixels
export const timeToPixels = (
  time: number,
  totalDuration: number,
  timelineWidth: number
): number => {
  return (time / totalDuration) * timelineWidth;
};

// Check if a clip overlaps with other clips
export const checkClipOverlap = (
  clips: Array<{ id: string; startTime: number; duration: number }>,
  newStartTime: number,
  duration: number,
  excludeClipId?: string
): boolean => {
  const newEndTime = newStartTime + duration;

  return clips.some((clip) => {
    if (clip.id === excludeClipId) return false;

    const clipEndTime = clip.startTime + clip.duration;

    // Check if clips overlap
    return !(newEndTime <= clip.startTime || newStartTime >= clipEndTime);
  });
};

// Clamp time to stay within timeline bounds
export const clampTime = (
  time: number,
  duration: number,
  totalDuration: number
): number => {
  const maxStartTime = totalDuration - duration;
  return Math.max(0, Math.min(time, maxStartTime));
};

// Generate unique ID
export const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};