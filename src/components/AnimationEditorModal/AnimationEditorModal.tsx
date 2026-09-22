import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { Shape } from '../../App';
import './AnimationEditorModal.css';

interface AnimationEditorModalProps {
    isOpen: boolean;
    onClose: () => void;
    animation: Shape['animations'][number] | null;
    onSave: (updates: Partial<Shape['animations'][number]>) => void;
    shapeName?: string;
}

const AnimationEditorModal: React.FC<AnimationEditorModalProps> = ({
    isOpen,
    onClose,
    animation,
    onSave,
    shapeName = 'Shape',
}) => {
    const [property, setProperty] = useState('');
    const [phase, setPhase] = useState<'in' | 'out'>('in');
    const [from, setFrom] = useState('');
    const [to, setTo] = useState('');
    const [duration, setDuration] = useState(1);
    const [delay, setDelay] = useState(0);
    const [startTime, setStartTime] = useState(0);
    const [easing, setEasing] = useState('linear');

    // Populate form when animation changes
    useEffect(() => {
        if (animation) {
            setProperty(animation.property);
            setPhase(animation.phase);
            setFrom(String(animation.from ?? ''));
            setTo(String(animation.to ?? ''));
            setDuration(animation.duration);
            setDelay(animation.delay);
            setStartTime(animation.startTime);
            setEasing(animation.easing || 'linear');
        }
    }, [animation]);

    const handleSave = () => {
        if (!animation) return;

        const updates: Partial<Shape['animations'][number]> = {
            property,
            phase,
            from: from !== '' ? parseFloat(from) : undefined,
            to: to !== '' ? parseFloat(to) : undefined,
            duration,
            delay,
            startTime,
            easing,
        };

        onSave(updates);
        onClose();
    };

    const handleCancel = () => {
        onClose();
    };

    // Close on ESC key
    useEffect(() => {
        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        if (isOpen) {
            window.addEventListener('keydown', handleEsc);
            return () => window.removeEventListener('keydown', handleEsc);
        }
    }, [isOpen, onClose]);

    if (!isOpen || !animation) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="animation-editor-modal" onClick={(e) => e.stopPropagation()}>
                {/* Header */}
                <div className="modal-header">
                    <h2>Editar Animação</h2>
                    <button className="close-btn" onClick={onClose} title="Fechar (ESC)">
                        <X size={20} />
                    </button>
                </div>

                {/* Body */}
                <div className="modal-body">
                    <div className="form-section">
                        <label className="form-label">OBJETO</label>
                        <div className="form-value-display">{shapeName}</div>
                    </div>

                    <div className="form-section">
                        <label className="form-label">PROPRIEDADE</label>
                        <select
                            className="form-select"
                            value={property}
                            onChange={(e) => setProperty(e.target.value)}
                        >
                            <option value="x">X (Posição Horizontal)</option>
                            <option value="y">Y (Posição Vertical)</option>
                            <option value="rotation">Rotação</option>
                            <option value="scale">Escala</option>
                            <option value="opacity">Opacidade</option>
                        </select>
                    </div>

                    <div className="form-section">
                        <label className="form-label">TIPO</label>
                        <select
                            className="form-select"
                            value={phase}
                            onChange={(e) => setPhase(e.target.value as 'in' | 'out')}
                        >
                            <option value="in">Entrada</option>
                            <option value="out">Saída</option>
                        </select>
                    </div>

                    <div className="form-row">
                        <div className="form-section">
                            <label className="form-label">VALOR INICIAL</label>
                            <input
                                type="number"
                                className="form-input"
                                value={from}
                                onChange={(e) => setFrom(e.target.value)}
                                step="0.1"
                            />
                        </div>
                        <div className="form-section">
                            <label className="form-label">VALOR FINAL</label>
                            <input
                                type="number"
                                className="form-input"
                                value={to}
                                onChange={(e) => setTo(e.target.value)}
                                step="0.1"
                            />
                        </div>
                    </div>

                    <div className="form-section">
                        <label className="form-label">DURAÇÃO (s)</label>
                        <div className="slider-group">
                            <input
                                type="range"
                                className="form-slider"
                                min="0.1"
                                max="5"
                                step="0.1"
                                value={duration}
                                onChange={(e) => setDuration(parseFloat(e.target.value))}
                            />
                            <input
                                type="number"
                                className="form-input-small"
                                value={duration}
                                onChange={(e) => setDuration(parseFloat(e.target.value))}
                                step="0.1"
                                min="0.1"
                            />
                        </div>
                    </div>

                    <div className="form-section">
                        <label className="form-label">ATRASO (s)</label>
                        <div className="slider-group">
                            <input
                                type="range"
                                className="form-slider"
                                min="0"
                                max="3"
                                step="0.1"
                                value={delay}
                                onChange={(e) => setDelay(parseFloat(e.target.value))}
                            />
                            <input
                                type="number"
                                className="form-input-small"
                                value={delay}
                                onChange={(e) => setDelay(parseFloat(e.target.value))}
                                step="0.1"
                                min="0"
                            />
                        </div>
                    </div>

                    <div className="form-section">
                        <label className="form-label">TEMPO INÍCIO (s)</label>
                        <div className="slider-group">
                            <input
                                type="range"
                                className="form-slider"
                                min="0"
                                max="10"
                                step="0.1"
                                value={startTime}
                                onChange={(e) => setStartTime(parseFloat(e.target.value))}
                            />
                            <input
                                type="number"
                                className="form-input-small"
                                value={startTime}
                                onChange={(e) => setStartTime(parseFloat(e.target.value))}
                                step="0.1"
                                min="0"
                            />
                        </div>
                    </div>

                    <div className="form-section">
                        <label className="form-label">EASING</label>
                        <select
                            className="form-select"
                            value={easing}
                            onChange={(e) => setEasing(e.target.value)}
                        >
                            <option value="linear">Linear</option>
                            <option value="easeIn">Ease In</option>
                            <option value="easeOut">Ease Out</option>
                            <option value="easeInOut">Ease In Out</option>
                        </select>
                    </div>
                </div>

                {/* Footer */}
                <div className="modal-footer">
                    <button className="btn-secondary" onClick={handleCancel}>
                        Cancelar
                    </button>
                    <button className="btn-primary" onClick={handleSave}>
                        Salvar Alterações
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AnimationEditorModal;
