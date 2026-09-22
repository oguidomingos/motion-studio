import React, { useRef, useEffect, useState } from 'react';
import { Shape } from '../../App';
import { Play, Pause, SkipBack } from 'lucide-react';
import './Timeline.css';

interface TimelineProps {
  shapes: Shape[];
  currentTime: number;
  duration: number;
  isPlaying: boolean;
  onTimeChange: (time: number) => void;
  onPlayPause: () => void;
  onDurationChange: (duration: number) => void;
  onUpdateAnimation: (shapeId: string, animationId: string, updates: Partial<Shape['animations'][number]>) => void;
}

const Timeline: React.FC<TimelineProps> = ({
  shapes,
  currentTime,
  duration,
  isPlaying,
  onTimeChange,
  onPlayPause,
  onDurationChange,
  onUpdateAnimation,
}) => {
  const labelWidth = 140;
  const timelineRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number>();
  const [scale, setScale] = useState(120); // px per second
  const [scrubbing, setScrubbing] = useState(false);
  const [dragBlock, setDragBlock] = useState<{
    shapeId: string;
    animId: string;
    offset: number;
  } | null>(null);

  useEffect(() => {
    if (isPlaying) {
      const startTime = Date.now() - currentTime * 1000;

      const animate = () => {
        const elapsed = (Date.now() - startTime) / 1000;

        if (elapsed >= duration) {
          onTimeChange(0);
          onPlayPause();
        } else {
          onTimeChange(elapsed);
          animationRef.current = requestAnimationFrame(animate);
        }
      };

      animationRef.current = requestAnimationFrame(animate);
    } else if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isPlaying, currentTime, duration, onPlayPause, onTimeChange]);

  const clampTime = (value: number) => Math.max(0, Math.min(duration, value));

  const handleScrub = (clientX: number) => {
    const rect = timelineRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = clientX - rect.left;
    const newTime = clampTime(Math.max(0, x) / scale);
    onTimeChange(newTime);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    setScrubbing(true);
    handleScrub(e.clientX);
  };

  useEffect(() => {
    if (!scrubbing) return;
    const move = (ev: MouseEvent) => handleScrub(ev.clientX);
    const up = () => setScrubbing(false);
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
    return () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', up);
    };
  }, [scrubbing]);

  useEffect(() => {
    if (!dragBlock) return;
    const move = (ev: MouseEvent) => {
      const rect = timelineRef.current?.getBoundingClientRect();
      if (!rect) return;
      const x = ev.clientX - rect.left - dragBlock.offset;
      const shape = shapes.find((s) => s.id === dragBlock.shapeId);
      const anim = shape?.animations.find((a) => a.id === dragBlock.animId);
      const rawStart = x / scale;
      const maxStart = anim ? Math.max(0, duration - anim.duration) : duration;
      const newStart = Math.max(0, Math.min(maxStart, rawStart));
      onUpdateAnimation(dragBlock.shapeId, dragBlock.animId, { startTime: newStart });
    };
    const up = () => setDragBlock(null);
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
    return () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', up);
    };
  }, [dragBlock, scale, onUpdateAnimation, shapes, duration]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const ms = Math.floor((seconds % 1) * 100);
    return `${mins}:${secs.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`;
  };

  return (
    <div className="timeline">
      <div className="timeline-controls">
        <button onClick={() => onTimeChange(0)} title="Voltar ao início">
          <SkipBack size={18} />
        </button>
        <button onClick={onPlayPause} className="play-btn">
          {isPlaying ? <Pause size={18} /> : <Play size={18} />}
        </button>

        <span className="time-display">
          {formatTime(currentTime)} / {formatTime(duration)}
        </span>

        <div className="duration-control">
          <label>Duração:</label>
          <input
            type="number"
            value={duration}
            onChange={(e) => onDurationChange(Math.max(1, parseFloat(e.target.value) || 1))}
            min={1}
            max={60}
            step={1}
          />
          <span>s</span>
        </div>

        <div className="duration-control">
          <label>Zoom:</label>
          <input
            type="range"
            min={40}
            max={240}
            value={scale}
            onChange={(e) => setScale(parseInt(e.target.value, 10))}
          />
        </div>
      </div>

      <div className="timeline-body">
        <div className="track-labels" style={{ width: labelWidth }}>
          <div className="time-ruler-spacer" />
          {shapes.map((shape) => (
            <div key={shape.id} className="track-label">
              {shape.name}
            </div>
          ))}
        </div>

        <div className="timeline-scroll" ref={timelineRef} onMouseDown={handleMouseDown}>
          <div className="timeline-inner" style={{ width: `${duration * scale}px` }}>
            <div className="time-ruler" style={{ width: `${duration * scale}px` }}>
              {Array.from({ length: Math.floor(duration) + 1 }).map((_, i) => (
                <div key={i} className="time-marker" style={{ left: `${i * scale}px` }}>
                  <span>{i}s</span>
                </div>
              ))}
            </div>

            <div className="tracks" style={{ width: `${duration * scale}px` }}>
              {shapes.map((shape) => (
                <div key={shape.id} className="track-row">
                  <div className="track-lane" style={{ width: `${duration * scale}px` }}>
                    {shape.animations.map((anim) => {
                      const left = (anim.startTime + anim.delay) * scale;
                      const widthPx = Math.max(anim.duration * scale, 6);
                      return (
                        <div
                          key={anim.id}
                          className="animation-block"
                          style={{
                            left,
                            width: widthPx,
                            backgroundColor: shape.properties.fill,
                          }}
                          title={`${shape.name}: ${anim.label || anim.property}`}
                          onMouseDown={(e) => {
                            e.stopPropagation();
                            const rect = timelineRef.current?.getBoundingClientRect();
                            if (!rect) return;
                            setDragBlock({
                              shapeId: shape.id,
                              animId: anim.id,
                              offset: e.clientX - rect.left - left,
                            });
                          }}
                        >
                          <span className="anim-label">{anim.label || anim.property}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div
              className="time-indicator"
              style={{ left: `${currentTime * scale}px` }}
              onMouseDown={handleMouseDown}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Timeline;
