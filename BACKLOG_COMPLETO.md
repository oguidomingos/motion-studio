# 📋 Backlog Completo - Motion Canvas

## 🎨 Análise da Interface CapCut (Screenshot Fornecido)

### Layout Geral Identificado:
```
┌─────────────────────────────────────────────────────────────────┐
│  [File] [Edit] ...                                    [Export]  │ Menu Bar
├──────────┬──────────────────────────────────┬──────────────────┤
│          │                                  │                  │
│  Asset   │        Canvas Preview            │   Property       │
│  Panel   │      (Proporção Central)         │   Panel          │
│          │                                  │                  │
│  - Mídia │                                  │  - Transform     │
│  - Áudio │                                  │  - Visual        │
│  - Texto │                                  │  - Effects       │
│          │                                  │                  │
├──────────┴──────────────────────────────────┴──────────────────┤
│                                                                 │
│                      Timeline + Tracks                          │
│  ┌─────┬──────────────────────────────────────────────────┐    │
│  │ L1  │ ═══════════════════════════                      │    │
│  │ L2  │      ▬▬▬▬▬▬▬▬                                   │    │
│  │ L3  │           ◆─────◆                                │    │
│  └─────┴──────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
```

### Elementos Observados no CapCut:

#### 1. **Asset Panel (Esquerda)**
- **Tabs superiores**: Mídia, Áudio, Texto, Efeitos, Transições
- **Organização visual**: Grid de thumbnails
- **Drag & Drop**: Arrastar assets para timeline ou canvas
- **Busca**: Campo de busca no topo
- **Categorias expansíveis**: "Suas Mídias", "Biblioteca", "Stock"

#### 2. **Canvas Preview (Centro)**
- **Fundo escuro**: Canvas em proporção correta (16:9, 9:16, 1:1)
- **Controles de zoom**: No canto inferior direito
- **Ruler/Guides**: Réguas opcionais para alinhamento
- **Safe zones**: Áreas seguras marcadas

#### 3. **Property Panel (Direita)**
- **Sections colapsáveis**: Transform, Visual, Animation
- **Keyframe buttons**: Pequeno diamante ao lado de cada propriedade
- **Sliders**: Para valores numéricos com preview visual
- **Color pickers**: Grandes e visuais
- **Presets**: Animações pré-definidas em grid

#### 4. **Timeline (Inferior)**
- **Tracks separados por tipo**:
  - Vídeo tracks (superiores)
  - Áudio tracks (inferiores)
  - Efeitos/overlays (intermediários)
- **Keyframes visíveis**: Diamantes nos clips
- **Zoom horizontal**: Slider para zoom temporal
- **Ruler de tempo**: Com marcadores de segundos
- **Playhead**: Linha vertical azul/vermelha proeminente

