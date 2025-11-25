import React, { useRef, useEffect, useState, useMemo } from 'react';
import { Shape, ShapeProperties, Animation } from '../../App';
import { getAnimatedProperties, applyEasing } from '../../utils/animationEngine';
import * as solidIcons from '@fortawesome/free-solid-svg-icons';
import * as regularIcons from '@fortawesome/free-regular-svg-icons';
import * as brandIcons from '@fortawesome/free-brands-svg-icons';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import './Canvas.css';

type AnyIcon = IconDefinition & { icon: any };

const ICON_COLLECTION: Record<string, AnyIcon> = {
  ...solidIcons,
  ...regularIcons,
  ...brandIcons,
};

const iconPathCache = new Map<string, Path2D[]>();
const imageCache = new Map<string, HTMLImageElement>();

const isIconDefinition = (icon: unknown): icon is AnyIcon =>
  Boolean(icon) && typeof icon === 'object' && 'iconName' in (icon as AnyIcon) && 'icon' in (icon as AnyIcon);

const ICON_BY_KEY = new Map<string, IconDefinition>();
const ICON_BY_NAME = new Map<string, IconDefinition>();

Object.entries(ICON_COLLECTION).forEach(([key, icon]) => {
  if (!isIconDefinition(icon)) return;
  ICON_BY_KEY.set(key, icon);
  ICON_BY_NAME.set(icon.iconName, icon);
});

const normalizeIconExportKey = (iconName: string) =>
  iconName.startsWith('fa')
    ? iconName
    : `fa${iconName.replace(/(^|-)(\w)/g, (_, __, char) => char.toUpperCase())}`;

interface CanvasProps {
  shapes: Shape[];
  selectedShapeId: string | null;
  currentTime: number;
  width: number;
  height: number;
  cameraAnimations: Animation[];
  backgroundType: 'color' | 'image' | 'video';
  backgroundValue: string;
  backgroundColor: string;
  onSelectShape: (id: string) => void;
  onUpdateShape: (id: string, prop: string, value: any) => void;
  onCanvasReady?: (canvas: HTMLCanvasElement | null) => void;
}

