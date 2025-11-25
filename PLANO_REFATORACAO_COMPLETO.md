# 🎯 Plano de Refatoração Completo - Motion Canvas

## 📸 Referência: CapCut
Baseado no screenshot do CapCut fornecido, o objetivo é criar uma interface limpa, profissional e intuitiva.

---

## 🐛 PROBLEMAS IDENTIFICADOS ATUAIS

### 1. Sistema de Keyframes Bugado
**Sintomas:**
- Valores não são salvos corretamente
- Ao clicar no botão de keyframe, valores mudam estranhamente
- Valores não são alterados como esperado

**Causa Raiz:**
- Conflito entre `onUpdateProperty` e criação de keyframes
- Lógica de interpolação entre keyframes não está funcionando corretamente
- Canvas pode estar aplicando animações durante a edição

**Solução Proposta:**
1. Separar completamente a lógica de "valor base" vs "valor animado"
2. Keyframes devem APENAS afetar a renderização, não o valor base da propriedade
3. PropertyPanel sempre mostra e edita o valor base
4. Canvas aplica animações em tempo de renderização

---

## 📋 BACKLOG COMPLETO

### FASE 1: CORRIGIR FUNDAMENTOS (CRÍTICO)
> **Objetivo:** Fazer o sistema de keyframes funcionar corretamente antes de qualquer mudança visual

#### 1.1. Refatorar Sistema de Animação
- [ ] Criar nova estrutura de dados separando "base properties" de "animated properties"
- [ ] Implementar `getAnimatedValue(property, time)` que retorna o valor interpolado
- [ ] Canvas usa `getAnimatedValue` para renderização
- [ ] PropertyPanel sempre edita valores base (não afetados por animações)
- [ ] Keyframes armazenam apenas deltas/transformações, não valores absolutos

#### 1.2. Sistema de Keyframes Estilo Premiere Pro
- [ ] Criar `KeyframeManager` class para gerenciar keyframes por propriedade
- [ ] Implementar lógica de interpolação correta (linear, bezier, etc)
- [ ] Botão de keyframe:
  - **Estado OFF**: Propriedade não tem keyframes, valores editados diretamente
  - **Estado ON**: Propriedade tem keyframes, mudanças criam/editam keyframes
- [ ] Ao criar primeiro keyframe: salvar valor atual como keyframe inicial
- [ ] Ao criar segundo+ keyframe: calcular interpolação entre keyframes existentes

#### 1.3. Timeline - Visualização de Keyframes
- [ ] Mostrar "track" para cada propriedade que tem keyframes
- [ ] Exibir diamantes nos pontos de keyframe
- [ ] Permitir arrastar keyframes na timeline
- [ ] Permitir deletar keyframes clicando no diamante
- [ ] Curvas de easing visualizadas (opcional, mas ideal)

**Critério de Sucesso Fase 1:**
- Criar shape, adicionar keyframe X=100 @ t=0s
- Mover playhead para t=2s, mudar X=500, keyframe criado automaticamente
- Pressionar play: shape se move suavemente de X=100 para X=500
- Valores não mudam estranhamente ao clicar em botões

---

### FASE 2: REDESIGN UI - ESTILO CAPCUT (IMPORTANTE)

#### 2.1. AssetPanel (Substituir Sidebar)
**Layout do CapCut:**
```
┌─────────────────────┐
│  [Mídia] [Áudio] [Texto]  │ <- Tabs
├─────────────────────┤
│                     │
│  📦 Elementos       │
│  ┌────┬────┬────┐  │
│  │ ▭  │ ⚫ │ ⭐ │  │ <- Shapes
│  └────┴────┴────┘  │
│                     │
│  📁 Suas Mídias     │
│  [+ Upload]         │
│  ┌────┬────┬────┐  │
│  │ 🖼️ │ 🖼️ │ 🖼️ │  │ <- User uploads
│  └────┴────┴────┘  │
│                     │
└─────────────────────┘
```

**Implementação:**
- [x] Componente AssetPanel criado (já existe!)
- [ ] Integrar AssetPanel no App.tsx (substituir Sidebar)
- [ ] Tab "Mídia":
  - Seção "Elementos" com shapes (rect, circle, icon)
  - Seção "Suas Mídias" com upload de imagens/vídeos
- [ ] Tab "Áudio":
  - Upload de arquivos de áudio
  - Lista de áudios importados
- [ ] Tab "Texto":
  - Botão "Adicionar Texto"
  - Templates de texto (opcional)

