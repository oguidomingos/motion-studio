import React, { useMemo, useState, useRef, useCallback, useEffect } from 'react';
import Sidebar from './components/Sidebar/Sidebar';
import Canvas from './components/Canvas/Canvas';
import PropertyPanel from './components/PropertyPanel/PropertyPanel';
import Timeline from './components/Timeline/Timeline';
import ProjectManager from './components/ProjectManager/ProjectManager';
import { autosave, loadAutosave, type ProjectData } from './utils/projectStorage';
import './App.css';

export interface Shape {
  id: string;
  type: 'rect' | 'circle' | 'text' | 'line' | 'image' | 'icon';
  name: string;
  properties: ShapeProperties;
  animations: Animation[];
}

export interface ShapeProperties {
  x: number;
  y: number;
  width?: number;
  height?: number;
  size?: number;
  iconName?: string;
  iconUrl?: string;
  fill: string;
  stroke: string;
  strokeWidth: number;
  opacity: number;
  rotation: number;
  scaleX: number;
  scaleY: number;
  skewX: number;
  skewY: number;
  radius?: number;
  text?: string;
  fontSize?: number;
  fontFamily?: string;
  points?: number[][];
  imageSrc?: string;
  shadowColor: string;
  shadowBlur: number;
  shadowOffsetX: number;
  shadowOffsetY: number;
  blur: number;
}

export interface Animation {
  id: string;
  property: string;
  label?: string;
  phase?: 'in' | 'out';
  from: any;
  to: any;
  duration: number;
  delay: number;
  easing: string;
  startTime: number;
}

