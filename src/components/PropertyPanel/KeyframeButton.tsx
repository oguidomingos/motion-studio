import React from 'react';
import { Diamond } from 'lucide-react';
import './KeyframeButton.css';

interface KeyframeButtonProps {
  property: string;
  currentTime: number;
  hasKeyframe: boolean;
  onAddKeyframe: () => void;
  onRemoveKeyframe: () => void;
}

const KeyframeButton: React.FC<KeyframeButtonProps> = ({
  hasKeyframe,
  onAddKeyframe,
  onRemoveKeyframe,
}) => {
  return (
    <button
      className={`keyframe-btn ${hasKeyframe ? 'active' : ''}`}
      onClick={hasKeyframe ? onRemoveKeyframe : onAddKeyframe}
      title={hasKeyframe ? 'Remover keyframe' : 'Adicionar keyframe'}
    >
      <Diamond size={12} fill={hasKeyframe ? '#00aaff' : 'none'} />
    </button>
  );
};

export default KeyframeButton;