#### 5. **Características Notáveis**:
- **Minimalista**: Poucos botões visíveis, tudo organizado
- **Cores**: Tema escuro com acentos em azul (#00aaff)
- **Ícones**: Lucide ou similar, consistentes
- **Spacing**: Generoso, respirável
- **Feedback visual**: Hover states, active states claros

---

## 🎯 BACKLOG DE FEATURES - PRIORIZADO

### 🔴 P0 - CRÍTICO (DEVE ser feito AGORA)

#### ISSUE #1: Sistema de Keyframes Quebrado
**Descrição:**
- Valores mudam estranhamente ao clicar em keyframe button
- Valores não são salvos corretamente
- Interpolação entre keyframes não funciona

**User Story:**
> Como usuário, eu quero criar keyframes clicando no botão diamante e ter os valores salvos corretamente, para que eu possa animar propriedades de forma confiável.

**Acceptance Criteria:**
- [ ] Clicar no diamante cria/remove keyframe sem mudar o valor atual
- [ ] Mudar valor com keyframing ativo cria novo keyframe automaticamente
- [ ] Playback interpola corretamente entre keyframes
- [ ] Valores exibidos no PropertyPanel são sempre corretos

**Technical Tasks:**
- [ ] Refatorar sistema de animação para separar base values de animated values
- [ ] Criar `AnimationEngine.getAnimatedValue(property, time)`
- [ ] Canvas renderiza usando animated values
- [ ] PropertyPanel edita base values
- [ ] Implementar interpolação linear, easeIn, easeOut, bezier

**Estimated Effort:** 2-3 dias
**Blocked By:** Nada
**Blocks:** Todas as outras features

---

#### ISSUE #2: Timeline - Visualização de Keyframes Por Propriedade
**Descrição:**
Atualmente timeline mostra blocos de animação, mas não keyframes individuais por propriedade como no Premiere/CapCut.

**User Story:**
> Como usuário, eu quero ver diamantes na timeline exatamente onde criei keyframes para cada propriedade, para que eu possa visualizar e editar minha animação facilmente.

**Mockup:**
```
Timeline:
┌──────────────────────────────────────────┐
│ Retângulo 1                              │
│   ├─ X       ◆───────◆───────◆          │
│   ├─ Y       ◆───────────────◆          │
│   ├─ Rotation    ◆─────◆                │
│   └─ Opacity ◆───────────────────◆      │
└──────────────────────────────────────────┘
```

**Acceptance Criteria:**
- [ ] Cada propriedade com keyframes tem sua própria "mini-track"
- [ ] Diamantes aparecem exatamente onde há keyframes
- [ ] Clicar no diamante seleciona/remove keyframe
- [ ] Arrastar diamante move keyframe no tempo
- [ ] Linhas conectando diamantes mostram interpolação

**Technical Tasks:**
- [ ] Modificar Timeline component para renderizar sub-tracks
- [ ] Calcular posição de cada keyframe na timeline
- [ ] Implementar drag & drop de keyframes
- [ ] Adicionar context menu para keyframes (delete, change easing)

**Estimated Effort:** 2 dias
**Blocked By:** ISSUE #1
**Blocks:** Nada

---

### 🟡 P1 - IMPORTANTE (Fazer em seguida)

#### ISSUE #3: Integrar AssetPanel no App
**Descrição:**
O componente AssetPanel já foi criado mas não está integrado no App.tsx. Precisa substituir a Sidebar atual.

**User Story:**
> Como usuário, eu quero ver meus assets organizados por tipo (Mídia, Áudio, Texto) em tabs, para que eu possa encontrar e adicionar elementos facilmente.

**Acceptance Criteria:**
- [ ] AssetPanel aparece no lado esquerdo da tela
- [ ] Tabs Mídia/Áudio/Texto funcionam
- [ ] Tab Mídia mostra shapes (retângulo, círculo, ícone) e uploads
- [ ] Tab Áudio mostra lista de áudios e botão upload
- [ ] Tab Texto mostra botão "Adicionar Texto"
- [ ] Clicar em elemento adiciona ao canvas

**Technical Tasks:**
- [ ] Substituir `<Sidebar>` por `<AssetPanel>` em App.tsx
- [ ] Passar `onAddShape` como prop
- [ ] Implementar upload de imagens na tab Mídia
- [ ] Implementar upload de áudio na tab Áudio
- [ ] Armazenar uploads no state (ou localStorage)

**Estimated Effort:** 1 dia
**Blocked By:** Nada
**Blocks:** ISSUE #7 (Audio)

---

#### ISSUE #4: Auto-Rename de Camadas
**Descrição:**
Camadas devem ser renomeadas automaticamente baseadas no conteúdo.

**User Story:**
> Como usuário, eu quero que camadas sejam nomeadas automaticamente (ex: "logo.png", "Olá Mundo") ao invés de "Texto 1", para que eu possa identificá-las facilmente na timeline.

**Acceptance Criteria:**
- [ ] Text layers: nome = primeiros 20 chars do texto
- [ ] Image layers: nome = nome do arquivo
- [ ] Icon layers: nome = "Ícone [nome]"
- [ ] Shape layers: mantém padrão atual

**Technical Tasks:**
- [ ] Modificar `addShape()` para aplicar regras de naming
- [ ] Adicionar listener em PropertyPanel para mudanças de texto
- [ ] Adicionar listener para upload de imagem
- [ ] Atualizar nome automaticamente quando conteúdo muda

**Estimated Effort:** 4 horas
**Blocked By:** Nada
**Blocks:** Nada

---

#### ISSUE #5: Layers Panel
**Descrição:**
Criar painel de camadas separado mostrando todas as shapes com opções de visibilidade e lock.

**User Story:**
> Como usuário, eu quero ver todas as minhas camadas em uma lista organizada com opções de mostrar/ocultar e travar, para que eu possa gerenciar elementos complexos facilmente.

**Mockup:**
```
┌─────────────────────┐
│  Camadas            │
├─────────────────────┤
│  👁️ 🔒 logo.png     │
│  👁️    Olá Mundo    │
│  👁️    Círculo 1    │
│  👁️    Fundo        │
└─────────────────────┘
```

**Acceptance Criteria:**
- [ ] Lista mostra todas as shapes em ordem
- [ ] Clicar em camada seleciona no canvas
- [ ] Ícone de olho mostra/oculta camada
- [ ] Ícone de cadeado trava/destrava camada
- [ ] Drag & drop reordena camadas (z-index)

**Technical Tasks:**
- [ ] Criar componente `LayersPanel.tsx`
- [ ] Adicionar propriedades `visible` e `locked` a Shape interface
- [ ] Implementar drag & drop com react-beautiful-dnd
- [ ] Canvas respeita `visible` ao renderizar
- [ ] Canvas ignora interações com shapes `locked`

**Estimated Effort:** 1 dia
**Blocked By:** Nada
**Blocks:** Nada

---

#### ISSUE #6: Simplificar Composition Bar
**Descrição:**
A barra superior tem muitos controles. Simplificar mantendo apenas o essencial.

**User Story:**
> Como usuário, eu quero uma interface limpa sem botões desnecessários, para que eu possa focar no trabalho criativo.

**Acceptance Criteria:**
- [ ] Composition bar mostra apenas: Aspect Ratio, Background
- [ ] Botão "Exportar" movido para menu ou canto superior direito
- [ ] Controles de alinhamento movidos para PropertyPanel
- [ ] UI mais limpa e respirável

**Technical Tasks:**
- [ ] Criar menu dropdown ou botão Export separado
- [ ] Mover controles de alinhamento para PropertyPanel
- [ ] Remover controles redundantes da composition bar
- [ ] Ajustar CSS para layout mais limpo

**Estimated Effort:** 4 horas
**Blocked By:** Nada
**Blocks:** Nada

---

### 🟢 P2 - DESEJÁVEL (Nice to Have)

#### ISSUE #7: Suporte a Áudio
**Descrição:**
Adicionar tipo de shape "audio" e track de áudio na timeline.

**User Story:**
> Como usuário, eu quero adicionar música de fundo ou narração ao meu vídeo, sincronizada com a timeline, para criar conteúdo mais rico.

**Acceptance Criteria:**
- [ ] Tab "Áudio" no AssetPanel permite upload
- [ ] Áudio aparece como track especial na timeline
- [ ] Playback sincronizado com timeline
- [ ] Controle de volume
- [ ] Trim de início/fim do áudio

**Technical Tasks:**
- [ ] Adicionar tipo `audio` à interface Shape
- [ ] Criar AudioTrack component para timeline
- [ ] Implementar HTMLAudioElement sincronizado com currentTime
- [ ] Visualização de waveform (opcional)
- [ ] Controles de volume e trim

**Estimated Effort:** 2 dias
**Blocked By:** ISSUE #3 (AssetPanel)
**Blocks:** Nada

---

#### ISSUE #8: Keyboard Shortcuts
**Descrição:**
Adicionar atalhos de teclado para ações comuns.

**User Story:**
> Como usuário, eu quero usar atalhos de teclado para ações rápidas, para aumentar minha produtividade.

**Shortcuts:**
- [x] `Space`: Play/Pause (já implementado)
- [ ] `Delete`: Remover shape selecionado
- [ ] `Ctrl+D`: Duplicar shape
- [ ] `Ctrl+Z`: Undo
- [ ] `Ctrl+Shift+Z`: Redo
- [ ] `Arrow keys`: Nudge position (1px)
- [ ] `Shift+Arrow`: Nudge position (10px)
- [ ] `Ctrl+C`: Copy
- [ ] `Ctrl+V`: Paste

**Technical Tasks:**
- [ ] Criar hook `useKeyboardShortcuts`
- [ ] Implementar cada atalho
- [ ] Adicionar modal de "Keyboard Shortcuts" (Help menu)

**Estimated Effort:** 1 dia
**Blocked By:** ISSUE #9 (Undo/Redo)
**Blocks:** Nada

---

#### ISSUE #9: Undo/Redo System
**Descrição:**
Implementar histórico de ações com undo/redo.

**User Story:**
> Como usuário, eu quero desfazer e refazer ações, para experimentar sem medo de perder trabalho.

**Acceptance Criteria:**
- [ ] Ctrl+Z desfaz última ação
- [ ] Ctrl+Shift+Z refaz ação
- [ ] Histórico limitado a 50 estados
- [ ] Performance não é afetada

**Technical Tasks:**
- [ ] Criar `useHistory` hook
- [ ] Serializar estado do app
- [ ] Implementar stack de undo/redo
- [ ] Integrar com todas as ações que modificam estado

**Estimated Effort:** 1-2 dias
**Blocked By:** Nada
**Blocks:** ISSUE #8

---

#### ISSUE #10: Export para MP4
**Descrição:**
Atualmente export é WebM. Adicionar opção de exportar direto para MP4.

**User Story:**
> Como usuário, eu quero exportar meu vídeo como MP4 sem precisar de ferramentas externas, para compartilhar facilmente.

**Acceptance Criteria:**
- [ ] Botão "Exportar MP4"
- [ ] Progress bar durante export
- [ ] Qualidade configurável
- [ ] Download automático ao finalizar

**Technical Tasks:**
- [ ] Integrar ffmpeg.wasm
- [ ] Implementar conversão WebM → MP4
- [ ] UI de progress
- [ ] Opções de qualidade (720p, 1080p, 4K)

**Estimated Effort:** 1 dia
**Blocked By:** Nada
**Blocks:** Nada

---

#### ISSUE #11: Templates de Animação Adicionais
**Descrição:**
Expandir biblioteca de presets de animação.

**User Story:**
> Como usuário, eu quero mais animações pré-definidas para aplicar rapidamente, sem precisar criar keyframes manualmente.

**Novos Presets:**
- [ ] Bounce In/Out
- [ ] Spin (360° rotation)
- [ ] Typewriter (para texto)
- [ ] Ken Burns (zoom lento em imagens)
- [ ] Shake
- [ ] Pulse
- [ ] Flip

**Technical Tasks:**
- [ ] Adicionar cada preset ao array em PropertyPanel
- [ ] Testar cada animação
- [ ] Categorizar presets (Entrada, Saída, Atenção)

**Estimated Effort:** 4 horas
**Blocked By:** ISSUE #1 (Keyframes)
**Blocks:** Nada

---

#### ISSUE #12: Curvas de Easing Visuais
**Descrição:**
Mostrar curva bezier visual ao editar easing de keyframes.

**User Story:**
> Como usuário, eu quero ver visualmente como minha animação vai acelerar/desacelerar, para ajustar o easing perfeitamente.

**Mockup:**
```
┌──────────────────┐
│  Easing: Custom  │
│                  │
│  ╱────╮          │
│ ╱      ╲         │
│╱        ╲____    │
│               ╲  │
└──────────────────┘
```

**Acceptance Criteria:**
- [ ] Modal com editor de curva bezier
- [ ] Pontos de controle arrastáveis
- [ ] Preview da animação
- [ ] Presets (ease-in, ease-out, etc)

**Technical Tasks:**
- [ ] Criar BezierCurveEditor component
- [ ] Implementar cubic-bezier function
- [ ] Salvar handles em keyframe data
- [ ] Aplicar na interpolação

**Estimated Effort:** 1-2 dias
**Blocked By:** ISSUE #1 (Keyframes)
**Blocks:** Nada

---

## 📊 ROADMAP VISUAL

```
Mês 1: FUNDAMENTOS
├─ Semana 1: [ISSUE #1] Keyframes System Fix ⚠️ CRÍTICO
├─ Semana 2: [ISSUE #2] Timeline Keyframes Visualization
├─ Semana 3: [ISSUE #3] AssetPanel Integration
└─ Semana 4: [ISSUE #4] Auto-Rename + [ISSUE #6] Simplify UI

Mês 2: FEATURES & POLISH
├─ Semana 1: [ISSUE #5] Layers Panel + [ISSUE #7] Audio Support
├─ Semana 2: [ISSUE #9] Undo/Redo + [ISSUE #8] Keyboard Shortcuts
├─ Semana 3: [ISSUE #10] MP4 Export + [ISSUE #11] Animation Templates
└─ Semana 4: [ISSUE #12] Easing Curves + Testing & Bug Fixes

Mês 3: POLISH & LAUNCH
├─ Semana 1-2: Performance Optimization
├─ Semana 3: User Testing & Feedback
└─ Semana 4: Documentation & Launch Prep
```

---

## 🎯 DEFINITION OF DONE

Para cada issue ser considerada "Done":
- [ ] Código implementado e testado
- [ ] Funciona sem bugs conhecidos
- [ ] UI/UX revisada (match com CapCut style)
- [ ] Performance aceitável (60fps)
- [ ] Code review feito
- [ ] Merged na branch main

---

## 📝 NOTAS & REFERÊNCIAS

### Referências Visuais CapCut:
1. **Asset Panel**: Grid de thumbnails, tabs no topo, upload button proeminente
2. **Timeline**: Tracks separados, keyframes como diamantes, zoom slider
3. **Property Panel**: Sections colapsáveis, keyframe buttons pequenos ao lado
4. **Canvas**: Fundo escuro, aspect ratio centralizado, controles minimalistas

### Decisões Técnicas:
- **React + TypeScript**: Manter stack atual
- **Canvas API**: Manter renderização atual
- **State Management**: useState por enquanto (considerar Zustand futuramente)
- **Styling**: CSS puro (funciona bem, não adicionar complexidade)

### Métricas de Sucesso:
- **Performance**: Manter 60fps com 20+ shapes
- **UX**: Task completion time < 30s para animação básica
- **Code Quality**: TypeScript strict mode sem erros

---

**Última Atualização:** 2025-01-24
**Versão:** 1.0
**Status:** 🔴 IN PROGRESS - Focus em ISSUE #1
