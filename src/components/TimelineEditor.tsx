'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { Player, PlayerRef } from '@remotion/player';
import { RemotionComposition } from './RemotionComposition';
import { VideoTrack } from './VideoTrack';
import { AudioTrack } from './AudioTrack';
import { Playhead } from './Playhead';
import { TimelineData, DragState, Track, Clip } from '@/types/timeline';
import { pixelsToTime, checkClipOverlap, clampTime, generateId } from '@/utils/timelineHelpers';

const INITIAL_DATA: TimelineData = {
  totalDuration: 30,
  fps: 30,
  tracks: [
    {
      id: 'video-track-1',
      type: 'video',
      clips: [
        {
          id: 'clip-1',
          name: 'Intro Scene',
          startTime: 0,
          duration: 5,
          color: '#3b82f6',
        },
        {
          id: 'clip-2',
          name: 'Main Content',
          startTime: 6,
          duration: 8,
          color: '#8b5cf6',
        },
        {
          id: 'clip-3',
          name: 'Outro',
          startTime: 15,
          duration: 4,
          color: '#ec4899',
        },
      ],
    },
    {
      id: 'audio-track-1',
      type: 'audio',
      clips: [
        {
          id: 'audio-1',
          name: 'Background Music',
          startTime: 0,
          duration: 30,
          color: '#4ade80',
        },
      ],
    },
  ],
};

