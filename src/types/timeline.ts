export interface Clip {
  id: string;
  name: string;
  startTime: number;
  duration: number;
  color: string;
}

export interface Track {
  id: string;
  type: 'video' | 'audio';
  clips: Clip[];
}

export interface TimelineData {
  tracks: Track[];
  totalDuration: number;
  fps: number;
}

export interface DragState {
  isDragging: boolean;
  clipId: string | null;
  trackId: string | null;
  startX: number;
  initialStartTime: number;
}