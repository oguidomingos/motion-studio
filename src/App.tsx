import React, { useMemo, useState, useRef } from 'react';
import Sidebar from './components/Sidebar/Sidebar';
import Canvas from './components/Canvas/Canvas';
import PropertyPanel from './components/PropertyPanel/PropertyPanel';
import Timeline from './components/Timeline/Timeline';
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
      image: { width: 200, height: 200 },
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
              animations: [...shape.animations, { ...animation, id: `anim-${Date.now()}` }],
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
            <label>Posicionar selecionado</label>
            <div className="export-actions">
              <button onClick={() => selectedShape && updateShapeProperty(selectedShape.id, 'x', canvasWidth / 2)}>
                Centro X
              </button>
              <button onClick={() => selectedShape && updateShapeProperty(selectedShape.id, 'y', canvasHeight / 2)}>
                Centro Y
              </button>
              <button onClick={() => selectedShape && updateShapeProperty(selectedShape.id, 'x', canvasWidth * 0.25)}>
                Esquerda
              </button>
              <button onClick={() => selectedShape && updateShapeProperty(selectedShape.id, 'x', canvasWidth * 0.75)}>
                Direita
              </button>
              <button onClick={() => selectedShape && updateShapeProperty(selectedShape.id, 'y', canvasHeight * 0.25)}>
                Topo
              </button>
              <button onClick={() => selectedShape && updateShapeProperty(selectedShape.id, 'y', canvasHeight * 0.75)}>
                Base
              </button>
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
          backgroundType={backgroundType}
          backgroundValue={backgroundValue}
          backgroundColor={backgroundColor}
        />

        <Timeline
          shapes={shapes}
          currentTime={currentTime}
          duration={duration}
          isPlaying={isPlaying}
          onTimeChange={setCurrentTime}
          onPlayPause={() => setIsPlaying((prev) => !prev)}
          onDurationChange={setDuration}
          onUpdateAnimation={updateAnimation}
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
        />
      )}
    </div>
  );
}

export default App;
