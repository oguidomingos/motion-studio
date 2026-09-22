# ✅ Checklist de Testes - Motion Canvas

## 🎯 OBJETIVO: Verificar que TODAS as funcionalidades estão funcionando

---

## 📱 TESTE 1: Interface Carrega
- [ ] Abro http://localhost:5175
- [ ] Vejo painel ESQUERDO (AssetPanel) com abas: Mídia, Áudio, Texto, Elementos
- [ ] Vejo área CENTRAL (Canvas) com fundo escuro e grid
- [ ] Vejo painel DIREITO (PropertyPanel) mostrando "Projeto"
- [ ] Vejo barra INFERIOR (Timeline) com controles de play
- [ ] Console do navegador SEM erros vermelhos

---

## 🟥 TESTE 2: Adicionar Retângulo
- [ ] Clico na aba **"Elementos"** no painel esquerdo
- [ ] Vejo botões: Retângulo, Círculo, Linha
- [ ] Clico no botão **"Retângulo"**
- [ ] Retângulo VERMELHO aparece no centro do canvas
- [ ] PropertyPanel direito mostra **"Rect 1"** no topo
- [ ] Timeline embaixo mostra novo **track "Rect 1"**

---

## 🔵 TESTE 3: Adicionar Círculo
- [ ] Na aba "Elementos", clico em **"Círculo"**
- [ ] Círculo VERMELHO aparece no canvas
- [ ] PropertyPanel mostra **"Circle 1"**
- [ ] Timeline mostra track **"Circle 1"**

---

## 🎨 TESTE 4: Mover Objeto (Drag)
- [ ] Clico e arrasto o retângulo no canvas
- [ ] Retângulo MOVE junto com o mouse
- [ ] Solto o mouse e retângulo para na nova posição

---

## 📝 TESTE 5: Editar Propriedade X
- [ ] Seleciono retângulo clicando nele
- [ ] PropertyPanel direito mostra "Rect 1"
- [ ] Seção "Posição & Tamanho" visível
- [ ] Altero campo **X** para **700**
- [ ] Retângulo MOVE para X=700 no canvas

---