const Canvas: React.FC<CanvasProps> = ({
  shapes,
  selectedShapeId,
  currentTime,
  width,
  height,
  cameraAnimations,
  backgroundType,
  backgroundValue,
  backgroundColor,
  onSelectShape,
  onUpdateShape,
  onCanvasReady,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const gridCacheRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const animationFrameRef = useRef<number>();
  const [renderTick, setRenderTick] = useState(0);
  const [scale, setScale] = useState(1);

  // Inicializar contexto uma vez com otimizações
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', {
      alpha: true,
      desynchronized: true, // Permite renderização assíncrona (melhor performance)
      willReadFrequently: false // Otimiza para escrita
    });

    if (ctx) {
      // Otimizações de renderização
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctxRef.current = ctx;
    }
  }, []);

  // Calcular escala para caber no container
  useEffect(() => {
    const updateScale = () => {
      const container = containerRef.current;
      if (!container) return;

      // Considerar padding do container (10px de cada lado = 20px total)
      const padding = 20;
      const containerWidth = container.clientWidth - padding;
      const containerHeight = container.clientHeight - padding;

      // Calcular escala para caber mantendo aspect ratio
      const scaleX = containerWidth / width;
      const scaleY = containerHeight / height;
      const newScale = Math.min(scaleX, scaleY, 1); // Máximo de 1 (100%)

      setScale(newScale);
    };

    updateScale();

    // Atualizar quando a janela redimensionar
    window.addEventListener('resize', updateScale);

    // Observer para detectar mudanças no tamanho do container
    const resizeObserver = new ResizeObserver(updateScale);
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    // Pequeno delay para garantir que o layout está pronto
    const timer = setTimeout(updateScale, 100);

    return () => {
      window.removeEventListener('resize', updateScale);
      resizeObserver.disconnect();
      clearTimeout(timer);
    };
  }, [width, height]);

  // Cachear grid para não redesenhar toda vez
  useEffect(() => {
    if (!gridCacheRef.current || gridCacheRef.current.width !== width || gridCacheRef.current.height !== height) {
      const gridCanvas = document.createElement('canvas');
      gridCanvas.width = width;
      gridCanvas.height = height;
      const gridCtx = gridCanvas.getContext('2d');

      if (gridCtx) {
        gridCtx.strokeStyle = '#2a2a2a';
        gridCtx.lineWidth = 1;

        for (let x = 0; x <= width; x += 50) {
          gridCtx.beginPath();
          gridCtx.moveTo(x, 0);
          gridCtx.lineTo(x, height);
          gridCtx.stroke();
        }

        for (let y = 0; y <= height; y += 50) {
          gridCtx.beginPath();
          gridCtx.moveTo(0, y);
          gridCtx.lineTo(width, y);
          gridCtx.stroke();
        }
      }

      gridCacheRef.current = gridCanvas;
    }
  }, [width, height]);

  useEffect(() => {
    onCanvasReady?.(canvasRef.current);
    return () => onCanvasReady?.(null);
  }, [onCanvasReady]);

  const cameraState = useMemo(() => getAnimatedCamera(currentTime), [cameraAnimations, currentTime]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = ctxRef.current;
    if (!canvas || !ctx) return;

    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }

    animationFrameRef.current = requestAnimationFrame(() => {
      const camera = getAnimatedCamera(currentTime);

      // Passo 1: Preencher TODA a tela com background (sem transformações)
      ctx.fillStyle = backgroundType === 'color' ? backgroundColor : '#111111';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.save();

      // Passo 2: Aplicar transformações de câmera
      if (camera.zoom !== 1) {
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.scale(camera.zoom, camera.zoom);
        ctx.translate(-canvas.width / 2, -canvas.height / 2);
      }

      ctx.translate(-camera.x, -camera.y);

      // Passo 3: Desenhar background MASSIVO no mundo transformado (cobre área de objetos fora)
      const bgMultiplier = 100;
      const bgX = -width * bgMultiplier;
      const bgY = -height * bgMultiplier;
      const bgW = width * (bgMultiplier * 2);
      const bgH = height * (bgMultiplier * 2);

      ctx.fillStyle = backgroundType === 'color' ? backgroundColor : '#111111';
      ctx.fillRect(bgX, bgY, bgW, bgH);

      // Passo 4: Desenhar grid (no mundo transformado)
      if (gridCacheRef.current) {
        ctx.drawImage(gridCacheRef.current, 0, 0);
      }

      // Passo 5: Desenhar shapes (no mundo transformado)
      shapes.forEach((shape) => {
        const animatedProps = getAnimatedProperties(shape, currentTime);
        const firstEntry = getFirstEntryStart(shape);
        if (firstEntry !== null && currentTime < firstEntry) return;
        if (shape.type === 'icon' && !animatedProps.iconName) return;
        drawShape(ctx, shape, animatedProps, shape.id === selectedShapeId);
      });

      ctx.restore();
    });

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [shapes, selectedShapeId, currentTime, width, height, cameraAnimations, renderTick, backgroundType, backgroundColor]);

  const drawGrid = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    ctx.strokeStyle = '#2a2a2a';
    ctx.lineWidth = 1;

    for (let x = 0; x <= width; x += 50) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }

    for (let y = 0; y <= height; y += 50) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
  };

  const getFirstAnimationStart = (shape: Shape) => {
    if (shape.animations.length === 0) return 0;
    return Math.min(...shape.animations.map((a) => a.startTime + a.delay));
  };

  const getFirstEntryStart = (shape: Shape) => {
    const entries = shape.animations.filter((a) => a.phase !== 'out');
    if (entries.length === 0) return null;
    return Math.min(...entries.map((a) => a.startTime + a.delay));
  };

  const bgTransform = useMemo(() => {
    const cam = cameraState;
    const bgMultiplier = 100; // Mesmo multiplicador do canvas
    return {
      position: 'absolute',
      transformOrigin: 'top left',
      transform: `translate(${-cam.x}px, ${-cam.y}px) scale(${cam.zoom})`,
      width: width * (bgMultiplier * 2),
      height: height * (bgMultiplier * 2),
      left: -width * bgMultiplier,
      top: -height * bgMultiplier,
    } as React.CSSProperties;
  }, [cameraState, width, height]);

  const toWorldCoords = (x: number, y: number) => {
    let wx = x;
    let wy = y;
    if (cameraState.zoom !== 1) {
      wx = (x - width / 2) / cameraState.zoom + width / 2;
      wy = (y - height / 2) / cameraState.zoom + height / 2;
    }
    wx += cameraState.x;
    wy += cameraState.y;
    return { x: wx, y: wy };
  };

  function getAnimatedCamera(time: number) {
    const base: { x: number; y: number; zoom: number } = { x: 0, y: 0, zoom: 1 };

    cameraAnimations.forEach((anim) => {
      const animStart = anim.startTime + anim.delay;
      const animEnd = animStart + anim.duration;

      if (time >= animStart && time <= animEnd) {
        const progress = (time - animStart) / anim.duration;
        const easedProgress = applyEasing(progress, anim.easing);

        if (typeof anim.from === 'number' && typeof anim.to === 'number') {
          (base as any)[anim.property] = anim.from + (anim.to - anim.from) * easedProgress;
        }
      } else if (time > animEnd) {
        (base as any)[anim.property] = anim.to;
      }
    });

    return base;
  }

  const drawShape = (
    ctx: CanvasRenderingContext2D,
    shape: Shape,
    props: ShapeProperties,
    isSelected: boolean,
  ) => {
    ctx.save();
    ctx.setLineDash([]);

    ctx.translate(props.x, props.y);
    ctx.rotate((props.rotation * Math.PI) / 180);
    ctx.scale(props.scaleX, props.scaleY);

    ctx.globalAlpha = props.opacity;
    if (props.blur > 0) ctx.filter = `blur(${props.blur}px)`;

    if (props.shadowBlur > 0) {
      ctx.shadowColor = props.shadowColor;
      ctx.shadowBlur = props.shadowBlur;
      ctx.shadowOffsetX = props.shadowOffsetX;
      ctx.shadowOffsetY = props.shadowOffsetY;
    }

    switch (shape.type) {
      case 'rect':
        drawRect(ctx, props);
        break;
      case 'circle':
        drawCircle(ctx, props);
        break;
      case 'text':
        drawText(ctx, props);
        break;
      case 'line':
        drawLine(ctx, props);
        break;
      case 'icon':
        drawIcon(ctx, props);
        break;
      case 'image':
        drawImage(ctx, props);
        break;
    }

    ctx.restore();
  };

  const drawRect = (ctx: CanvasRenderingContext2D, props: ShapeProperties) => {
    const x = -(props.width || 0) / 2;
    const y = -(props.height || 0) / 2;
    const w = props.width || 0;
    const h = props.height || 0;
    const r = props.radius || 0;

    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();

    ctx.fillStyle = props.fill;
    ctx.fill();

    if (props.strokeWidth > 0) {
      ctx.strokeStyle = props.stroke;
      ctx.lineWidth = props.strokeWidth;
      ctx.stroke();
    }
  };

  const drawCircle = (ctx: CanvasRenderingContext2D, props: ShapeProperties) => {
    const radius = (props.size || 0) / 2;

    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);

    ctx.fillStyle = props.fill;
    ctx.fill();

    if (props.strokeWidth > 0) {
      ctx.strokeStyle = props.stroke;
      ctx.lineWidth = props.strokeWidth;
      ctx.stroke();
    }
  };

  const drawText = (ctx: CanvasRenderingContext2D, props: ShapeProperties) => {
    ctx.font = `${props.fontSize}px ${props.fontFamily || 'Inter'}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = props.fill;
    ctx.fillText(props.text || '', 0, 0);

    if (props.strokeWidth > 0) {
      ctx.strokeStyle = props.stroke;
      ctx.lineWidth = props.strokeWidth;
      ctx.strokeText(props.text || '', 0, 0);
    }
  };

  const drawLine = (ctx: CanvasRenderingContext2D, props: ShapeProperties) => {
    if (!props.points || props.points.length < 2) return;

    ctx.beginPath();
    ctx.moveTo(props.points[0][0], props.points[0][1]);

    for (let i = 1; i < props.points.length; i++) {
      ctx.lineTo(props.points[i][0], props.points[i][1]);
    }

    ctx.strokeStyle = props.stroke || props.fill;
    ctx.lineWidth = props.strokeWidth || 2;
    ctx.stroke();
  };

  const drawImage = (ctx: CanvasRenderingContext2D, props: ShapeProperties) => {
    if (!props.imageSrc) return;
    const src = props.imageSrc;
    let img = imageCache.get(src);
    if (!img) {
      img = new Image();
      img.src = src;
      imageCache.set(src, img);
      img.onload = () => setRenderTick((n) => n + 1);
      return;
    }
    if (!img.complete) return;

    const w = props.width || img.width || 200;
    const h = props.height || img.height || 200;
    ctx.drawImage(img, -w / 2, -h / 2, w, h);
  };

  const getIconDefinition = (iconName: string): IconDefinition | null => {
    if (!iconName) return null;

    const directByName = ICON_BY_NAME.get(iconName);
    if (directByName) return directByName;

    const normalizedKey = normalizeIconExportKey(iconName);
    const byKey = ICON_BY_KEY.get(normalizedKey) || ICON_BY_KEY.get(iconName);
    if (byKey) return byKey;

    return solidIcons.faStar;
  };

  const drawIcon = (ctx: CanvasRenderingContext2D, props: ShapeProperties) => {
    if (!props.iconName) return;
    const definition = getIconDefinition(props.iconName);
    if (!definition) return;
    const [w, h, , , svgPathData] = definition.icon;

    // Manter aspect ratio - não distorcer o ícone
    const targetSize = props.size || 120;
    const iconAspect = w / h;

    // Calcular scale uniforme baseado no maior lado
    const uniformScale = targetSize / Math.max(w, h);

    const cacheKey = definition.iconName;
    let cached = iconPathCache.get(cacheKey);
    if (!cached) {
      const pathList = Array.isArray(svgPathData) ? svgPathData : [svgPathData];
      cached = pathList.map((d) => new Path2D(d));
      iconPathCache.set(cacheKey, cached);
    }

    // Aplicar scale uniforme para manter proporções
    ctx.scale(uniformScale, uniformScale);
    ctx.translate(-w / 2, -h / 2);
    ctx.fillStyle = props.fill;
    ctx.strokeStyle = props.stroke || props.fill;
    ctx.lineWidth = (props.strokeWidth || 0) / uniformScale;

    cached.forEach((path) => {
      if (props.fill !== 'transparent') ctx.fill(path);
      if ((props.strokeWidth || 0) > 0) ctx.stroke(path);
    });
  };

  const getShapeBounds = (type: string, props: ShapeProperties) => {
    switch (type) {
      case 'rect':
        return { x: 0, y: 0, width: props.width || 0, height: props.height || 0 };
      case 'circle': {
        const size = props.size || 0;
        return { x: 0, y: 0, width: size, height: size };
      }
      case 'icon': {
        const size = props.size || 0;
        return { x: 0, y: 0, width: size, height: size };
      }
      case 'image': {
        const w = props.width || 0;
        const h = props.height || 0;
        return { x: 0, y: 0, width: w, height: h };
      }
      case 'text':
        return { x: 0, y: 0, width: 200, height: props.fontSize || 48 };
      default:
        return { x: 0, y: 0, width: 100, height: 100 };
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    // Ajustar coordenadas para a escala do canvas
    const rawX = (e.clientX - rect.left) / scale;
    const rawY = (e.clientY - rect.top) / scale;
    const { x, y } = toWorldCoords(rawX, rawY);

    for (let i = shapes.length - 1; i >= 0; i--) {
      const shape = shapes[i];
      const props = shape.properties;

      if (isPointInShape(x, y, shape, props)) {
        setIsDragging(shape.id);
        setDragOffset({ x: x - props.x, y: y - props.y });
        onSelectShape(shape.id);
        return;
      }
    }
  };

  const handleMouseMove = React.useCallback((e: React.MouseEvent) => {
    if (!isDragging) return;

    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    // Ajustar coordenadas para a escala do canvas
    const rawX = (e.clientX - rect.left) / scale;
    const rawY = (e.clientY - rect.top) / scale;
    const { x, y } = toWorldCoords(rawX, rawY);

    const newX = Math.round(x - dragOffset.x);
    const newY = Math.round(y - dragOffset.y);

    onUpdateShape(isDragging, 'x', newX);
    onUpdateShape(isDragging, 'y', newY);
  }, [isDragging, dragOffset, onUpdateShape, scale, toWorldCoords]);

  const handleMouseUp = () => {
    setIsDragging(null);
  };

  const isPointInShape = (x: number, y: number, shape: Shape, props: ShapeProperties): boolean => {
    const dx = x - props.x;
    const dy = y - props.y;

    switch (shape.type) {
      case 'rect': {
        const w = (props.width || 0) / 2;
        const h = (props.height || 0) / 2;
        return Math.abs(dx) < w && Math.abs(dy) < h;
      }
      case 'circle': {
        const r = (props.size || 0) / 2;
        return Math.sqrt(dx * dx + dy * dy) < r;
      }
      case 'icon': {
        const half = (props.size || 0) / 2;
        return Math.abs(dx) < half && Math.abs(dy) < half;
      }
      case 'image': {
        const w = (props.width || 0) / 2;
        const h = (props.height || 0) / 2;
        return Math.abs(dx) < w && Math.abs(dy) < h;
      }
      default:
        return Math.abs(dx) < 50 && Math.abs(dy) < 50;
    }
  };

  return (
    <div className="canvas-container" ref={containerRef}>
      <div
        className="canvas-stage"
        style={{
          width,
          height,
          backgroundColor: backgroundType === 'color' ? backgroundColor : '#111',
          transform: `scale(${scale})`,
          transformOrigin: 'center center',
        }}
      >
        <div className="canvas-bg-wrapper" style={bgTransform}>
          {backgroundType === 'image' && backgroundValue && (
            <div
              className="canvas-bg image"
              style={{
                backgroundImage: `url(${backgroundValue})`,
                backgroundRepeat: 'repeat',
                backgroundSize: 'cover',
              }}
            />
          )}
          {backgroundType === 'video' && backgroundValue && (
            <video
              className="canvas-bg video"
              src={backgroundValue}
              autoPlay
              loop
              muted
              playsInline
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          )}
        </div>
        <canvas
          ref={canvasRef}
          width={width}
          height={height}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        />
      </div>
    </div>
  );
};

export default Canvas;
