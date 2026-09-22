import React, { useEffect, useState } from 'react';
import { Shape, Animation } from '../../App';
import { Plus, Play } from 'lucide-react';
import IconPicker from '../IconPicker/IconPicker';
import { ensureFont } from './FontLoader';
import './PropertyPanel.css';

interface PropertyPanelProps {
  shape: Shape;
  currentTime: number;
  canvasWidth: number;
  canvasHeight: number;
  onUpdateProperty: (prop: string, value: any) => void;
  onAddAnimation: (animation: Omit<Animation, 'id'>) => void;
  onUpdateAnimation: (animationId: string, updates: Partial<Animation>) => void;
  onRemoveAnimation: (animationId: string) => void;
}

const PropertyPanel: React.FC<PropertyPanelProps> = ({
  shape,
  currentTime,
  canvasWidth,
  canvasHeight,
  onUpdateProperty,
  onAddAnimation,
  onUpdateAnimation,
  onRemoveAnimation,
}) => {
  const [animProperty, setAnimProperty] = useState('x');
  const [animTo, setAnimTo] = useState(0);
  const [animDuration, setAnimDuration] = useState(1);
  const [animDelay, setAnimDelay] = useState(0);
  const [animEasing, setAnimEasing] = useState('linear');
  const [animStartTime, setAnimStartTime] = useState(0);

  const { properties } = shape;

  const NumberInput = ({ label, prop, min, max, step = 1 }: any) => (
    <div className="property-row">
      <label>{label}</label>
      <input
        type="number"
        value={properties[prop as keyof typeof properties] || 0}
        onChange={(e) => onUpdateProperty(prop, parseFloat(e.target.value))}
        min={min}
        max={max}
        step={step}
      />
    </div>
  );

  const ColorInput = ({ label, prop }: any) => {
    const [open, setOpen] = useState(false);
    const [temp, setTemp] = useState(properties[prop as keyof typeof properties] as string);
    const panelRef = React.useRef<HTMLDivElement | null>(null);

    useEffect(() => {
      setTemp(properties[prop as keyof typeof properties] as string);
    }, [properties, prop]);

    useEffect(() => {
      if (!open) return;
      const handleClick = (e: MouseEvent) => {
        if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
          setOpen(false);
        }
      };
      window.addEventListener('mousedown', handleClick);
      return () => window.removeEventListener('mousedown', handleClick);
    }, [open]);

    return (
      <div className="property-row color-popover">
        <label>{label}</label>
        <button className="color-toggle" onMouseDown={(e) => e.preventDefault()} onClick={() => setOpen(true)}>
          <span className="color-dot" style={{ background: properties[prop as keyof typeof properties] as string }} />
          <span>{properties[prop as keyof typeof properties]}</span>
        </button>
        {open && (
          <div className="color-panel" ref={panelRef}>
            <input
              type="color"
              value={temp}
              onChange={(e) => setTemp(e.target.value)}
              onMouseDown={(e) => e.stopPropagation()}
            />
            <div className="color-panel-actions">
              <button
                onClick={() => {
                  onUpdateProperty(prop, temp);
                  setOpen(false);
                }}
              >
                OK
              </button>
              <button onClick={() => setOpen(false)}>Fechar</button>
            </div>
          </div>
        )}
      </div>
    );
  };

  const handleAddAnimation = (label?: string) => {
    const currentValue = properties[animProperty as keyof typeof properties];

    onAddAnimation({
      property: animProperty,
      label: label || animProperty,
      from: currentValue,
      to: animTo,
      duration: animDuration,
      delay: animDelay,
      easing: animEasing,
      startTime: animStartTime,
    });
  };

  const presetAnimations: { label: string; apply: () => void }[] = [
    {
      label: 'Slide Up',
      apply: () =>
        onAddAnimation({
          property: 'y',
          label: 'Slide Up',
          from: canvasHeight + 200,
          to: properties.y,
          duration: 1,
          delay: 0,
          easing: 'easeOutCubic',
          startTime: 0,
        }),
    },
    {
      label: 'Slide Down',
      apply: () =>
        onAddAnimation({
          property: 'y',
          label: 'Slide Down',
          from: -200,
          to: properties.y,
          duration: 1,
          delay: 0,
          easing: 'easeOutCubic',
          startTime: 0,
        }),
    },
    {
      label: 'Slide Left',
      apply: () =>
        onAddAnimation({
          property: 'x',
          label: 'Slide Left',
          from: canvasWidth + 300,
          to: properties.x,
          duration: 1,
          delay: 0,
          easing: 'easeOutCubic',
          startTime: 0,
        }),
    },
    {
      label: 'Slide Right',
      apply: () =>
        onAddAnimation({
          property: 'x',
          label: 'Slide Right',
          from: -300,
          to: properties.x,
          duration: 1,
          delay: 0,
          easing: 'easeOutCubic',
          startTime: 0,
        }),
    },
    {
      label: 'Slide Out Up',
      apply: () =>
        onAddAnimation({
          property: 'y',
          label: 'Slide Out Up',
          from: properties.y,
          to: -200,
          duration: 0.8,
          delay: 0,
          easing: 'easeInCubic',
          startTime: 0.5,
        }),
    },
    {
      label: 'Slide Out Down',
      apply: () =>
        onAddAnimation({
          property: 'y',
          label: 'Slide Out Down',
          from: properties.y,
          to: canvasHeight + 200,
          duration: 0.8,
          delay: 0,
          easing: 'easeInCubic',
          startTime: 0.5,
        }),
    },
    {
      label: 'Slide Out Left',
      apply: () =>
        onAddAnimation({
          property: 'x',
          label: 'Slide Out Left',
          from: properties.x,
          to: -300,
          duration: 0.8,
          delay: 0,
          easing: 'easeInCubic',
          startTime: 0.5,
        }),
    },
    {
      label: 'Slide Out Right',
      apply: () =>
        onAddAnimation({
          property: 'x',
          label: 'Slide Out Right',
          from: properties.x,
          to: canvasWidth + 300,
          duration: 0.8,
          delay: 0,
          easing: 'easeInCubic',
          startTime: 0.5,
        }),
    },
    {
      label: 'Zoom In',
      apply: () => {
        onAddAnimation({
          property: 'scaleX',
          label: 'Zoom In',
          from: 0.2,
          to: properties.scaleX,
          duration: 0.8,
          delay: 0,
          easing: 'easeOutCubic',
          startTime: 0,
        });
        onAddAnimation({
          property: 'scaleY',
          label: 'Zoom In',
          from: 0.2,
          to: properties.scaleY,
          duration: 0.8,
          delay: 0,
          easing: 'easeOutCubic',
          startTime: 0,
        });
      },
    },
    {
      label: 'Zoom Out',
      apply: () => {
        onAddAnimation({
          property: 'scaleX',
          label: 'Zoom Out',
          from: properties.scaleX * 1.4,
          to: properties.scaleX,
          duration: 0.8,
          delay: 0,
          easing: 'easeOutCubic',
          startTime: 0,
        });
        onAddAnimation({
          property: 'scaleY',
          label: 'Zoom Out',
          from: properties.scaleY * 1.4,
          to: properties.scaleY,
          duration: 0.8,
          delay: 0,
          easing: 'easeOutCubic',
          startTime: 0,
        });
      },
    },
    {
      label: 'Fade Out',
      apply: () =>
        onAddAnimation({
          property: 'opacity',
          label: 'Fade Out',
          from: properties.opacity,
          to: 0,
          duration: 0.6,
          delay: 0,
          easing: 'easeInOutQuad',
          startTime: 0.5,
        }),
    },
  ];

  return (
    <div className="property-panel">
      <h2>{shape.name}</h2>

      <div className="property-section">
        <h3>🎯 Posição & Tamanho</h3>
        <NumberInput label="X" prop="x" min={-1000} max={2000} />
        <NumberInput label="Y" prop="y" min={-1000} max={2000} />

        {shape.type === 'rect' && (
          <>
            <NumberInput label="Largura" prop="width" min={0} max={1000} />
            <NumberInput label="Altura" prop="height" min={0} max={1000} />
            <NumberInput label="Raio" prop="radius" min={0} max={200} />
          </>
        )}

        {shape.type === 'circle' && <NumberInput label="Tamanho" prop="size" min={0} max={500} />}
        {shape.type === 'icon' && <NumberInput label="Tamanho" prop="size" min={0} max={500} />}

        {shape.type === 'text' && (
          <>
            <div className="property-row">
              <label>Texto</label>
              <input
                type="text"
                value={properties.text || ''}
                onChange={(e) => onUpdateProperty('text', e.target.value)}
              />
            </div>
            <NumberInput label="Fonte" prop="fontSize" min={10} max={200} />
            <div className="property-row">
              <label>Família</label>
              <select
                value={properties.fontFamily || 'Inter'}
                onChange={(e) => onUpdateProperty('fontFamily', e.target.value)}
              >
                {['Inter', 'Poppins', 'Playfair Display', 'Space Mono', 'Roboto'].map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>
            <div className="property-row">
              <label>Fonte externa (URL CSS)</label>
              <input
                type="text"
                placeholder="https://fonts.googleapis.com/css2?family=..."
                onChange={(e) => ensureFont(e.target.value)}
              />
            </div>
          </>
        )}

        {shape.type === 'icon' && (
          <div className="property-row">
            <label>Ícone</label>
            <IconPicker
              value={properties.iconName || ''}
              onChange={(key, name) => {
                onUpdateProperty('iconName', name || '');
                onUpdateProperty('iconUrl', key);
              }}
            />
          </div>
        )}
      </div>

      <div className="property-section">
        <h3>🎨 Visual</h3>
        <ColorInput label="Preenchimento" prop="fill" />
        <ColorInput label="Borda" prop="stroke" />
        <NumberInput label="Espessura Borda" prop="strokeWidth" min={0} max={20} />
        <NumberInput label="Opacidade" prop="opacity" min={0} max={1} step={0.1} />
        <div className="property-row color-picker-row">
          <label>Cor Rápida</label>
          <div className="color-swatches">
            {['#e13238', '#00aaff', '#ffd166', '#06d6a0', '#fff', '#000'].map((c) => (
              <button
                key={c}
                className="swatch"
                style={{ background: c }}
                onClick={() => onUpdateProperty('fill', c)}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="property-section">
        <h3>🔄 Transformações</h3>
        <NumberInput label="Rotação" prop="rotation" min={-360} max={360} />
        <NumberInput label="Escala X" prop="scaleX" min={0} max={5} step={0.1} />
        <NumberInput label="Escala Y" prop="scaleY" min={0} max={5} step={0.1} />
        <NumberInput label="Inclinação X" prop="skewX" min={-90} max={90} />
        <NumberInput label="Inclinação Y" prop="skewY" min={-90} max={90} />
      </div>

      <div className="property-section">
        <h3>✨ Efeitos</h3>
        <ColorInput label="Cor Sombra" prop="shadowColor" />
        <NumberInput label="Desfoque Sombra" prop="shadowBlur" min={0} max={50} />
        <NumberInput label="Offset X Sombra" prop="shadowOffsetX" min={-50} max={50} />
        <NumberInput label="Offset Y Sombra" prop="shadowOffsetY" min={-50} max={50} />
        <NumberInput label="Desfoque" prop="blur" min={0} max={20} />
      </div>

      <div className="property-section animation-section">
        <h3>🎬 Adicionar Animação</h3>

        <div className="property-row">
          <label>Propriedade</label>
          <select value={animProperty} onChange={(e) => setAnimProperty(e.target.value)}>
            <option value="x">X</option>
            <option value="y">Y</option>
            <option value="rotation">Rotação</option>
            <option value="scaleX">Escala X</option>
            <option value="scaleY">Escala Y</option>
            <option value="opacity">Opacidade</option>
            {shape.type === 'rect' && <option value="width">Largura</option>}
            {shape.type === 'rect' && <option value="height">Altura</option>}
            {shape.type === 'circle' && <option value="size">Tamanho</option>}
            {shape.type === 'icon' && <option value="size">Tamanho</option>}
          </select>
        </div>

        <div className="property-row">
          <label>Valor Final</label>
          <input
            type="number"
            value={animTo}
            onChange={(e) => setAnimTo(parseFloat(e.target.value))}
            step={0.1}
          />
        </div>

        <div className="property-row">
          <label>Duração (s)</label>
          <input
            type="number"
            value={animDuration}
            onChange={(e) => setAnimDuration(parseFloat(e.target.value))}
            min={0.1}
            max={10}
            step={0.1}
          />
        </div>

        <div className="property-row">
          <label>Atraso (s)</label>
          <input
            type="number"
            value={animDelay}
            onChange={(e) => setAnimDelay(parseFloat(e.target.value))}
            min={0}
            max={10}
            step={0.1}
          />
        </div>

        <div className="property-row">
          <label>Tempo Início (s)</label>
          <input
            type="number"
            value={animStartTime}
            onChange={(e) => setAnimStartTime(parseFloat(e.target.value))}
            min={0}
            max={100}
            step={0.1}
          />
        </div>

        <div className="property-row">
          <label>Easing</label>
          <select value={animEasing} onChange={(e) => setAnimEasing(e.target.value)}>
            <option value="linear">Linear</option>
            <option value="easeInQuad">Ease In Quad</option>
            <option value="easeOutQuad">Ease Out Quad</option>
            <option value="easeInOutQuad">Ease In Out Quad</option>
            <option value="easeInCubic">Ease In Cubic</option>
            <option value="easeOutCubic">Ease Out Cubic</option>
            <option value="easeInOutCubic">Ease In Out Cubic</option>
          </select>
        </div>

        <button className="add-animation-btn" onClick={handleAddAnimation}>
          <Plus size={16} /> Adicionar Animação
        </button>
        <button
          className="add-animation-btn ghost"
          onClick={() =>
            onAddAnimation({
              property: animProperty,
              label: animProperty,
              from: properties[animProperty as keyof typeof properties],
              to: animTo,
              duration: animDuration,
              delay: animDelay,
              easing: animEasing,
              startTime: currentTime,
            })
          }
        >
          <Plus size={16} /> Keyframe @ {currentTime.toFixed(2)}s
        </button>

        <div className="presets-list">
          <h4>Presets rápidos</h4>
          <div className="preset-buttons">
            {presetAnimations.map((preset) => (
              <button key={preset.label} className="preset-btn" onClick={preset.apply}>
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {shape.animations.length > 0 && (
          <div className="animations-list">
            <h4>Animações / Keyframes</h4>
            {shape.animations.map((anim) => (
              <div key={anim.id} className="animation-item">
                <div className="anim-main">
                  <Play size={12} />
                  <span>
                    {(anim.label || anim.property)}: {anim.from} &rarr; {anim.to}
                  </span>
                </div>
                <div className="anim-edit-row">
                  <label>Início</label>
                  <input
                    type="number"
                    value={anim.startTime}
                    min={0}
                    step={0.1}
                    onChange={(e) =>
                      onUpdateAnimation(anim.id, { startTime: parseFloat(e.target.value) || 0 })
                    }
                  />
                  <label>Duração</label>
                  <input
                    type="number"
                    value={anim.duration}
                    min={0}
                    step={0.1}
                    onChange={(e) =>
                      onUpdateAnimation(anim.id, { duration: parseFloat(e.target.value) || 0 })
                    }
                  />
                  <button
                    className="mini-btn"
                    onClick={() => onUpdateAnimation(anim.id, { startTime: currentTime })}
                  >
                    @tempo
                  </button>
                  <button className="mini-btn danger" onClick={() => onRemoveAnimation(anim.id)}>
                    Remover
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PropertyPanel;
