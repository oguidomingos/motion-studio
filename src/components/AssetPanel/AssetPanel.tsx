import React, { useState } from 'react';
import { Image, Video, Music, Type, FolderOpen } from 'lucide-react';
import './AssetPanel.css';

interface AssetPanelProps {
  onAddShape: (type: 'rect' | 'circle' | 'text' | 'line' | 'image' | 'icon') => void;
}

type AssetTab = 'media' | 'audio' | 'text';

const AssetPanel: React.FC<AssetPanelProps> = ({ onAddShape }) => {
  const [activeTab, setActiveTab] = useState<AssetTab>('media');

  return (
    <div className="asset-panel">
      <div className="asset-tabs">
        <button
          className={`asset-tab ${activeTab === 'media' ? 'active' : ''}`}
          onClick={() => setActiveTab('media')}
        >
          <Image size={16} />
          <span>Mídia</span>
        </button>
        <button
          className={`asset-tab ${activeTab === 'audio' ? 'active' : ''}`}
          onClick={() => setActiveTab('audio')}
        >
          <Music size={16} />
          <span>Áudio</span>
        </button>
        <button
          className={`asset-tab ${activeTab === 'text' ? 'active' : ''}`}
          onClick={() => setActiveTab('text')}
        >
          <Type size={16} />
          <span>Texto</span>
        </button>
      </div>

      <div className="asset-content">
        {activeTab === 'media' && (
          <div className="asset-section">
            <div className="asset-header">
              <h3>Elementos</h3>
            </div>
            <div className="asset-grid">
              <button className="asset-item" onClick={() => onAddShape('rect')}>
                <div className="asset-preview rect-preview" />
                <span>Retângulo</span>
              </button>
              <button className="asset-item" onClick={() => onAddShape('circle')}>
                <div className="asset-preview circle-preview" />
                <span>Círculo</span>
              </button>
              <button className="asset-item" onClick={() => onAddShape('icon')}>
                <div className="asset-preview icon-preview">★</div>
                <span>Ícone</span>
              </button>
              <button className="asset-item" onClick={() => onAddShape('image')}>
                <div className="asset-preview image-preview">
                  <Image size={24} />
                </div>
                <span>Imagem</span>
              </button>
            </div>

            <div className="asset-header">
              <h3>Suas Mídias</h3>
              <button className="upload-btn">
                <FolderOpen size={14} />
                Upload
              </button>
            </div>
            <div className="asset-empty">
              <p>Nenhuma mídia importada</p>
              <small>Clique em Upload para adicionar</small>
            </div>
          </div>
        )}

        {activeTab === 'audio' && (
          <div className="asset-section">
            <div className="asset-header">
              <h3>Seus Áudios</h3>
              <button className="upload-btn">
                <FolderOpen size={14} />
                Upload
              </button>
            </div>
            <div className="asset-empty">
              <p>Nenhum áudio importado</p>
              <small>Clique em Upload para adicionar</small>
            </div>
          </div>
        )}

        {activeTab === 'text' && (
          <div className="asset-section">
            <div className="asset-header">
              <h3>Texto</h3>
            </div>
            <div className="asset-grid">
              <button className="asset-item text-item" onClick={() => onAddShape('text')}>
                <div className="asset-preview text-preview">Aa</div>
                <span>Adicionar Texto</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AssetPanel;
