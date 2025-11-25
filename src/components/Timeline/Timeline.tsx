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
  cameraAnimations: Shape['animations'];
  onUpdateCameraAnimation: (animationId: string, updates: Partial<Shape['animations'][number]>) => void;
  onRemoveAnimation: (shapeId: string, animationId: string) => void;
  onRemoveCameraAnimation: (animationId: string) => void;
  height: number;
  onHeightChange: (height: number) => void;
  onSelectShape: (shapeId: string | null) => void;
  selectedShapeId?: string | null;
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
  cameraAnimations,
  onUpdateCameraAnimation,
  onRemoveAnimation,
  onRemoveCameraAnimation,
  height,
  onHeightChange,
  onSelectShape,
  selectedShapeId,
}) => {
  const labelWidth = 140;
  const timelineRef = useRef<HTMLDivElement>(null);
  const labelsRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number>();
  const startTimeRef = useRef<number>(0);
  const liveTimeRef = useRef(currentTime);
  const [scale, setScale] = useState(120); // px per second
  const [trackHeight, setTrackHeight] = useState(40); // altura das linhas em px
  const [scrubbing, setScrubbing] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [dragBlock, setDragBlock] = useState<{
    target: 'shape' | 'camera';
    shapeId?: string;
    animId: string;
    offset: number;
  } | null>(null);
  const [resizeBlock, setResizeBlock] = useState<{
    target: 'shape' | 'camera';
    shapeId?: string;
    animId: string;
    edge: 'start' | 'end';
  } | null>(null);

  useEffect(() => {
    liveTimeRef.current = currentTime;
  }, [currentTime]);

  useEffect(() => {
    if (!isPlaying) {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      return;
    }

    startTimeRef.current = performance.now() - liveTimeRef.current * 1000;

    const animate = () => {
      const elapsed = (performance.now() - startTimeRef.current) / 1000;

      if (elapsed >= duration) {
        onTimeChange(duration);
        onPlayPause();
        return;
      }

      onTimeChange(elapsed);
      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isPlaying, duration, onPlayPause, onTimeChange]);

  const clampTime = (value: number) => Math.max(0, Math.min(duration, value));

  const handleScrub = (clientX: number) => {
    const rect = timelineRef.current?.getBoundingClientRect();
    if (!rect) return;
    // Adicionar scrollLeft para compensar o scroll horizontal
    const x = clientX - rect.left + (timelineRef.current?.scrollLeft || 0);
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
      // Adicionar scrollLeft para compensar o scroll horizontal
      const x = ev.clientX - rect.left + (timelineRef.current?.scrollLeft || 0) - dragBlock.offset;
      const rawStart = x / scale;

      if (dragBlock.target === 'camera') {
        const anim = cameraAnimations.find((a) => a.id === dragBlock.animId);
        const maxStart = anim ? Math.max(0, duration - anim.duration) : duration;
        const newStart = Math.max(0, Math.min(maxStart, rawStart));
        onUpdateCameraAnimation(dragBlock.animId, { startTime: newStart });
        return;
      }

      const shape = shapes.find((s) => s.id === dragBlock.shapeId);
      const anim = shape?.animations.find((a) => a.id === dragBlock.animId);
      const maxStart = anim ? Math.max(0, duration - anim.duration) : duration;
      const newStart = Math.max(0, Math.min(maxStart, rawStart));
      if (dragBlock.shapeId) {
        onUpdateAnimation(dragBlock.shapeId, dragBlock.animId, { startTime: newStart });
      }
    };
    const up = () => setDragBlock(null);
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
    return () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', up);
    };
  }, [dragBlock, scale, onUpdateAnimation, shapes, duration, cameraAnimations, onUpdateCameraAnimation]);

  useEffect(() => {
    if (!resizeBlock) return;
    const move = (ev: MouseEvent) => {
      const rect = timelineRef.current?.getBoundingClientRect();
      if (!rect) return;
      // Adicionar scrollLeft para compensar o scroll horizontal
      const x = ev.clientX - rect.left + (timelineRef.current?.scrollLeft || 0);
      const animSource =
        resizeBlock.target === 'camera'
          ? cameraAnimations.find((a) => a.id === resizeBlock.animId)
          : shapes
              .find((s) => s.id === resizeBlock.shapeId)
              ?.animations.find((a) => a.id === resizeBlock.animId);
      if (!animSource) return;

      const start = (animSource.startTime + animSource.delay) * scale;
      const end = start + animSource.duration * scale;

      if (resizeBlock.edge === 'start') {
        const newStartPx = Math.min(end - 6, Math.max(0, x));
        const newStartTime = newStartPx / scale;
        const newDuration = Math.max(0.05, (end - newStartPx) / scale);
        const updates = {
          startTime: Math.max(0, newStartTime - animSource.delay),
          duration: newDuration,
        };
        if (resizeBlock.target === 'camera') {
          onUpdateCameraAnimation(animSource.id, updates);
        } else if (resizeBlock.shapeId) {
          onUpdateAnimation(resizeBlock.shapeId, animSource.id, updates);
        }
      } else {
        const newEndPx = Math.max(start + 6, Math.min(duration * scale, x));
        const newDuration = Math.max(0.05, (newEndPx - start) / scale);
        const updates = { duration: newDuration };
        if (resizeBlock.target === 'camera') {
          onUpdateCameraAnimation(animSource.id, updates);
        } else if (resizeBlock.shapeId) {
          onUpdateAnimation(resizeBlock.shapeId, animSource.id, updates);
        }
      }
    };
    const up = () => setResizeBlock(null);
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
    return () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', up);
    };
  }, [resizeBlock, cameraAnimations, shapes, scale, duration, onUpdateAnimation, onUpdateCameraAnimation]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const ms = Math.floor((seconds % 1) * 100);
    return `${mins}:${secs.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`;
  };

  useEffect(() => {
    if (!isResizing) return;
    const handleMouseMove = (e: MouseEvent) => {
      const newHeight = Math.max(150, Math.min(600, window.innerHeight - e.clientY));
      onHeightChange(newHeight);
    };
    const handleMouseUp = () => setIsResizing(false);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing, onHeightChange]);

  // Sincronizar scroll vertical entre labels e timeline
  useEffect(() => {
    const timeline = timelineRef.current;
    const labels = labelsRef.current;
    if (!timeline || !labels) return;

    const syncScroll = (source: HTMLElement, target: HTMLElement) => {
      return () => {
        target.scrollTop = source.scrollTop;
      };
    };

    const timelineScroll = syncScroll(timeline, labels);
    const labelsScroll = syncScroll(labels, timeline);

    timeline.addEventListener('scroll', timelineScroll);
    labels.addEventListener('scroll', labelsScroll);

    return () => {
      timeline.removeEventListener('scroll', timelineScroll);
      labels.removeEventListener('scroll', labelsScroll);
    };
  }, []);

  return (
    <div className="timeline" style={{ height: `${height}px` }}>
      <div
        className="resize-handle resize-handle-top"
        onMouseDown={() => setIsResizing(true)}
        title="Arraste para redimensionar"
      />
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

        <div className="duration-control zoom-control">
          <label>Zoom Horizontal:</label>
          <input
            type="range"
            min={40}
            max={300}
            value={scale}
            onChange={(e) => setScale(parseInt(e.target.value, 10))}
            title={`${scale}px/s`}
          />
          <span className="zoom-value">{Math.round((scale / 120) * 100)}%</span>
        </div>

        <div className="duration-control zoom-control">
          <label>Altura das Linhas:</label>
          <input
            type="range"
            min={20}
            max={80}
            value={trackHeight}
            onChange={(e) => setTrackHeight(parseInt(e.target.value, 10))}
            title={`${trackHeight}px`}
          />
          <span className="zoom-value">{trackHeight}px</span>
        </div>
      </div>

      <div className="timeline-body">
        <div className="track-labels" style={{ width: labelWidth }} ref={labelsRef}>
          <div className="time-ruler-spacer" />
          <div
            className={`track-label ${selectedShapeId === null ? 'selected' : ''}`}
            style={{ height: `${trackHeight}px`, lineHeight: `${trackHeight}px`, cursor: 'pointer' }}
            onClick={() => onSelectShape(null)}
            title="Clique para selecionar câmera"
          >
            Camera
          </div>
          {shapes.map((shape) => (
            <div
              key={shape.id}
              className={`track-label ${selectedShapeId === shape.id ? 'selected' : ''}`}
              style={{ height: `${trackHeight}px`, lineHeight: `${trackHeight}px`, cursor: 'pointer' }}
              onClick={() => onSelectShape(shape.id)}
              title={`Clique para selecionar ${shape.name}`}
            >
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
              <div className="track-row" style={{ height: `${trackHeight}px` }}>
                <div className="track-lane" style={{ width: `${duration * scale}px`, height: `${trackHeight}px` }}>
                  {cameraAnimations.map((anim) => {
                    const left = (anim.startTime + anim.delay) * scale;
                    const widthPx = Math.max(anim.duration * scale, 6);
                    return (
                      <div
                        key={anim.id}
                        className="animation-block camera-block"
                        style={{
                          left,
                          width: widthPx,
                          backgroundColor: '#7c5fff',
                        }}
                        title={`Camera: ${anim.label || anim.property}`}
                        onClick={(e) => {
                          // Selecionar null para animações de câmera (sem shape específico)
                          if (e.target === e.currentTarget) {
                            onSelectShape(null);
                          }
                        }}
                        onMouseDown={(e) => {
                          e.stopPropagation();
                          const rect = timelineRef.current?.getBoundingClientRect();
                          if (!rect) return;
                          // Calcular offset considerando scrollLeft
                          const clickX = e.clientX - rect.left + (timelineRef.current?.scrollLeft || 0);
                          setDragBlock({
                            target: 'camera',
                            animId: anim.id,
                            offset: clickX - left,
                          });
                        }}
                      >
                        <span className="anim-label">{anim.label || anim.property}</span>
                        <button
                          className="anim-delete"
                          onClick={(e) => {
                            e.stopPropagation();
                            onRemoveCameraAnimation(anim.id);
                          }}
                          title="Remover animação"
                        >
                          ×
                        </button>
                        <div
                          className="block-resize left"
                          onMouseDown={(e) => {
                            e.stopPropagation();
                            setResizeBlock({ target: 'camera', animId: anim.id, edge: 'start' });
                          }}
                        />
                        <div
                          className="block-resize right"
                          onMouseDown={(e) => {
                            e.stopPropagation();
                            setResizeBlock({ target: 'camera', animId: anim.id, edge: 'end' });
                          }}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
              {shapes.map((shape) => (
                <div key={shape.id} className="track-row" style={{ height: `${trackHeight}px` }}>
                  <div className="track-lane" style={{ width: `${duration * scale}px`, height: `${trackHeight}px` }}>
                    {shape.animations.map((anim) => {
                      const left = (anim.startTime + anim.delay) * scale;
                      const widthPx = Math.max(anim.duration * scale, 6);
                      return (
                        <div
                          key={anim.id}
                          className={`animation-block ${anim.phase === 'out' ? 'out' : 'in'}`}
                          style={{
                            left,
                            width: widthPx,
                            backgroundColor: shape.properties.fill,
                          }}
                          title={`${shape.name}: ${anim.label || anim.property}`}
                          onClick={(e) => {
                            // Selecionar o shape ao clicar no bloco de animação
                            if (e.target === e.currentTarget) {
                              onSelectShape(shape.id);
                            }
                          }}
                          onMouseDown={(e) => {
                            e.stopPropagation();
                            const rect = timelineRef.current?.getBoundingClientRect();
                            if (!rect) return;
                            // Calcular offset considerando scrollLeft
                            const clickX = e.clientX - rect.left + (timelineRef.current?.scrollLeft || 0);
                            setDragBlock({
                              target: 'shape',
                              shapeId: shape.id,
                              animId: anim.id,
                              offset: clickX - left,
                            });
                          }}
                        >
                          <span className="anim-label">{anim.label || anim.property}</span>
                          <button
                            className="anim-delete"
                            onClick={(e) => {
                              e.stopPropagation();
                              onRemoveAnimation(shape.id, anim.id);
                            }}
                            title="Remover animação"
                          >
                            ×
                          </button>
                          <div
                            className="block-resize left"
                            onMouseDown={(e) => {
                              e.stopPropagation();
                              setResizeBlock({ target: 'shape', shapeId: shape.id, animId: anim.id, edge: 'start' });
                            }}
                          />
                          <div
                            className="block-resize right"
                            onMouseDown={(e) => {
                              e.stopPropagation();
                              setResizeBlock({ target: 'shape', shapeId: shape.id, animId: anim.id, edge: 'end' });
                            }}
                          />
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
