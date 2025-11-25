# Plano de Refatoração UI - Estilo CapCut

## 🎯 Objetivo
Redesenhar a UI para ser mais limpa, intuitiva e profissional, inspirada no CapCut.

## 📋 Mudanças Prioritárias

### 1. Sistema de Keyframes Estilo Premiere ⭐⭐⭐ (CRÍTICO)
- [ ] Adicionar botão de keyframe ao lado de cada propriedade
- [ ] Keyframes são criados automaticamente ao alterar valor com botão ativo
- [ ] Cada propriedade tem seus próprios keyframes independentes
- [ ] Mostrar indicadores de keyframe na timeline por propriedade

### 2. Auto-rename de Camadas ⭐⭐⭐ (CRÍTICO)
- [ ] Texto: usar conteúdo do texto como nome
- [ ] Imagem: usar nome do arquivo
- [ ] Formas: manter padrão atual

### 3. Novo AssetPanel ⭐⭐ (IMPORTANTE)
- [ ] Abas: Mídia, Áudio, Texto
- [ ] Seção "Elementos" para formas
- [ ] Seção "Suas Mídias" para uploads
- [ ] Upload de áudio funcional

### 4. Suporte a Áudio ⭐⭐ (IMPORTANTE)
- [ ] Adicionar tipo 'audio' aos shapes
- [ ] Track de áudio na timeline
- [ ] Player de áudio sincronizado

### 5. Simplificar UI ⭐ (DESEJÁVEL)
- [ ] Remover composition-bar (mover para menus contextuais)
- [ ] Consolidar controles de export
- [ ] Layout mais limpo

## 🚀 Implementação em Fases

### Fase 1: Keyframes (AGORA)
1. Criar componente KeyframeButton
2. Refatorar PropertyPanel para usar keyframes individuais
3. Atualizar Timeline para mostrar keyframes por propriedade

### Fase 2: Assets & Layers
1. Implementar AssetPanel
2. Auto-rename de camadas
3. Reorganizar sidebar

### Fase 3: Áudio
1. Adicionar tipo audio
2. Upload de áudio
3. Timeline de áudio

### Fase 4: Polish
1. Limpar UI
2. Melhorar UX
3. Testes finais

## 📝 Arquivos Criados
- ✅ AssetPanel/AssetPanel.tsx
- ✅ AssetPanel/AssetPanel.css
- ✅ KeyframeButton.tsx
- ✅ KeyframeButton.css

## 📝 Arquivos a Modificar
- [ ] App.tsx (integrar AssetPanel)
- [ ] PropertyPanel.tsx (keyframes)
- [ ] Timeline.tsx (keyframes por propriedade)
- [ ] Sidebar.tsx (substituir por AssetPanel)

## 💡 Notas
- Mudanças incrementais para não quebrar funcionalidades existentes
- Testar cada fase antes de avançar
- Manter compatibilidade com projetos salvos
