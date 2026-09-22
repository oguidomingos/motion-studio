# Guia de Reconexão de Funcionalidades

## Problema Relatado:
"Praticamente nada funcionando como estava ontem, e isso está horrível. Não consigo colocar objeto nenhum na timeline, subir imagens, áudio, muito menos controlar as propriedades."

## Diagnóstico das Conexões (App.tsx)

### ✅ CORRETO - Props passadas para AssetPanel (linhas 684-689):
```tsx
<AssetPanel
  onAddShape={addShape}                    // ✅ Função existe
  mediaAssets={mediaAssets}                // ✅ State existe
  onAddMediaAsset={addMediaAsset}          // ✅ Função existe
  onAddAudioTrack={addAudioTrack}          // ✅ Função existe
/>
```

### ✅ CORRETO - Props passadas para Canvas (linhas 700-713):
```tsx
<Canvas
  shapes={shapes}                          // ✅ State existe
  selectedShapeId={selectedShapeId}        // ✅ State existe
  currentTime={currentTime}                // ✅ State existe
  onSelectShape={setSelectedShapeId}       // ✅ Setter existe
  onUpdateShape={updateShapeProperty}      // ✅ Função existe
  width={canvasWidth}                      // ✅ Computed value
  height={canvasHeight}                    // ✅ Computed value
  cameraAnimations={cameraAnimations}      // ✅ State existe
  backgroundType={backgroundType}          // ✅ State existe
  backgroundValue={backgroundValue}        // ✅ State existe
  backgroundColor={backgroundColor}        // ✅ State existe
  onCanvasReady={(el) => (canvasElementRef.current = el)}  // ✅ OK
/>
```

### ✅ CORRETO - Props passadas para Timeline (linhas 715-735):
```tsx
<Timeline
  shapes={shapes}                          // ✅ State existe
  currentTime={currentTime}                // ✅ State existe
  duration={duration}                      // ✅ State existe
  isPlaying={isPlaying}                    // ✅ State existe
  onTimeChange={setCurrentTime}            // ✅ Setter existe
  onPlayPause={togglePlayPause}            // ✅ Função existe
  onDurationChange={setDuration}           // ✅ Setter existe
  onUpdateAnimation={updateAnimation}      // ✅ Função existe
  cameraAnimations={cameraAnimations}      // ✅ State existe
  onUpdateCameraAnimation={updateCameraAnimation}  // ✅ Função existe
  onRemoveAnimation={removeAnimation}      // ✅ Função existe
  onRemoveCameraAnimation={removeCameraAnimation}  // ✅ Função existe
  height={timelineHeight}                  // ✅ State existe
  onHeightChange={setTimelineHeight}       // ✅ Setter existe
  onSelectShape={setSelectedShapeId}       // ✅ Setter existe
  selectedShapeId={selectedShapeId}        // ✅ State existe
  audioTracks={audioTracks}                // ✅ State existe
  onUpdateAudioTrack={updateAudioTrack}    // ✅ Função existe
  onRemoveAudioTrack={removeAudioTrack}    // ✅ Função existe
/>
```

### ✅ CORRETO - Props passadas para PropertyPanel (linhas 738-759):
```tsx
<PropertyPanel
  shape={selectedShape || null}            // ✅ Computed value
  currentTime={currentTime}                // ✅ State existe
  canvasWidth={canvasWidth}                // ✅ Computed value
  canvasHeight={canvasHeight}              // ✅ Computed value
  onUpdateProperty={(prop, value) => selectedShape && updateShapeProperty(selectedShape.id, prop, value)}  // ✅ OK
  onAddAnimation={(anim) => selectedShape && addAnimation(selectedShape.id, anim)}  // ✅ OK
  onUpdateAnimation={(animId, updates) => selectedShape && updateAnimation(selectedShape.id, animId, updates)}  // ✅ OK
  onRemoveAnimation={(animId) => selectedShape && removeAnimation(selectedShape.id, animId)}  // ✅ OK
  onAddCameraAnimation={addCameraAnimation}  // ✅ Função existe
  width={propertyPanelWidth}               // ✅ State existe
  onWidthChange={setPropertyPanelWidth}    // ✅ Setter existe
  aspectRatio={aspectRatio}                // ✅ State existe
  onAspectRatioChange={setAspectRatio}     // ✅ Setter existe
  backgroundType={backgroundType}          // ✅ State existe
  onBackgroundTypeChange={setBackgroundType}  // ✅ Setter existe
  backgroundColor={backgroundColor}        // ✅ State existe
  onBackgroundColorChange={setBackgroundColor}  // ✅ Setter existe
  backgroundValue={backgroundValue}        // ✅ State existe
  onBackgroundValueChange={setBackgroundValue}  // ✅ Setter existe
/>
```

