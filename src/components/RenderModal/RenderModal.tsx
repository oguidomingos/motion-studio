import React, { useState } from 'react';
import { X, Video, Download } from 'lucide-react';
import './RenderModal.css';

interface RenderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRender: (fps: number, quality: number, format: 'webm' | 'mp4') => void;
  isRendering: boolean;
  progress: number;
}

const RenderModal: React.FC<RenderModalProps> = ({
  isOpen,
  onClose,
  onRender,
  isRendering,
  progress,
}) => {
  const [fps, setFps] = useState(30);
  const [quality, setQuality] = useState(0.95);
  const [format, setFormat] = useState<'webm' | 'mp4'>('webm');

  if (!isOpen) return null;

  const handleRender = () => {
    onRender(fps, quality, format);
  };

  return (
    <div className="render-modal-overlay">
      <div className="render-modal">
        <div className="render-modal-header">
          <h2>
            <Video size={24} />
            Renderizar Vídeo
          </h2>
          <button onClick={onClose} className="close-btn" disabled={isRendering}>
            <X size={20} />
          </button>
        </div>

        <div className="render-modal-body">
          <div className="render-option">
            <label>Taxa de Quadros (FPS)</label>
            <select value={fps} onChange={(e) => setFps(Number(e.target.value))} disabled={isRendering}>
              <option value={24}>24 FPS (Cinematográfico)</option>
              <option value={30}>30 FPS (Padrão)</option>
              <option value={60}>60 FPS (Suave)</option>
            </select>
          </div>

          <div className="render-option">
            <label>Qualidade</label>
            <input
              type="range"
              min={0.5}
              max={1}
              step={0.05}
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
              disabled={isRendering}
            />
            <span className="quality-value">{Math.round(quality * 100)}%</span>
          </div>

          <div className="render-option">
            <label>Formato</label>
            <select value={format} onChange={(e) => setFormat(e.target.value as 'webm' | 'mp4')} disabled={isRendering}>
              <option value="webm">WebM (Recomendado)</option>
              <option value="mp4">MP4 (Compatibilidade)</option>
            </select>
          </div>

          {isRendering && (
            <div className="render-progress">
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${progress}%` }} />
              </div>
              <p className="progress-text">Renderizando... {Math.round(progress)}%</p>
            </div>
          )}

          <div className="render-info">
            <p>A renderização irá gravar toda a timeline do início ao fim.</p>
            <p>O vídeo será exportado automaticamente quando completo.</p>
          </div>
        </div>

        <div className="render-modal-footer">
          <button onClick={onClose} className="btn-secondary" disabled={isRendering}>
            Cancelar
          </button>
          <button onClick={handleRender} className="btn-primary" disabled={isRendering}>
            <Download size={18} />
            {isRendering ? 'Renderizando...' : 'Exportar Vídeo'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default RenderModal;