#### 2.2. Layers Panel (Novo)
**O que é:**
- Painel mostrando todas as camadas/shapes do projeto
- Permite reordenar (drag & drop)
- Mostrar/ocultar camadas
- Trancar camadas

**Layout:**
```
┌─────────────────────┐
│  Camadas            │
├─────────────────────┤
│  👁️ 🔒 Texto 1      │
│  👁️    Imagem 1     │
│  👁️    Círculo 1    │
└─────────────────────┘
```

**Implementação:**
- [ ] Criar componente LayersPanel
- [ ] Lista ordenável de shapes (usar react-beautiful-dnd ou similar)
- [ ] Botões de visibilidade e lock
- [ ] Seleção de camada clicável

#### 2.3. Auto-Rename de Camadas
**Regras:**
- **Text**: Usar primeiras 20 chars do conteúdo (ex: "Olá Mundo")
- **Image**: Usar nome do arquivo (ex: "logo.png")
- **Icon**: "Ícone [nome-do-icone]"
- **Shapes**: Manter padrão atual ("Retângulo 1", "Círculo 2")

**Implementação:**
- [ ] Modificar `addShape()` em App.tsx
- [ ] Adicionar `onUpdateProperty` listener para texto
- [ ] Adicionar listener para upload de imagem
- [ ] Auto-rename ao mudar texto ou imagem

#### 2.4. Simplificar Composition Bar
**Atual:** Muitos controles na barra superior
**Proposta:** Mover para menus/modals contextuais

- [ ] Manter apenas: Aspect Ratio, Background
- [ ] Mover "Exportar" para menu File (ou botão no canto superior direito)
- [ ] Mover "Posicionar" para botões de alinhamento no PropertyPanel
- [ ] Remover controles redundantes

---

### FASE 3: SUPORTE A ÁUDIO (IMPORTANTE)

#### 3.1. Tipo de Shape "Audio"
- [ ] Adicionar tipo `audio` à interface Shape
- [ ] Propriedades de áudio:
  - `audioSrc: string` (URL ou data URL)
  - `volume: number` (0-1)
  - `startTime: number`
  - `duration: number`

#### 3.2. Audio Track na Timeline
- [ ] Track especial para áudio na timeline
- [ ] Visualização de forma de onda (opcional, mas ideal)
- [ ] Permitir trimming do áudio
- [ ] Permitir ajustar volume

#### 3.3. Audio Player Sincronizado
- [ ] Criar HTMLAudioElement sincronizado com currentTime
- [ ] Play/pause junto com a timeline
- [ ] Seek sincronizado com scrubbing

**Implementação:**
```typescript
// Canvas.tsx
const audioRef = useRef<HTMLAudioElement | null>(null);

useEffect(() => {
  if (audioRef.current) {
    audioRef.current.currentTime = currentTime;
    if (isPlaying) {
      audioRef.current.play();
    } else {
      audioRef.current.pause();
    }
  }
}, [currentTime, isPlaying]);
```

---

### FASE 4: POLISH & UX (DESEJÁVEL)

#### 4.1. Keyboard Shortcuts
- [x] Space: Play/Pause (já implementado)
- [ ] Delete: Remover shape selecionado
- [ ] Ctrl+D: Duplicar shape
- [ ] Ctrl+Z: Undo
- [ ] Ctrl+Shift+Z: Redo
- [ ] Arrow keys: Nudge position (1px)
- [ ] Shift+Arrow: Nudge position (10px)

#### 4.2. Undo/Redo System
- [ ] Implementar história de estados
- [ ] Limitar a 50 estados
- [ ] Serializar/deserializar estados

#### 4.3. Templates de Animação
- [x] Presets básicos já existem (Slide, Zoom, Fade)
- [ ] Adicionar mais presets:
  - Bounce In/Out
  - Spin
  - Typewriter (para texto)
  - Ken Burns (para imagens)

#### 4.4. Export Improvements
- [ ] Exportar como MP4 (via ffmpeg.wasm)
- [ ] Exportar GIF animado
- [ ] Exportar sequência de frames (PNG)
- [ ] Progress bar durante export

---

## 🛠️ PLANO DE IMPLEMENTAÇÃO DETALHADO

### SEMANA 1: FUNDAMENTOS
**Dias 1-2: Refatorar Sistema de Animação**
1. Criar branch `feature/keyframes-refactor`
2. Criar `src/utils/animationEngine.ts`:
   ```typescript
   class AnimationEngine {
     getAnimatedValue(
       baseValue: number,
       animations: Animation[],
       currentTime: number
     ): number {
       // Lógica de interpolação
     }
   }
   ```
