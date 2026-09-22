import React, { useState, useRef, useEffect } from 'react';
import {
    FileJson,
    FolderOpen,
    Download,
    Settings,
    ChevronDown,
    MonitorPlay,
    LayoutTemplate,
    Undo,
    Redo
} from 'lucide-react';
import './MenuBar.css';

interface MenuBarProps {
    onExportJSON: () => void;
    onImportProject: (file: File) => void;
    onExportVideo: () => void;
    isRecording: boolean;
    projectName?: string;
}

const MenuBar: React.FC<MenuBarProps> = ({
    onExportJSON,
    onImportProject,
    onExportVideo,
    isRecording,
    projectName = 'Untitled Project'
}) => {
    const [activeMenu, setActiveMenu] = useState<string | null>(null);
    const menuRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setActiveMenu(null);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const toggleMenu = (menu: string) => {
        setActiveMenu(activeMenu === menu ? null : menu);
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            onImportProject(file);
        }
        // Reset input so same file can be selected again if needed
        if (event.target) {
            event.target.value = '';
        }
    };

    const handleImportClick = () => {
        fileInputRef.current?.click();
        setActiveMenu(null);
    };

    return (
        <div className="menu-bar" ref={menuRef}>
            <div className="menu-left">
                <div className="app-logo">
                    <div className="logo-icon">M</div>
                    <span className="logo-text">Motion Canvas</span>
                </div>

                <div className="menu-items">
                    <div className="menu-item-wrapper">
                        <button
                            className={`menu-btn ${activeMenu === 'file' ? 'active' : ''}`}
                            onClick={() => toggleMenu('file')}
                        >
                            Arquivo
                        </button>
                        {activeMenu === 'file' && (
                            <div className="dropdown-menu">
                                <button onClick={handleImportClick}>
                                    <FolderOpen size={14} />
                                    <span>Importar Projeto</span>
                                    <span className="shortcut">⌘O</span>
                                </button>
                                <button onClick={() => { onExportJSON(); setActiveMenu(null); }}>
                                    <FileJson size={14} />
                                    <span>Salvar Projeto (JSON)</span>
                                    <span className="shortcut">⌘S</span>
                                </button>
                                <div className="dropdown-divider" />
                                <button onClick={() => { onExportVideo(); setActiveMenu(null); }}>
                                    <Download size={14} />
                                    <span>Exportar Vídeo</span>
                                    <span className="shortcut">⌘E</span>
                                </button>
                            </div>
                        )}
                    </div>

                    <div className="menu-item-wrapper">
                        <button
                            className={`menu-btn ${activeMenu === 'edit' ? 'active' : ''}`}
                            onClick={() => toggleMenu('edit')}
                        >
                            Editar
                        </button>
                        {activeMenu === 'edit' && (
                            <div className="dropdown-menu">
                                <button disabled className="disabled">
                                    <Undo size={14} />
                                    <span>Desfazer</span>
                                    <span className="shortcut">⌘Z</span>
                                </button>
                                <button disabled className="disabled">
                                    <Redo size={14} />
                                    <span>Refazer</span>
                                    <span className="shortcut">⌘⇧Z</span>
                                </button>
                            </div>
                        )}
                    </div>

                    <div className="menu-item-wrapper">
                        <button
                            className={`menu-btn ${activeMenu === 'view' ? 'active' : ''}`}
                            onClick={() => toggleMenu('view')}
                        >
                            Exibir
                        </button>
                        {activeMenu === 'view' && (
                            <div className="dropdown-menu">
                                <button onClick={() => setActiveMenu(null)}>
                                    <LayoutTemplate size={14} />
                                    <span>Resetar Layout</span>
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="menu-center">
                <span className="project-name">{projectName}</span>
            </div>

            <div className="menu-right">
                <button
                    className={`export-btn ${isRecording ? 'recording' : ''}`}
                    onClick={onExportVideo}
                >
                    {isRecording ? (
                        <>
                            <span className="recording-dot"></span>
                            Gravando...
                        </>
                    ) : (
                        <>
                            <span className="export-text">Exportar</span>
                            <Download size={14} />
                        </>
                    )}
                </button>
            </div>

            {/* Hidden File Input for Import */}
            <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                style={{ display: 'none' }}
                onChange={handleFileChange}
            />
        </div>
    );
};

export default MenuBar;
