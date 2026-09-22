# Diagnóstico de Funcionalidades - Motion Canvas

## Status Atual (26/11/2025)

### ✅ Componentes que DEVEM estar funcionando:
1. **App.tsx** - Estado principal está correto
   - ✅ Gerenciamento de shapes
   - ✅ Gerenciamento de animações
   - ✅ Gerenciamento de áudio (MediaAsset, AudioTrack)
   - ✅ Funções: addShape, updateShapeProperty, addAnimation, etc.

2. **Canvas.tsx** - Renderização está OK
   - ✅ Desenho de formas (rect, circle, text, line, icon, image)
   - ✅ Drag & drop de objetos
   - ✅ Seleção de objetos
   - ✅ Animações visuais

3. **PropertyPanel.tsx** - Interface de propriedades está OK
   - ✅ Edição de propriedades
   - ✅ Adição de animações
   - ✅ Keyframes
   - ✅ Presets de animação

### ❌ Problemas Relatados:

1. **"Não consigo colocar objeto nenhum na timeline"**
   - Possível causa: AssetPanel não está chamando `onAddShape` corretamente
   - Possível causa: Timeline não está recebendo shapes corretamente

2. **"Subir imagens, audio"**
   - Possível causa: AssetPanel não tem input de arquivo visível
   - Possível causa: Funções de upload não estão conectadas

3. **"Controlar as propriedades"**
   - Possível causa: PropertyPanel não está recebendo shape selecionado
   - Possível causa: onUpdateProperty não está funcionando

### 🔍 Áreas para Verificar:

1. **AssetPanel** - Verificar se botões de adicionar formas estão chamando `onAddShape`
2. **Timeline** - Verificar se está recebendo `shapes` e renderizando corretamente
3. **Conexões App <-> Componentes** - Verificar se props estão sendo passadas corretamente

## Ações Necessárias:

### 1. Verificar AssetPanel
- [ ] Botões de formas devem chamar `onAddShape('rect')`, `onAddShape('circle')`, etc.
- [ ] Upload de imagens deve chamar `onAddMediaAsset(file)`
- [ ] Upload de áudio deve chamar `onAddMediaAsset(file)`

### 2. Verificar Timeline
- [ ] Deve renderizar track para cada shape em `shapes`
- [ ] Deve permitir clicar em animation blocks
- [ ] Deve permitir adicionar animações

### 3. Verificar PropertyPanel
- [ ] Deve mostrar propriedades quando `shape` não é null
- [ ] Inputs devem chamar `onUpdateProperty(prop, value)`
- [ ] Botões de animação devem chamar `onAddAnimation(anim)`

## Como Testar:

### Teste 1: Adicionar Forma
1. Clicar em botão "Retângulo" no AssetPanel
2. Deve aparecer um retângulo no canvas
3. Deve aparecer um track na timeline
4. Deve aparecer propriedades no PropertyPanel

### Teste 2: Upload de Imagem
1. Clicar em "Importar Mídia" no AssetPanel
2. Selecionar arquivo de imagem
3. Imagem deve aparecer na lista de mídia
4. Clicar na imagem deve adicioná-la ao canvas

### Teste 3: Editar Propriedades
1. Selecionar uma forma no canvas
2. PropertyPanel deve mostrar propriedades da forma
3. Alterar valor de X ou Y
4. Forma deve se mover no canvas

### Teste 4: Adicionar Animação
1. Selecionar uma forma
2. No PropertyPanel, configurar animação
3. Clicar em "Adicionar Animação"
4. Animation block deve aparecer na timeline
