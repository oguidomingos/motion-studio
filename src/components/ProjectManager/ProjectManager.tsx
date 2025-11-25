import React, { useState, useEffect } from 'react';
import { Save, FolderOpen, Trash2, X, Clock } from 'lucide-react';
import { saveProject, loadProject, deleteProject, getProjectList, type ProjectData } from '../../utils/projectStorage';
import './ProjectManager.css';

interface ProjectManagerProps {
  onLoad: (project: ProjectData) => void;
  currentProject: Omit<ProjectData, 'name' | 'lastModified'>;
}

const ProjectManager: React.FC<ProjectManagerProps> = ({ onLoad, currentProject }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [projects, setProjects] = useState<ProjectData[]>([]);
  const [saveName, setSaveName] = useState('');
  const [showSaveDialog, setShowSaveDialog] = useState(false);

  useEffect(() => {
    if (isOpen) {
      refreshProjects();
    }
  }, [isOpen]);

  const refreshProjects = () => {
    setProjects(getProjectList());
  };

  const handleSave = () => {
    if (!saveName.trim()) {
      alert('Digite um nome para o projeto');
      return;
    }
    saveProject(saveName, currentProject);
    setShowSaveDialog(false);
    setSaveName('');
    refreshProjects();
    alert(`Projeto "${saveName}" salvo com sucesso!`);
  };

  const handleLoad = (project: ProjectData) => {
    if (confirm(`Carregar projeto "${project.name}"? Você perderá as alterações não salvas.`)) {
      onLoad(project);
      setIsOpen(false);
    }
  };

  const handleDelete = (name: string) => {
    if (confirm(`Deletar projeto "${name}"? Esta ação não pode ser desfeita.`)) {
      deleteProject(name);
      refreshProjects();
    }
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <>
      <div className="project-manager-buttons">
        <button onClick={() => setShowSaveDialog(true)} title="Salvar projeto">
          <Save size={16} /> Salvar
        </button>
        <button onClick={() => setIsOpen(true)} title="Abrir projetos">
          <FolderOpen size={16} /> Projetos
        </button>
      </div>

      {showSaveDialog && (
        <div className="modal-overlay" onClick={() => setShowSaveDialog(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Salvar Projeto</h3>
              <button className="modal-close" onClick={() => setShowSaveDialog(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <label>Nome do projeto:</label>
              <input
                type="text"
                value={saveName}
                onChange={(e) => setSaveName(e.target.value)}
                placeholder="Meu projeto incrível"
                onKeyDown={(e) => e.key === 'Enter' && handleSave()}
                autoFocus
              />
            </div>
            <div className="modal-footer">
              <button onClick={() => setShowSaveDialog(false)}>Cancelar</button>
              <button className="primary" onClick={handleSave}>
                <Save size={16} /> Salvar
              </button>
            </div>
          </div>
        </div>
      )}

      {isOpen && (
        <div className="modal-overlay" onClick={() => setIsOpen(false)}>
          <div className="modal-content large" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Meus Projetos</h3>
              <button className="modal-close" onClick={() => setIsOpen(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              {projects.length === 0 ? (
                <div className="empty-projects">
                  <p>Nenhum projeto salvo ainda</p>
                  <small>Clique em "Salvar" para salvar seu projeto atual</small>
                </div>
              ) : (
                <div className="projects-list">
                  {projects.map((project) => (
                    <div key={project.name} className="project-item">
                      <div className="project-info">
                        <div className="project-name">{project.name}</div>
                        <div className="project-meta">
                          <Clock size={12} />
                          <span>{formatDate(project.lastModified)}</span>
                          <span className="bullet">•</span>
                          <span>{project.shapes.length} objetos</span>
                          <span className="bullet">•</span>
                          <span>{project.duration}s</span>
                        </div>
                      </div>
                      <div className="project-actions">
                        <button onClick={() => handleLoad(project)} title="Carregar projeto">
                          <FolderOpen size={16} /> Abrir
                        </button>
                        <button
                          className="danger"
                          onClick={() => handleDelete(project.name)}
                          title="Deletar projeto"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ProjectManager;
