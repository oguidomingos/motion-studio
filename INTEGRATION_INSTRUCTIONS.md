# Instruções para Integrar o Sistema de Projetos

## 1. Adicionar imports no App.tsx

```typescript
import ProjectManager from './components/ProjectManager/ProjectManager';
import { autosave, loadAutosave, type ProjectData } from './utils/projectStorage';
```

## 2. Adicionar autosave effect (depois dos outros useEffects):

```typescript
// Autosave a cada 30 segundos
useEffect(() => {
  const timer = setInterval(() => {
    autosave({
      version: 1,
      shapes,
      duration,
      aspectRatio,
      backgroundType,
      backgroundValue,
      backgroundColor,
      cameraAnimations,
      timelineHeight,
      propertyPanelWidth,
    });
  }, 30000); // 30 segundos

  return () => clearInterval(timer);
}, [shapes, duration, aspectRatio, backgroundType, backgroundValue, backgroundColor, cameraAnimations, timelineHeight, propertyPanelWidth]);
```

## 3. Adicionar função para carregar projeto:

```typescript
const loadProjectData = (project: ProjectData) => {
  if (project.shapes) setShapes(project.shapes);
  if (project.duration) setDuration(project.duration);
  if (project.aspectRatio) setAspectRatio(project.aspectRatio as any);
  if (project.backgroundType) setBackgroundType(project.backgroundType as any);
  if (project.backgroundValue) setBackgroundValue(project.backgroundValue);
  if (project.backgroundColor) setBackgroundColor(project.backgroundColor);
  if (project.cameraAnimations) setCameraAnimations(project.cameraAnimations);
  if (project.timelineHeight) setTimelineHeight(project.timelineHeight);
  if (project.propertyPanelWidth) setPropertyPanelWidth(project.propertyPanelWidth);
  setSelectedShapeId(null);
};
```

## 4. Carregar autosave ao iniciar (adicionar useEffect):

```typescript
// Carregar autosave ao iniciar
useEffect(() => {
  const autosavedProject = loadAutosave();
  if (autosavedProject && autosavedProject.shapes.length > 0) {
    const shouldLoad = confirm('Encontramos um projeto salvo automaticamente. Deseja recuperá-lo?');
    if (shouldLoad) {
      loadProjectData(autosavedProject);
    }
  }
}, []);
```

## 5. Adicionar ProjectManager na composition-bar (depois dos botões Export/Import):

```tsx
<div className="control-group export-group">
  <label>Gerenciar Projetos</label>
  <ProjectManager
    onLoad={loadProjectData}
    currentProject={{
      version: 1,
      shapes,
      duration,
      aspectRatio,
      backgroundType,
      backgroundValue,
      backgroundColor,
      cameraAnimations,
      timelineHeight,
      propertyPanelWidth,
    }}
  />
</div>
```

## 6. Timeline já tem overflow-x: auto no CSS (.timeline-scroll)

O scroll horizontal já está configurado no CSS! A timeline vai automaticamente criar scroll quando a duração for maior que o espaço disponível.

## 7. Canvas responsivo

O canvas já está em `.canvas-container { flex: 1 }`, então já redimensiona automaticamente quando os painéis mudam de tamanho.