3. Modificar Canvas para usar AnimationEngine
4. Testar com casos de uso simples

**Dias 3-4: Sistema de Keyframes**
1. Refatorar PropertyPanel
2. Implementar lógica correta de toggle
3. Implementar auto-keyframe ao mudar valores
4. Testes extensivos

**Dia 5: Timeline - Keyframes Visualization**
1. Adicionar mini-tracks para cada propriedade
2. Mostrar diamantes nos keyframes
3. Permitir click para navegar

### SEMANA 2: UI REDESIGN
**Dias 1-2: AssetPanel & Layers**
1. Integrar AssetPanel em App.tsx
2. Criar LayersPanel
3. Implementar drag & drop para reordenar

**Dia 3: Auto-Rename**
1. Implementar lógica de rename
2. Testar com todos os tipos de shapes

**Dias 4-5: Simplificar UI**
1. Limpar Composition Bar
2. Reorganizar controles
3. Polish visual

### SEMANA 3: ÁUDIO & POLISH
**Dias 1-2: Suporte a Áudio**
1. Implementar tipo audio
2. Audio track na timeline
3. Sincronização de playback

**Dias 3-5: Polish & UX**
1. Keyboard shortcuts
2. Undo/Redo
3. Export improvements
4. Testes finais

---

## 📊 PRIORIZAÇÃO

### 🔴 CRÍTICO (Fazer PRIMEIRO)
1. Corrigir sistema de keyframes bugado
2. Separar valores base de valores animados
3. Interpolação correta entre keyframes

### 🟡 IMPORTANTE (Fazer DEPOIS)
1. Integrar AssetPanel
2. Auto-rename de camadas
3. Suporte a áudio
4. Timeline mostrando keyframes individuais

### 🟢 DESEJÁVEL (Fazer se houver tempo)
1. Undo/Redo
2. Mais keyboard shortcuts
3. Templates de animação adicionais
4. Export MP4

---

## 🎓 LIÇÕES APRENDIDAS

### ❌ O que NÃO fazer:
- Não misturar valores base com valores animados
- Não aplicar animações durante edição de propriedades
- Não criar keyframes sem calcular interpolação correta

### ✅ O que FAZER:
- Separar claramente "editing mode" vs "playback mode"
- Sempre calcular valores interpolados em tempo de renderização
- Manter PropertyPanel como fonte da verdade para valores base
- Canvas apenas renderiza valores animados

---

## 📝 NOTAS TÉCNICAS

### Estrutura de Dados Proposta
```typescript
interface Shape {
  id: string;
  type: 'rect' | 'circle' | 'text' | 'image' | 'icon' | 'audio';
  name: string;
  baseProperties: ShapeProperties; // Valores não-animados
  keyframes: KeyframeTrack[];      // Keyframes por propriedade
}

interface KeyframeTrack {
  property: string;
  keyframes: Keyframe[];
}

interface Keyframe {
  time: number;
  value: any;
  easing: EasingFunction;
  // Para bezier curves
  handleIn?: [number, number];
  handleOut?: [number, number];
}
```

### Renderização
```typescript
function renderShape(shape: Shape, currentTime: number) {
  const animatedProps = { ...shape.baseProperties };

  // Aplicar keyframes
  shape.keyframes.forEach(track => {
    const value = interpolateKeyframes(
      track.keyframes,
      currentTime
    );
    animatedProps[track.property] = value;
  });

  // Renderizar com valores animados
  drawShape(animatedProps);
}
```

---

## 🎯 CRITÉRIOS DE SUCESSO FINAL

### Funcionalidade
- [ ] Criar shape e animar com keyframes funciona perfeitamente
- [ ] Valores não mudam ao clicar em botões
- [ ] Timeline mostra keyframes claramente
- [ ] Áudio funciona sincronizado com vídeo
- [ ] Auto-rename funciona para texto e imagens

### UI/UX
- [ ] Interface limpa e profissional (estilo CapCut)
- [ ] AssetPanel organizado por tabs
- [ ] Layers panel com drag & drop
- [ ] Menos botões e controles desnecessários

### Performance
- [ ] Playback suave a 60fps
- [ ] Sem lags ao editar propriedades
- [ ] Timeline responsiva mesmo com muitos keyframes

---

**Data de Criação:** 2025-01-24
**Versão:** 1.0
**Status:** 🔴 EM PROGRESSO - FASE 1 CRÍTICA
