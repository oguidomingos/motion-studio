// Utilities para salvar e carregar projetos do localStorage

export interface ProjectData {
  version: number;
  name: string;
  shapes: any[];
  duration: number;
  aspectRatio: string;
  backgroundType: string;
  backgroundValue: string;
  backgroundColor: string;
  cameraAnimations?: any[];
  timelineHeight?: number;
  propertyPanelWidth?: number;
  lastModified: number;
}

const PROJECTS_KEY = 'motion-canvas-projects';
const AUTOSAVE_KEY = 'motion-canvas-autosave';

export const saveProject = (name: string, data: Omit<ProjectData, 'name' | 'lastModified'>): void => {
  const projects = getAllProjects();
  const project: ProjectData = {
    ...data,
    name,
    lastModified: Date.now(),
  };

  projects[name] = project;
  localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
};

export const loadProject = (name: string): ProjectData | null => {
  const projects = getAllProjects();
  return projects[name] || null;
};

export const deleteProject = (name: string): void => {
  const projects = getAllProjects();
  delete projects[name];
  localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
};

export const getAllProjects = (): Record<string, ProjectData> => {
  const stored = localStorage.getItem(PROJECTS_KEY);
  return stored ? JSON.parse(stored) : {};
};

export const getProjectList = (): ProjectData[] => {
  const projects = getAllProjects();
  return Object.values(projects).sort((a, b) => b.lastModified - a.lastModified);
};

// Autosave - salva automaticamente sem nome específico
export const autosave = (data: Omit<ProjectData, 'name' | 'lastModified'>): void => {
  const project: ProjectData = {
    ...data,
    name: '__autosave__',
    lastModified: Date.now(),
  };
  localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(project));
};

export const loadAutosave = (): ProjectData | null => {
  const stored = localStorage.getItem(AUTOSAVE_KEY);
  return stored ? JSON.parse(stored) : null;
};

export const clearAutosave = (): void => {
  localStorage.removeItem(AUTOSAVE_KEY);
};
