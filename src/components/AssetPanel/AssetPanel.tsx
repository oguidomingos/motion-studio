import React, { useState, useRef } from 'react';
import {
  LayoutGrid,
  Type,
  Image as ImageIcon,
  Music,
  Shapes,
  Upload,
  Search,
  Plus,
  Play,
  Video
} from 'lucide-react';
import './AssetPanel.css';

export interface MediaAsset {
  id: string;
  name: string;
  type: 'image' | 'video' | 'audio';
  url: string;
  file?: File;
  thumbnail?: string;
  duration?: number;
  uploadedAt: number;
}

interface AssetPanelProps {
  onAddShape: (type: 'rect' | 'circle' | 'text' | 'line' | 'image' | 'icon', imageSrc?: string) => void;
  mediaAssets: MediaAsset[];
  onAddMediaAsset: (file: File) => Promise<MediaAsset>;
  onAddAudioTrack: (assetId: string) => void;
}

type Tab = 'media' | 'audio' | 'text' | 'shapes' | 'transitions';

const AssetPanel: React.FC<AssetPanelProps> = ({ onAddShape, mediaAssets, onAddMediaAsset, onAddAudioTrack }) => {
  const [activeTab, setActiveTab] = useState<Tab>('shapes');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const audioFileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const asset = await onAddMediaAsset(file);

    // Se for imagem, adicionar ao canvas automaticamente
    if (asset.type === 'image') {
      onAddShape('image', asset.url);
    }

    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    await onAddMediaAsset(file);

    // Reset input
    if (audioFileInputRef.current) {
      audioFileInputRef.current.value = '';
    }
  };

  const handleMediaClick = (asset: MediaAsset) => {
    console.log('handleMediaClick called with asset:', asset);
    if (asset.type === 'image') {
      console.log('Adding image to canvas');
      onAddShape('image', asset.url);
    } else if (asset.type === 'audio') {
      console.log('Adding audio track, calling onAddAudioTrack with id:', asset.id);
      onAddAudioTrack(asset.id);
    } else {
      console.log('Unknown asset type:', asset.type);
    }
  };

  const formatDuration = (seconds?: number) => {
    if (!seconds) return '';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const imageAssets = mediaAssets.filter(a => a.type === 'image');
  const videoAssets = mediaAssets.filter(a => a.type === 'video');
  const audioAssets = mediaAssets.filter(a => a.type === 'audio');

  return (
    <div className="asset-panel">
      <div className="icon-rail">
        <button
          className={`rail-btn ${activeTab === 'media' ? 'active' : ''}`}
          onClick={() => setActiveTab('media')}
          title="Mídia"
        >
          <ImageIcon size={20} />
          <span>Mídia</span>
        </button>
        <button
          className={`rail-btn ${activeTab === 'audio' ? 'active' : ''}`}
          onClick={() => setActiveTab('audio')}
          title="Áudio"
        >
          <Music size={20} />
          <span>Áudio</span>
        </button>
        <button
          className={`rail-btn ${activeTab === 'text' ? 'active' : ''}`}
          onClick={() => setActiveTab('text')}
          title="Texto"
        >
          <Type size={20} />
          <span>Texto</span>
        </button>
        <button
          className={`rail-btn ${activeTab === 'shapes' ? 'active' : ''}`}
          onClick={() => setActiveTab('shapes')}
          title="Elementos"
        >
          <Shapes size={20} />
          <span>Elementos</span>
        </button>
      </div>

      <div className="drawer-content">
        {activeTab === 'shapes' && (
          <div className="panel-section">
            <div className="section-header">
              <h3>Formas Básicas</h3>
            </div>
            <div className="shapes-grid">
              <button className="shape-btn" onClick={() => onAddShape('rect')}>
                <div className="shape-preview rect"></div>
                <span>Retângulo</span>
              </button>
              <button className="shape-btn" onClick={() => onAddShape('circle')}>
                <div className="shape-preview circle"></div>
                <span>Círculo</span>
              </button>
              <button className="shape-btn" onClick={() => onAddShape('line')}>
                <div className="shape-preview line"></div>
                <span>Linha</span>
              </button>
            </div>
          </div>
        )}

        {activeTab === 'media' && (
          <div className="panel-section">
            <div className="section-header">
              <h3>Sua Mídia</h3>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,video/*"
              onChange={handleFileUpload}
              style={{ display: 'none' }}
            />
            <div className="upload-area" onClick={() => fileInputRef.current?.click()}>
              <Upload size={24} />
              <span>Importar Mídia</span>
              <small>Imagens e vídeos</small>
            </div>
            <div className="media-grid">
              {(imageAssets.length === 0 && videoAssets.length === 0) ? (
                <div className="empty-state">
                  Nenhuma mídia importada
                </div>
              ) : (
                <>
                  {imageAssets.map(asset => (
                    <div
                      key={asset.id}
                      className="media-item"
                      onClick={() => handleMediaClick(asset)}
                      title={asset.name}
                    >
                      <div className="media-thumbnail">
                        <img src={asset.url} alt={asset.name} />
                        <div className="media-overlay">
                          <Plus size={20} />
                        </div>
                      </div>
                      <div className="media-name">{asset.name}</div>
                    </div>
                  ))}
                  {videoAssets.map(asset => (
                    <div
                      key={asset.id}
                      className="media-item"
                      onClick={() => handleMediaClick(asset)}
                      title={asset.name}
                    >
                      <div className="media-thumbnail video">
                        <Video size={32} />
                        <div className="media-overlay">
                          <Plus size={20} />
                        </div>
                        {asset.duration && (
                          <div className="duration-badge">{formatDuration(asset.duration)}</div>
                        )}
                      </div>
                      <div className="media-name">{asset.name}</div>
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>
        )}

        {activeTab === 'text' && (
          <div className="panel-section">
            <div className="section-header">
              <h3>Texto</h3>
            </div>
            <div className="text-presets">
              <button className="text-btn heading" onClick={() => onAddShape('text')}>
                Inserir Título
              </button>
              <button className="text-btn subheading" onClick={() => onAddShape('text')}>
                Inserir Subtítulo
              </button>
              <button className="text-btn body" onClick={() => onAddShape('text')}>
                Inserir Texto
              </button>
            </div>
          </div>
        )}

        {activeTab === 'audio' && (
          <div className="panel-section">
            <div className="section-header">
              <h3>Áudio</h3>
            </div>
            <input
              ref={audioFileInputRef}
              type="file"
              accept="audio/*"
              onChange={handleAudioUpload}
              style={{ display: 'none' }}
            />
            <div className="upload-area" onClick={() => audioFileInputRef.current?.click()}>
              <Upload size={24} />
              <span>Importar Áudio</span>
              <small>MP3, WAV, OGG</small>
            </div>
            <div className="media-grid">
              {audioAssets.length === 0 ? (
                <div className="empty-state">
                  Nenhum áudio importado
                </div>
              ) : (
                audioAssets.map(asset => (
                  <div
                    key={asset.id}
                    className="media-item audio"
                    onClick={() => handleMediaClick(asset)}
                    title={asset.name}
                  >
                    <div className="media-thumbnail audio">
                      <Music size={32} />
                      <div className="media-overlay">
                        <Play size={20} />
                      </div>
                      {asset.duration && (
                        <div className="duration-badge">{formatDuration(asset.duration)}</div>
                      )}
                    </div>
                    <div className="media-name">{asset.name}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AssetPanel;