export const TimelineEditor: React.FC = () => {
  const [timelineData, setTimelineData] = useState<TimelineData>(INITIAL_DATA);
  const [currentTime, setCurrentTime] = useState(0);
  const [dragState, setDragState] = useState<DragState>({
    isDragging: false,
    clipId: null,
    trackId: null,
    startX: 0,
    initialStartTime: 0,
  });
  const [hoveredClipId, setHoveredClipId] = useState<string | null>(null);
  const [isPlayheadDragging, setIsPlayheadDragging] = useState(false);
  
  const timelineRef = useRef<HTMLDivElement>(null);
  const tracksContainerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<PlayerRef>(null);
  const TIMELINE_WIDTH = 800;

  // Handle clip drag start
  const handleDragStart = useCallback(
    (trackId: string, clipId: string, startX: number) => {
      const track = timelineData.tracks.find((t) => t.id === trackId);
      const clip = track?.clips.find((c) => c.id === clipId);
      
      if (!clip) return;

      setDragState({
        isDragging: true,
        clipId,
        trackId,
        startX,
        initialStartTime: clip.startTime,
      });
    },
    [timelineData.tracks]
  );

  // Handle mouse move during drag
  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!dragState.isDragging || !dragState.clipId || !dragState.trackId) return;

      const deltaX = e.clientX - dragState.startX;
      const deltaTime = pixelsToTime(deltaX, timelineData.totalDuration, TIMELINE_WIDTH);
      const newStartTime = dragState.initialStartTime + deltaTime;

      setTimelineData((prev) => {
        const newTracks = prev.tracks.map((track) => {
          if (track.id !== dragState.trackId) return track;

          const clip = track.clips.find((c) => c.id === dragState.clipId);
          if (!clip) return track;

          const clampedTime = clampTime(newStartTime, clip.duration, prev.totalDuration);
          
          // Check for overlaps with other clips
          const hasOverlap = checkClipOverlap(
            track.clips,
            clampedTime,
            clip.duration,
            dragState.clipId || undefined
          );

          if (hasOverlap) return track;

          return {
            ...track,
            clips: track.clips.map((c) =>
              c.id === dragState.clipId
                ? { ...c, startTime: clampedTime }
                : c
            ),
          };
        });

        return { ...prev, tracks: newTracks };
      });
    },
    [dragState, timelineData.totalDuration]
  );

  // Handle mouse up to end drag
  const handleMouseUp = useCallback(() => {
    setDragState({
      isDragging: false,
      clipId: null,
      trackId: null,
      startX: 0,
      initialStartTime: 0,
    });
  }, []);


  const handleTimelineClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const target = e.target as HTMLElement;
      if (target.closest('.cursor-grab')) {
        return;
      }
      
      if (dragState.isDragging || isPlayheadDragging) return;

      // Get the tracks container rect for accurate positioning
      if (!tracksContainerRef.current) return;
      
      const rect = tracksContainerRef.current.getBoundingClientRect();
      const clickX = e.clientX - rect.left - 80;
      
      // Calculate the new time based on click position
      const newTime = pixelsToTime(clickX, timelineData.totalDuration, TIMELINE_WIDTH);
      const clampedTime = Math.max(0, Math.min(newTime, timelineData.totalDuration));
      
      setCurrentTime(clampedTime);
      if (playerRef.current) {
        playerRef.current.seekTo(Math.floor(clampedTime * timelineData.fps));
      }
    },
    [dragState.isDragging, isPlayheadDragging, timelineData.totalDuration, timelineData.fps]
  );

  // Handle playhead drag start
  const handlePlayheadDragStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsPlayheadDragging(true);
  }, []);

  // Handle playhead drag move
  const handlePlayheadDragMove = useCallback(
    (e: MouseEvent) => {
      if (!isPlayheadDragging || !tracksContainerRef.current) return;

      const rect = tracksContainerRef.current.getBoundingClientRect();
      const mouseX = e.clientX - rect.left - 80;
      
      // Calculate new time
      const newTime = pixelsToTime(mouseX, timelineData.totalDuration, TIMELINE_WIDTH);
      const clampedTime = Math.max(0, Math.min(newTime, timelineData.totalDuration));
      
      setCurrentTime(clampedTime);
      if (playerRef.current) {
        playerRef.current.seekTo(Math.floor(clampedTime * timelineData.fps));
      }
    },
    [isPlayheadDragging, timelineData.totalDuration, timelineData.fps]
  );

  // Handle playhead drag end
  const handlePlayheadDragEnd = useCallback(() => {
    setIsPlayheadDragging(false);
  }, []);

  // Handle clip slicing with 'S' key
  const handleKeyPress = useCallback(
    (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== 's' || !hoveredClipId) return;

      setTimelineData((prev) => {
        const newTracks = prev.tracks.map((track) => {
          const clipIndex = track.clips.findIndex((c) => c.id === hoveredClipId);
          if (clipIndex === -1) return track;

          const clip = track.clips[clipIndex];
          const relativeTime = currentTime - clip.startTime;

          // Check if playhead is within the clip
          if (relativeTime <= 0 || relativeTime >= clip.duration) return track;

          const firstClip: Clip = {
            ...clip,
            id: generateId(),
            duration: relativeTime,
            name: `${clip.name} (1)`,
          };

          const secondClip: Clip = {
            ...clip,
            id: generateId(),
            startTime: clip.startTime + relativeTime,
            duration: clip.duration - relativeTime,
            name: `${clip.name} (2)`,
          };

          const newClips = [...track.clips];
          newClips.splice(clipIndex, 1, firstClip, secondClip);

          return { ...track, clips: newClips };
        });

        return { ...prev, tracks: newTracks };
      });

      setHoveredClipId(null);
    },
    [hoveredClipId, currentTime]
  );

  // Set up event listeners
  useEffect(() => {
    if (dragState.isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);

      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [dragState.isDragging, handleMouseMove, handleMouseUp]);

  // Set up playhead drag listeners
  useEffect(() => {
    if (isPlayheadDragging) {
      window.addEventListener('mousemove', handlePlayheadDragMove);
      window.addEventListener('mouseup', handlePlayheadDragEnd);

      return () => {
        window.removeEventListener('mousemove', handlePlayheadDragMove);
        window.removeEventListener('mouseup', handlePlayheadDragEnd);
      };
    }
  }, [isPlayheadDragging, handlePlayheadDragMove, handlePlayheadDragEnd]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [handleKeyPress]);

  // Sync current time with player
  useEffect(() => {
    const interval = setInterval(() => {
      if (playerRef.current) {
        try {
          const currentFrame = playerRef.current.getCurrentFrame();
          const time = currentFrame / timelineData.fps;
          setCurrentTime(time);
        } catch (error) {

        }
      }
    }, 33);

    return () => clearInterval(interval);
  }, [timelineData.fps]);

  // Initialize to 0 on mount
  useEffect(() => {
    setCurrentTime(0);
  }, []);

  const videoTrack = timelineData.tracks.find((t) => t.type === 'video');
  const audioTrack = timelineData.tracks.find((t) => t.type === 'audio');

  return (
    <div className="min-h-screen bg-gray-900 p-8">
      <h1 className="text-3xl font-bold text-white mb-6">Timeline Video Editor</h1>


      <div className="mb-8 bg-black rounded-lg overflow-hidden">
        <Player
          ref={playerRef}
          component={RemotionComposition}
          inputProps={{
            videoClips: videoTrack?.clips || [],
            audioSrc: '/audio/background.mp3', // Add audio source
          }}
          durationInFrames={timelineData.totalDuration * timelineData.fps}
          fps={timelineData.fps}
          compositionWidth={1920}
          compositionHeight={1080}
          style={{
            width: '100%',
            maxWidth: '1200px',
            margin: '0 auto',
          }}
          controls
        />
      </div>


      <div className="bg-gray-800 p-6 rounded-lg">
        <h2 className="text-xl font-semibold text-white mb-4">Timeline</h2>
        
        <div
          ref={timelineRef}
          className="relative"
        >

          <div className="flex mb-4">

            <div style={{ width: '80px' }} />

            <div className="relative" style={{ width: `${TIMELINE_WIDTH}px`, height: '30px' }}>
              <div className="absolute top-0 left-0 right-0 h-full border-b border-gray-600">
                {Array.from({ length: 11 }).map((_, i) => {
                  const time = (i / 10) * timelineData.totalDuration;
                  return (
                    <div
                      key={i}
                      className="absolute top-0"
                      style={{ left: `${(i / 10) * 100}%` }}
                    >
                      <div className="w-px h-2 bg-gray-500" />
                      <span className="text-xs text-gray-400 absolute -left-4 top-3">
                        {time.toFixed(0)}s
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div 
            ref={tracksContainerRef}
            className="relative" 
            style={{ 
              cursor: dragState.isDragging ? 'grabbing' : isPlayheadDragging ? 'ew-resize' : 'default'
            }}
            onClick={handleTimelineClick}
          >

            {videoTrack && (
              <VideoTrack
                track={videoTrack}
                totalDuration={timelineData.totalDuration}
                timelineWidth={TIMELINE_WIDTH}
                onDragStart={handleDragStart}
                hoveredClipId={hoveredClipId}
                onClipHover={setHoveredClipId}
              />
            )}

            {audioTrack && (
              <AudioTrack
                track={audioTrack}
                totalDuration={timelineData.totalDuration}
                timelineWidth={TIMELINE_WIDTH}
              />
            )}

            <Playhead
              currentTime={currentTime}
              totalDuration={timelineData.totalDuration}
              timelineWidth={TIMELINE_WIDTH}
              onDragStart={handlePlayheadDragStart}
            />
          </div>
        </div>

        <div className="mt-6 p-4 bg-gray-700 rounded text-white text-sm">
          <h3 className="font-semibold mb-2">Controls:</h3>
          <ul className="list-disc list-inside space-y-1">
            <li>Click on timeline to seek</li>
            <li>Drag the red playhead to scrub through the video</li>
            <li>Drag clips to move them</li>
            <li>Hover over a clip and press 'S' to slice at playhead</li>
            <li>Use player controls to play/pause</li>
          </ul>
        </div>
      </div>
    </div>
  );
};