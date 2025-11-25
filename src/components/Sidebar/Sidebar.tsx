import React from 'react';
import { Shape } from '../../App';
import { Square, Circle, Type, Minus, Trash2, Image, Shapes } from 'lucide-react';
import './Sidebar.css';

interface SidebarProps {
  shapes: Shape[];
  selectedShapeId: string | null;
  onSelectShape: (id: string) => void;
  onAddShape: (type: Shape['type']) => void;
  onDeleteShape: (id: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  shapes,
  selectedShapeId,
  onSelectShape,
  onAddShape,
  onDeleteShape,
}) => {
  const shapeIcons = {
    rect: Square,
    circle: Circle,
    text: Type,
    line: Minus,
    image: Image,
    icon: Shapes,
  } as const;

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h2>📐 Componentes</h2>
      </div>

      <div className="shape-buttons">
        <button onClick={() => onAddShape('rect')} title="Retângulo">
          <Square size={20} />
          <span>Rect</span>
        </button>
        <button onClick={() => onAddShape('circle')} title="Círculo">
          <Circle size={20} />
          <span>Circle</span>
        </button>
        <button onClick={() => onAddShape('text')} title="Texto">
          <Type size={20} />
          <span>Text</span>
        </button>
        <button onClick={() => onAddShape('line')} title="Linha">
          <Minus size={20} />
          <span>Line</span>
        </button>
        <button onClick={() => onAddShape('image')} title="Imagem (PNG/SVG)">
          <Image size={20} />
          <span>Image</span>
        </button>
        <button onClick={() => onAddShape('icon')} title="Ícone SVG">
          <Shapes size={20} />
          <span>Icon</span>
        </button>
      </div>

      <div className="shapes-list">
        <h3>Camadas ({shapes.length})</h3>

        {shapes.length === 0 ? (
          <p className="empty-state">Adicione um componente para começar</p>
        ) : (
          shapes.map((shape) => {
            const Icon = shapeIcons[shape.type];
            return (
              <div
                key={shape.id}
                className={`shape-item ${selectedShapeId === shape.id ? 'selected' : ''}`}
                onClick={() => onSelectShape(shape.id)}
              >
                <Icon size={16} />
                <span className="shape-name">{shape.name}</span>
                <button
                  className="delete-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteShape(shape.id);
                  }}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default Sidebar;
