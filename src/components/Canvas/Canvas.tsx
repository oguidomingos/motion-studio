import React, { useRef, useEffect, useState } from 'react';
import { Shape, ShapeProperties } from '../../App';
import {
  faStar,
  faHeart,
  faPlay,
  faArrowRight,
  faBolt,
  faCircle as faCircleIcon,
  faSquare,
  faCamera,
  faCloud,
  faCheck,
  faXmark,
  faBell,
  faMusic,
  faUser,
  faEnvelope,
  faGlobe,
  faThumbsUp,
  faFlag,
  faSun,
  faMoon,
  faCar,
  faGift,
  faLocationDot,
  faLightbulb,
  faChartBar,
  faFacebook,
  faGithub,
  faGoogle,
  faLinkedin,
  faTwitter,
  faYoutube,
} from '@fortawesome/free-solid-svg-icons';
import {
  faFacebook as faFacebookBrand,
  faGithub as faGithubBrand,
  faGoogle as faGoogleBrand,
  faLinkedin as faLinkedinBrand,
  faTwitter as faTwitterBrand,
  faYoutube as faYoutubeBrand,
} from '@fortawesome/free-brands-svg-icons';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import './Canvas.css';

interface CanvasProps {
  shapes: Shape[];
  selectedShapeId: string | null;
  currentTime: number;
  width: number;
  height: number;
  backgroundType: 'color' | 'image' | 'video';
  backgroundValue: string;
  backgroundColor: string;
  onSelectShape: (id: string) => void;
  onUpdateShape: (id: string, prop: string, value: any) => void;
}

const Canvas: React.FC<CanvasProps> = ({
  shapes,
  selectedShapeId,
  currentTime,
  width,
  height,
  backgroundType,
  backgroundValue,
  backgroundColor,
  onSelectShape,
  onUpdateShape,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDragging, setIsDragging] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawGrid(ctx, canvas.width, canvas.height);

    shapes.forEach((shape) => {
      const animatedProps = getAnimatedProperties(shape, currentTime);
      const firstStart = getFirstAnimationStart(shape);
      if (shape.animations.length > 0 && currentTime < firstStart) return;
      if (shape.type === 'icon' && !animatedProps.iconName) return;
      drawShape(ctx, shape, animatedProps, shape.id === selectedShapeId);
    });
  }, [shapes, selectedShapeId, currentTime, width, height]);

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

  const getAnimatedProperties = (shape: Shape, time: number): ShapeProperties => {
    const props = { ...shape.properties };

    shape.animations.forEach((anim) => {
      const animStart = anim.startTime + anim.delay;
      const animEnd = animStart + anim.duration;

      if (time >= animStart && time <= animEnd) {
        const progress = (time - animStart) / anim.duration;
        const easedProgress = applyEasing(progress, anim.easing);

        if (typeof anim.from === 'number' && typeof anim.to === 'number') {
          props[anim.property as keyof ShapeProperties] = anim.from + (anim.to - anim.from) * easedProgress;
        }
      } else if (time > animEnd) {
        props[anim.property as keyof ShapeProperties] = anim.to;
      }
    });

    return props;
  };

  const getFirstAnimationStart = (shape: Shape) => {
    if (shape.animations.length === 0) return 0;
    return Math.min(...shape.animations.map((a) => a.startTime + a.delay));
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

  const drawIcon = (ctx: CanvasRenderingContext2D, props: ShapeProperties) => {
    if (!props.iconName) return;
    const definition = iconMap[props.iconName] || iconMap['star'];
    if (!definition) return;
    const [w, h, , , svgPathData] = definition.icon;
    const paths = Array.isArray(svgPathData) ? svgPathData : [svgPathData];
    const scale = (props.size || 120) / Math.max(w, h);
    ctx.scale(scale, scale);
    ctx.translate(-w / 2, -h / 2);
    ctx.fillStyle = props.fill;
    ctx.strokeStyle = props.stroke || props.fill;
    ctx.lineWidth = (props.strokeWidth || 0) / scale;

    paths.forEach((d) => {
      const path = new Path2D(d);
      if (props.fill !== 'transparent') ctx.fill(path);
      if ((props.strokeWidth || 0) > 0) ctx.stroke(path);
    });
  };

  const iconMap: Record<string, IconDefinition> = {
    'star': faStar,
    'heart': faHeart,
    'play': faPlay,
    'arrow-right': faArrowRight,
    'bolt': faBolt,
    'circle': faCircleIcon,
    'square': faSquare,
    'camera': faCamera,
    'cloud': faCloud,
    'check': faCheck,
    'xmark': faXmark,
    'bell': faBell,
    'music': faMusic,
    'user': faUser,
    'envelope': faEnvelope,
    'globe': faGlobe,
    'thumbs-up': faThumbsUp,
    'flag': faFlag,
    'sun': faSun,
    'moon': faMoon,
    'car': faCar,
    'gift': faGift,
    'location-dot': faLocationDot,
    'lightbulb': faLightbulb,
    'chart-bar': faChartBar,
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
      case 'text':
        return { x: 0, y: 0, width: 200, height: props.fontSize || 48 };
      default:
        return { x: 0, y: 0, width: 100, height: 100 };
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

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

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;

    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    onUpdateShape(isDragging, 'x', x - dragOffset.x);
    onUpdateShape(isDragging, 'y', y - dragOffset.y);
  };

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
      default:
        return Math.abs(dx) < 50 && Math.abs(dy) < 50;
    }
  };

  return (
    <div className="canvas-container">
      <div
        className="canvas-stage"
        style={{
          width,
          height,
          backgroundColor: backgroundType === 'color' ? backgroundColor : '#111',
        }}
      >
        {backgroundType === 'image' && backgroundValue && (
          <div
            className="canvas-bg image"
            style={{ backgroundImage: `url(${backgroundValue})` }}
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
          />
        )}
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