## ✅ CONCLUSÃO: Todas as conexões estão CORRETAS!

## Então qual é o problema?

Se todas as conexões estão corretas, o problema pode ser:

1. **❌ Erro de JavaScript quebrando o render** - Tela preta
2. **❌ CSS escondendo elementos** - Elementos não visíveis
3. **❌ Componente não carregando** - Import quebrado
4. **❌ Erro de tipo TypeScript** - Build falhando

## Próximos Passos:

### 1. Verificar Console do Navegador
Abra o DevTools (F12) e verifique:
- ❌ Erros vermelhos no console?
- ❌ Warnings amarelos?
- ❌ Network requests falhando?

### 2. Verificar se App está renderizando
Abra http://localhost:5175 e verifique:
- ✅ AssetPanel visível à esquerda?
- ✅ Canvas visível no centro?
- ✅ PropertyPanel visível à direita?
- ✅ Timeline visível embaixo?

### 3. Testar Funcionalidades Básicas

#### Teste A: Adicionar Forma
1. No AssetPanel (painel esquerdo), aba "Elementos"
2. Clicar em botão "Retângulo"
3. **ESPERADO**: Retângulo vermelho aparece no canvas central
4. **SE NÃO FUNCIONAR**: Problema no `onAddShape`

#### Teste B: Selecionar Forma
1. Clicar no retângulo no canvas
2. **ESPERADO**: PropertyPanel mostra "Rect 1" e propriedades
3. **SE NÃO FUNCIONAR**: Problema no `onSelectShape` ou `setSelectedShapeId`

#### Teste C: Editar Propriedade
1. Com forma selecionada, no PropertyPanel
2. Alterar valor de "X" para 500
3. **ESPERADO**: Forma move para X=500 no canvas
4. **SE NÃO FUNCIONAR**: Problema no `onUpdateProperty` ou `updateShapeProperty`

#### Teste D: Upload de Imagem
1. No AssetPanel, aba "Mídia"
2. Clicar em "Importar Mídia"
3. Selecionar um arquivo .jpg ou .png
4. **ESPERADO**: Imagem aparece na lista de mídia E no canvas
5. **SE NÃO FUNCIONAR**: Problema no `onAddMediaAsset` ou `addMediaAsset`

#### Teste E: Adicionar Animação
1. Selecionar forma no canvas
2. No PropertyPanel, rolar até "Adicionar Animação"
3. Configurar: Propriedade=X, Valor Final=800, Duração=2
4. Clicar "Adicionar Animação"
5. **ESPERADO**: Bloco de animação aparece na Timeline
6. Clicar Play na Timeline
7. **ESPERADO**: Forma anima de X atual para X=800 em 2 segundos
8. **SE NÃO FUNCIONAR**: Problema no `onAddAnimation` ou rendering da Timeline

## Checklist de Depuração:

- [ ] Servidor Vite rodando em http://localhost:5175
- [ ] Página carrega sem erros no console
- [ ] AssetPanel visível
- [ ] Canvas visível
- [ ] PropertyPanel visível
- [ ] Timeline visível
- [ ] Botão "Retângulo" adiciona forma
- [ ] Clicar em forma seleciona e mostra propriedades
- [ ] Alterar propriedade move/modifica forma
- [ ] Upload de imagem funciona
- [ ] Adicionar animação cria bloco na timeline
- [ ] Play executa animações

## Se TUDO FALHAR:

Execute estes comandos para resetar completamente:

```bash
# Limpar cache
rm -rf node_modules/.vite
rm -rf dist

# Reinstalar dependências
npm install

# Rebuild
npm run dev
```

## Comandos de Teste Rápido:

```bash
# Verificar se há erros de TypeScript
npx tsc --noEmit

# Verificar se há erros de build
npm run build
```