## 🎭 TESTE 6: Editar Cor
- [ ] Com retângulo selecionado
- [ ] No PropertyPanel, seção "Visual"
- [ ] Vejo botão com cor atual
- [ ] Clico em botão de cor
- [ ] Vejo painel de cores
- [ ] Escolho COR VERDE (#06d6a0)
- [ ] Retângulo fica VERDE

---

## 📄 TESTE 7: Adicionar Texto
- [ ] Aba **"Texto"** no AssetPanel
- [ ] Clico em **"Inserir Título"**
- [ ] Texto "Text" aparece no canvas
- [ ] PropertyPanel mostra "Text 1"
- [ ] Altero campo "Texto" para **"TESTE"**
- [ ] Canvas mostra **"TESTE"**

---

## 🖼️ TESTE 8: Upload de Imagem
- [ ] Aba **"Mídia"** no AssetPanel
- [ ] Vejo área "Importar Mídia"
- [ ] Clico em "Importar Mídia"
- [ ] Seleciono arquivo .jpg ou .png
- [ ] Imagem aparece na **grade de mídia**
- [ ] Imagem aparece **automaticamente no canvas**

---

## 🎵 TESTE 9: Upload de Áudio
- [ ] Aba **"Áudio"** no AssetPanel
- [ ] Clico em "Importar Áudio"
- [ ] Seleciono arquivo .mp3
- [ ] Arquivo aparece na lista
- [ ] Clico no arquivo de áudio
- [ ] Track VERDE de áudio aparece na timeline

---

## 🎬 TESTE 10: Adicionar Animação Manual
- [ ] Seleciono retângulo no canvas
- [ ] PropertyPanel → Seção "Adicionar Animação"
- [ ] Configurações:
  - [ ] Propriedade: **X**
  - [ ] Tipo: **Entrada**
  - [ ] Valor Final: **900**
  - [ ] Duração: **2**
- [ ] Clico **"Adicionar Animação"**
- [ ] Bloco de animação AZUL aparece na timeline
- [ ] Nome do bloco: "X"

---

## ▶️ TESTE 11: Play Animação
- [ ] Clico botão **PLAY** na timeline (▶️)
- [ ] Retângulo ANIMA de posição atual para X=900
- [ ] Animação dura 2 segundos
- [ ] Indicador de tempo (linha vertical) move na timeline

---

## ⚡ TESTE 12: Preset "Slide Up"
- [ ] Seleciono círculo no canvas
- [ ] PropertyPanel → "Presets rápidos"
- [ ] Clico em **"Slide Up"**
- [ ] Bloco de animação aparece na timeline
- [ ] Clico PLAY
- [ ] Círculo desliza de BAIXO para CIMA

---

## 🎥 TESTE 13: Animação de Opacidade
- [ ] Seleciono texto no canvas
- [ ] PropertyPanel → "Adicionar Animação"
- [ ] Configurações:
  - [ ] Propriedade: **Opacity**
  - [ ] Tipo: **Saída**
  - [ ] Valor Final: **0**
  - [ ] Duração: **1**
  - [ ] Tempo Início: **2**
- [ ] Clico "Adicionar Animação"
- [ ] Clico PLAY
- [ ] Aos 2 segundos, texto começa a DESAPARECER

---

## 🔄 TESTE 14: Rotação
- [ ] Seleciono retângulo
- [ ] PropertyPanel → "Transformações"
- [ ] Altero **Rotação** para **45**
- [ ] Retângulo GIRA 45 graus no canvas

---

## 📐 TESTE 15: Escala
- [ ] Com retângulo selecionado
- [ ] PropertyPanel → "Transformações"
- [ ] Altero **Escala X** para **2**
- [ ] Retângulo fica 2x mais LARGO

---

## 🎨 TESTE 16: Sombra
- [ ] Seleciono círculo
- [ ] PropertyPanel → "Efeitos"
- [ ] Configurações:
  - [ ] Desfoque Sombra: **20**
  - [ ] Offset Y Sombra: **10**
- [ ] Círculo tem SOMBRA visível

---

## 📹 TESTE 17: Timeline - Arrastar Bloco
- [ ] Vejo blocos de animação na timeline
- [ ] Clico e arrasto um bloco de animação
- [ ] Bloco MOVE na linha do tempo
- [ ] Solto em nova posição
- [ ] Clico PLAY
- [ ] Animação começa no NOVO tempo

---

## 🎯 TESTE 18: Timeline - Redimensionar Bloco
- [ ] Vejo bloco de animação na timeline
- [ ] Passo mouse na BORDA DIREITA do bloco
- [ ] Cursor muda para resize
- [ ] Arrasto borda para direita
- [ ] Bloco fica MAIOR (duração aumenta)
- [ ] Clico PLAY
- [ ] Animação é mais LENTA

---

## 🗑️ TESTE 19: Remover Animação
- [ ] Vejo bloco de animação na timeline
- [ ] Passo mouse sobre o bloco
- [ ] Vejo botão **×** (fechar)
- [ ] Clico no **×**
- [ ] Bloco DESAPARECE da timeline

---

## 💾 TESTE 20: Exportar JSON
- [ ] Barra de menu no topo
- [ ] Clico em "Exportar JSON"
- [ ] Arquivo .json é BAIXADO
- [ ] Arquivo contém shapes e animações

---

## 🎉 RESULTADO FINAL:

### ✅ TODOS OS 20 TESTES PASSARAM?
**SIM** → A aplicação está 100% funcional! 🚀

**NÃO** → Anote quais testes falharam:

#### Testes que Falharam:
- Teste #_____: _____________________________
- Teste #_____: _____________________________
- Teste #_____: _____________________________

#### Erro no Console:
```
[Cole aqui qualquer erro do console do navegador]
```

---

## 📊 SCORE:

Total de testes passados: _____ / 20

- 20/20 = ✅ PERFEITO
- 15-19 = ⚠️ BOM (alguns ajustes)
- 10-14 = ⚠️ MÉDIO (vários problemas)
- 0-9 = ❌ CRÍTICO (muitos problemas)

---

## 🆘 Se Algo Falhar:

1. **Abra DevTools** (F12)
2. **Vá para aba Console**
3. **Execute a ação que falha**
4. **Copie o erro vermelho**
5. **Reporte com**:
   - Número do teste que falhou
   - Erro do console
   - O que esperava vs o que aconteceu