function App() {
  const [shapes, setShapes] = useState<Shape[]>([]);
  const [selectedShapeId, setSelectedShapeId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(10);
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16' | '1:1'>('16:9');
  const [backgroundType, setBackgroundType] = useState<'color' | 'image' | 'video'>('color');
  const [backgroundValue, setBackgroundValue] = useState('');
  const [backgroundColor, setBackgroundColor] = useState('#111111');
  const [timelineHeight, setTimelineHeight] = useState(200);
  const [propertyPanelWidth, setPropertyPanelWidth] = useState(320);
  const [cameraAnimations, setCameraAnimations] = useState<Animation[]>([]);
  const canvasElementRef = useRef<HTMLCanvasElement | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const recordChunksRef = useRef<Blob[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const selectedShape = shapes.find((s) => s.id === selectedShapeId);

  const { canvasWidth, canvasHeight } = useMemo(() => {
    switch (aspectRatio) {
      case '9:16':
        return { canvasWidth: 750, canvasHeight: 1334 };
      case '1:1':
        return { canvasWidth: 1000, canvasHeight: 1000 };
      default:
        return { canvasWidth: 1280, canvasHeight: 720 };
    }
  }, [aspectRatio]);

  const addShape = (type: Shape['type']) => {
    const defaultProps: Record<string, Partial<ShapeProperties>> = {
      rect: { width: 200, height: 150, radius: 10 },
      circle: { size: 150 },
      icon: { size: 140, strokeWidth: 0, iconName: '' },
      text: { text: 'Text', fontSize: 48, fontFamily: 'Inter' },
      line: { points: [[0, 0], [100, 100]] },
      image: { width: 240, height: 240, imageSrc: '' },
    };

    const newShape: Shape = {
      id: `shape-${Date.now()}`,
      type,
      name: `${type.charAt(0).toUpperCase() + type.slice(1)} ${shapes.length + 1}`,
      properties: {
        x: 400,
        y: 300,
        fill: '#e13238',
        stroke: '#e13238',
        strokeWidth: 0,
        opacity: 1,
        rotation: 0,
        scaleX: 1,
        scaleY: 1,
        skewX: 0,
        skewY: 0,
        shadowColor: '#000000',
        shadowBlur: 0,
        shadowOffsetX: 0,
        shadowOffsetY: 0,
        blur: 0,
        ...defaultProps[type],
      },
      animations: [],
    };

    setShapes((prev) => [...prev, newShape]);
    setSelectedShapeId(newShape.id);
  };

  const exportProject = () => {
    const payload = {
      version: 1,
      shapes,
      duration,
      aspectRatio,
      backgroundType,
      backgroundValue,
      backgroundColor,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'motion-canvas-composition.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  const importProject = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        if (data.shapes) setShapes(data.shapes);
        if (data.duration) setDuration(data.duration);
        if (data.aspectRatio) setAspectRatio(data.aspectRatio);
        if (data.backgroundType) setBackgroundType(data.backgroundType);
        if (data.backgroundValue) setBackgroundValue(data.backgroundValue);
        if (data.backgroundColor) setBackgroundColor(data.backgroundColor);
        setSelectedShapeId(null);
      } catch (err) {
        console.error('Erro ao importar JSON', err);
      }
    };
    reader.readAsText(file);
  };

  const updateShapeProperty = (shapeId: string, property: string, value: any) => {
    setShapes((prev) =>
      prev.map((shape) =>
        shape.id === shapeId ? { ...shape, properties: { ...shape.properties, [property]: value } } : shape,
      ),
    );
  };

  const deleteShape = (shapeId: string) => {
    setShapes((prev) => prev.filter((s) => s.id !== shapeId));
    if (selectedShapeId === shapeId) setSelectedShapeId(null);
  };

  const addAnimation = (shapeId: string, animation: Omit<Animation, 'id'>) => {
    setShapes((prev) =>
      prev.map((shape) =>
        shape.id === shapeId
          ? {
              ...shape,
              animations: [
                ...shape.animations,
                { phase: 'in', ...animation, id: `anim-${Date.now()}` },
              ],
            }
          : shape,
      ),
    );
  };

  const updateAnimation = (shapeId: string, animationId: string, updates: Partial<Animation>) => {
    setShapes((prev) =>
      prev.map((shape) =>
        shape.id === shapeId
          ? {
              ...shape,
              animations: shape.animations.map((anim) =>
                anim.id === animationId ? { ...anim, ...updates } : anim,
              ),
            }
          : shape,
      ),
    );
  };

  const removeAnimation = (shapeId: string, animationId: string) => {
    setShapes((prev) =>
      prev.map((shape) =>
        shape.id === shapeId
          ? { ...shape, animations: shape.animations.filter((anim) => anim.id !== animationId) }
          : shape,
      ),
    );
  };

  const applyEasing = (t: number, easing: string): number => {
    switch (easing) {
      case 'linear':
        return t;
      case 'easeInQuad':
        return t * t;
      case 'easeOutQuad':
        return t * (2 - t);
      case 'easeInOutQuad':
        return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
      case 'easeInCubic':
        return t * t * t;
      case 'easeOutCubic':
        return --t * t * t + 1;
      case 'easeInOutCubic':
        return t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1;
      default:
        return t;
    }
  };

  const getCameraValueAt = (time: number) => {
    const base: Record<string, number> = { x: 0, y: 0, zoom: 1 };
    cameraAnimations.forEach((anim) => {
      const start = anim.startTime + anim.delay;
      const end = start + anim.duration;
      if (time >= start && time <= end) {
        const progress = (time - start) / anim.duration;
        const eased = applyEasing(progress, anim.easing);
        if (typeof anim.from === 'number' && typeof anim.to === 'number') {
          base[anim.property] = anim.from + (anim.to - anim.from) * eased;
        }
      } else if (time > end) {
        if (typeof anim.to === 'number') {
          base[anim.property] = anim.to;
        }
      }
    });
    return base;
  };

  const addCameraAnimation = (animation: Omit<Animation, 'id'>) => {
    const startTime = animation.startTime ?? 0;
    const currentCam = getCameraValueAt(startTime);
    const filledFrom =
      typeof animation.from === 'number'
        ? animation.from
        : (currentCam as Record<string, number>)[animation.property] ?? 0;

    setCameraAnimations((prev) => [
      ...prev,
      { phase: 'in', ...animation, from: filledFrom, id: `cam-${Date.now()}` },
    ]);
  };

  const updateCameraAnimation = (animationId: string, updates: Partial<Animation>) => {
    setCameraAnimations((prev) => prev.map((anim) => (anim.id === animationId ? { ...anim, ...updates } : anim)));
  };

  const removeCameraAnimation = (animationId: string) => {
    setCameraAnimations((prev) => prev.filter((anim) => anim.id !== animationId));
  };

  const togglePlayPause = useCallback(() => setIsPlaying((prev) => !prev), []);

  const stopRecording = useCallback(() => {
    recorderRef.current?.stop();
  }, []);

  const startRecording = useCallback(() => {
    const canvas = canvasElementRef.current;
    if (!canvas) {
      alert('Canvas ainda não está pronto para gravação.');
      return;
    }

    const stream = canvas.captureStream
      ? canvas.captureStream(60)
      : (canvas as any).mozCaptureStream?.(60);

    if (!stream) {
      alert('Captura de vídeo não suportada neste navegador.');
      return;
    }

    recordChunksRef.current = [];

    let recorder: MediaRecorder;
    try {
      recorder = new MediaRecorder(stream, {
        mimeType: 'video/webm;codecs=vp9,opus',
        videoBitsPerSecond: 6_000_000,
      });
    } catch {
      try {
        recorder = new MediaRecorder(stream, { mimeType: 'video/webm', videoBitsPerSecond: 4_000_000 });
      } catch (err) {
        console.error(err);
        alert('Não foi possível iniciar a gravação (MediaRecorder não suportado).');
        return;
      }
    }

    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) {
        recordChunksRef.current.push(e.data);
      }
    };

    recorder.onstop = () => {
      setIsRecording(false);
      const blob = new Blob(recordChunksRef.current, { type: 'video/webm' });
      if (blob.size === 0) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'timeline.webm';
      link.click();
      URL.revokeObjectURL(url);
    };

    recorder.start();
    recorderRef.current = recorder;
    setIsRecording(true);
  }, []);

  useEffect(() => {
    return () => {
      recorderRef.current?.stop();
    };
  }, []);

  const getShapeSize = (shape: Shape) => {
    const { properties } = shape;
    const scaleX = properties.scaleX || 1;
    const scaleY = properties.scaleY || 1;

    if (shape.type === 'rect') {
      return {
        width: Math.max(1, (properties.width || 0) * scaleX),
        height: Math.max(1, (properties.height || 0) * scaleY),
      };
    }

    if (shape.type === 'circle' || shape.type === 'icon') {
      const size = properties.size || 0;
      return {
        width: Math.max(1, size * scaleX),
        height: Math.max(1, size * scaleY),
      };
    }

    if (shape.type === 'image') {
      const w = properties.width || 0;
      const h = properties.height || 0;
      return {
        width: Math.max(1, w * scaleX),
        height: Math.max(1, h * scaleY),
      };
    }

    if (shape.type === 'line' && properties.points?.length) {
      const xs = properties.points.map((p) => p[0]);
      const ys = properties.points.map((p) => p[1]);
      return {
        width: Math.max(1, (Math.max(...xs) - Math.min(...xs)) * scaleX),
        height: Math.max(1, (Math.max(...ys) - Math.min(...ys)) * scaleY),
      };
    }

    if (shape.type === 'text') {
      const baseWidth =
        Math.max(40, (properties.text?.length || 1) * ((properties.fontSize || 48) * 0.6)) *
        scaleX;
      const baseHeight = Math.max(20, (properties.fontSize || 48) * scaleY);
      return { width: baseWidth, height: baseHeight };
    }

    return { width: 100 * scaleX, height: 100 * scaleY };
  };

  const alignSelectedShape = (
    position: 'centerX' | 'centerY' | 'left' | 'right' | 'top' | 'bottom',
  ) => {
    if (!selectedShape) return;
    const { width: shapeWidth, height: shapeHeight } = getShapeSize(selectedShape);
    const halfW = shapeWidth / 2;
    const halfH = shapeHeight / 2;

    switch (position) {
      case 'centerX':
        updateShapeProperty(selectedShape.id, 'x', canvasWidth / 2);
        break;
      case 'centerY':
        updateShapeProperty(selectedShape.id, 'y', canvasHeight / 2);
        break;
      case 'left':
        updateShapeProperty(selectedShape.id, 'x', halfW);
        break;
      case 'right':
        updateShapeProperty(selectedShape.id, 'x', canvasWidth - halfW);
        break;
      case 'top':
        updateShapeProperty(selectedShape.id, 'y', halfH);
        break;
      case 'bottom':
        updateShapeProperty(selectedShape.id, 'y', canvasHeight - halfH);
        break;
    }
  };

  const loadProjectData = (project: ProjectData) => {
    if (project.shapes) setShapes(project.shapes);
    if (project.duration) setDuration(project.duration);
    if (project.aspectRatio) setAspectRatio(project.aspectRatio as any);
    if (project.backgroundType) setBackgroundType(project.backgroundType as any);
    if (project.backgroundValue) setBackgroundValue(project.backgroundValue);
    if (project.backgroundColor) setBackgroundColor(project.backgroundColor);
    if (project.cameraAnimations) setCameraAnimations(project.cameraAnimations);
    if (project.timelineHeight) setTimelineHeight(project.timelineHeight);
    if (project.propertyPanelWidth) setPropertyPanelWidth(project.propertyPanelWidth);
    setSelectedShapeId(null);
  };

  // Carregar autosave ao iniciar
  useEffect(() => {
    const autosavedProject = loadAutosave();
    if (autosavedProject && autosavedProject.shapes.length > 0) {
      const shouldLoad = confirm('Encontramos um projeto salvo automaticamente. Deseja recuperá-lo?');
      if (shouldLoad) {
        loadProjectData(autosavedProject);
      }
    }
  }, []);

  // Autosave a cada 30 segundos
  useEffect(() => {
    const timer = setInterval(() => {
      autosave({
        version: 1,
        shapes,
        duration,
        aspectRatio,
        backgroundType,
        backgroundValue,
        backgroundColor,
        cameraAnimations,
        timelineHeight,
        propertyPanelWidth,
      });
    }, 30000); // 30 segundos

    return () => clearInterval(timer);
  }, [shapes, duration, aspectRatio, backgroundType, backgroundValue, backgroundColor, cameraAnimations, timelineHeight, propertyPanelWidth]);

  // Tecla Space para play/pause
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      // Ignorar se estiver digitando em um input
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        togglePlayPause();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [togglePlayPause]);

  return (
    <div className="app">
      <Sidebar
        shapes={shapes}
        selectedShapeId={selectedShapeId}
        onSelectShape={setSelectedShapeId}
        onAddShape={addShape}
        onDeleteShape={deleteShape}
      />

      <div className="main-area">
        <div className="composition-bar">
          <div className="control-group">
            <label>Proporção</label>
            <select value={aspectRatio} onChange={(e) => setAspectRatio(e.target.value as any)}>
              <option value="16:9">16:9</option>
              <option value="9:16">9:16</option>
              <option value="1:1">1:1</option>
            </select>
          </div>

          <div className="control-group">
            <label>Background</label>
            <select value={backgroundType} onChange={(e) => setBackgroundType(e.target.value as any)}>
              <option value="color">Cor</option>
              <option value="image">Imagem</option>
              <option value="video">Vídeo</option>
            </select>
          </div>

          {backgroundType === 'color' && (
            <div className="control-group">
              <label>Cor</label>
              <input
                type="color"
                value={backgroundColor}
                onChange={(e) => setBackgroundColor(e.target.value)}
              />
            </div>
          )}

          {(backgroundType === 'image' || backgroundType === 'video') && (
            <div className="control-group wide">
              <label>URL</label>
              <input
                type="text"
                placeholder={backgroundType === 'image' ? 'https://...' : 'https://...mp4'}
                value={backgroundValue}
                onChange={(e) => setBackgroundValue(e.target.value)}
              />
            </div>
          )}

          <div className="control-group export-group">
            <label>Projeto</label>
            <div className="export-actions">
              <button onClick={exportProject}>Exportar JSON</button>
              <button onClick={() => fileInputRef.current?.click()}>Importar</button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                style={{ display: 'none' }}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) importProject(file);
                }}
              />
            </div>
          </div>

          <div className="control-group export-group">
            <label>Gerenciar Projetos</label>
            <ProjectManager
              onLoad={loadProjectData}
              currentProject={{
                version: 1,
                shapes,
                duration,
                aspectRatio,
                backgroundType,
                backgroundValue,
                backgroundColor,
                cameraAnimations,
                timelineHeight,
                propertyPanelWidth,
              }}
            />
          </div>

          <div className="control-group export-group">
            <label>Exportar vídeo (WebM)</label>
            <div className="export-actions">
              <button onClick={startRecording} disabled={isRecording}>
                {isRecording ? 'Gravando...' : 'Iniciar gravação'}
              </button>
              <button onClick={stopRecording} disabled={!isRecording}>
                Parar & Baixar
              </button>
            </div>
            <small style={{ color: '#888' }}>
              Grava direto do canvas via MediaRecorder (WebM). Converta para MP4 com ffmpeg se precisar.
            </small>
          </div>

          <div className="control-group export-group">
            <label>Posicionar selecionado</label>
            <div className="export-actions">
              <button onClick={() => alignSelectedShape('centerX')}>Centro X</button>
              <button onClick={() => alignSelectedShape('centerY')}>Centro Y</button>
              <button onClick={() => alignSelectedShape('left')}>Esquerda</button>
              <button onClick={() => alignSelectedShape('right')}>Direita</button>
              <button onClick={() => alignSelectedShape('top')}>Topo</button>
              <button onClick={() => alignSelectedShape('bottom')}>Base</button>
            </div>
          </div>
        </div>

        <Canvas
          shapes={shapes}
          selectedShapeId={selectedShapeId}
          currentTime={currentTime}
          onSelectShape={setSelectedShapeId}
        onUpdateShape={updateShapeProperty}
        width={canvasWidth}
        height={canvasHeight}
        cameraAnimations={cameraAnimations}
          backgroundType={backgroundType}
          backgroundValue={backgroundValue}
          backgroundColor={backgroundColor}
          onCanvasReady={(el) => (canvasElementRef.current = el)}
        />

        <Timeline
          shapes={shapes}
          currentTime={currentTime}
          duration={duration}
          isPlaying={isPlaying}
          onTimeChange={setCurrentTime}
          onPlayPause={togglePlayPause}
          onDurationChange={setDuration}
          onUpdateAnimation={updateAnimation}
          cameraAnimations={cameraAnimations}
          onUpdateCameraAnimation={updateCameraAnimation}
          onRemoveAnimation={removeAnimation}
          onRemoveCameraAnimation={removeCameraAnimation}
          height={timelineHeight}
          onHeightChange={setTimelineHeight}
          onSelectShape={setSelectedShapeId}
          selectedShapeId={selectedShapeId}
        />
      </div>

      {selectedShape && (
        <PropertyPanel
          shape={selectedShape}
          currentTime={currentTime}
          canvasWidth={canvasWidth}
          canvasHeight={canvasHeight}
          onUpdateProperty={(prop, value) => updateShapeProperty(selectedShape.id, prop, value)}
          onAddAnimation={(anim) => addAnimation(selectedShape.id, anim)}
          onUpdateAnimation={(animId, updates) => updateAnimation(selectedShape.id, animId, updates)}
          onRemoveAnimation={(animId) => removeAnimation(selectedShape.id, animId)}
          onAddCameraAnimation={addCameraAnimation}
          width={propertyPanelWidth}
          onWidthChange={setPropertyPanelWidth}
        />
      )}
    </div>
  );
}

export default App;
