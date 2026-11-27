# Tinoco Synth FM-1 — correções de MIDI Learn (Tap/Mute), mute por track, teclas de cena e HOME > MIXER

Pacote: `tinoco-synth-1.2.fwsc` (identidade `FM-1_925`, loader de atualização incluído).
Base: Felucca 1.8.2 + as mudanças do Tinoco Synth 1.1 (banco FM6, GM PIANO/GM DRUM, GLOBAL FLT, splash).

## 1. Por que o Tap Tempo e o Mute "não funcionavam" no aparelho

Três defeitos independentes, todos no caminho do MIDI Learn:

1. **CCs reservados eram descartados em silêncio.** `ml_free_cc()` recusava os CCs 0, 1, 6, 11, 32, 38, 64,
   96–101 e 120–127 — exatamente os que pedais/footswitches e controladores costumam enviar (CC64 sustain,
   CC1 modulação, CC11 expressão, CC76/77 do próprio FM-1). O Learn ficava preso em `TAP: SEND CC` / `MUTE: SEND CC`
   sem qualquer mensagem de recusa: o aparelho "lia" o CC e não aplicava nada.
2. **A ordem do despacho impedia o Learn de ver o CC.** `midi_learned()` só era chamado no `default:` do
   `switch` de `midi_control()`. Mesmo que o CC fosse aceito, um CC com função fixa (1, 11, 64, 76, 77…) era
   consumido antes e nunca chegava ao vínculo aprendido.
3. **O Tap exigia três toques e um clock interno.** Com `CLK` em `USB`/`TRS` (ou um cabo sem clock) o GLO + F4
   respondia `TAP: CLK IS EXT` e não fazia nada.

## 2. O que mudou

### MIDI Learn de ações (Tap, Mute, Cena)
- Nova função `midi_action_cc()` roda **no início** de `midi_control()`: durante o Learn ela captura **qualquer**
  CC (0–119), inclusive os reservados, com mensagem imediata do que foi aprendido.
- Os vínculos de ação (TAP, MUTE por track, SCENE) são aplicados **antes** do mapa fixo de CCs, então um CC64
  aprendido como Tap funciona mesmo sendo o CC do sustain.
- `ml_action_learn()` aceita CC 0–119 para ações; o Learn de **parâmetros** continua recusando os CCs que o
  firmware usa (não faz sentido reescrever o mapa fixo por acidente).
- Tap por CC continua por borda: valor < 64 libera, o próximo ≥ 64 conta um toque.
- Mute por CC continua absoluto: ≥ 64 silencia, < 64 libera.

### Tap Tempo (GLO + F4)
- **Dois toques já definem o BPM** (antes eram três). A fórmula é `60000 / intervalo` entre o primeiro e o
  último toque da sequência (até 4 toques); 2 s sem toque reiniciam a sequência.
- Se `CLK` está em `USB`/`TRS` mas **não há pulso de clock** há mais de 500 ms (cabo fora, host parado), os
  toques assumem o tempo e o `CLK` volta para `INT`, com a mensagem `TAP: CLK INT`. Com clock realmente
  chegando o comportamento antigo é mantido: `TAP: CLK IS EXT`, o tempo externo não é sobrescrito.

### Mute por track (a opção que faltava para o multi layer)
Quatro caminhos, todos por track:
- **GLO + tecla preta 1–4**: alterna o mute (como antes), agora também aprendível por MIDI.
- **HOME > MUTE** (tela 5): K1–K4 silenciam T1–T4 de uma vez (girar à direita silencia, à esquerda libera).
- **HOME > MIXER** (tela 2): K4 é o MUTE da track selecionada.
- **MIDI Learn**: GLO + tecla preta da track escolhe o destino e o CC aprendido passa a silenciar/liberar
  aquela track; o mute também pode ser aprendido como parâmetro na página MIXER.

O mute continua com a rampa anti-clique e bloqueando notas novas, inclusive nos envios SPREAD.

### Cenas pelas teclas (REC + tecla)
- **GLO + teclas brancas 9–13** (G4, A4, B4, C5, D5) recuperam a cena atribuída a cada tecla. A cena é um
  projeto completo (A–D: BPM/globals, canais MIDI, sons e mix das quatro tracks, padrões, automação, chain).
- **REC + a mesma tecla** cicla a atribuição: A → B → C → D → nenhuma → A, com mensagem (`KEY 3: SCENE B`).
  A escolha é salva junto com as configurações (campo novo `keyscene`, formato de persistência PER5; quem vem
  do PER4 mantém favoritos e recebe o mapa padrão A B C D nenhuma).
- A camada GLO desenha as cinco teclas como células compactas (`1A 2B 3C 4D 5-`), destacando a que está sendo escolhida no Learn.

### Acesso rápido por SAVE + OPT (1.2.1)
- O salvamento normal não muda: toque curto em **SAVE** continua abrindo a área de SAVE/PROJECT para escolher a posição e salvar.
- Para carregar rapidamente, mantenha **SAVE** pressionado e toque uma tecla OPT: **OPT1 = projeto A**, **OPT2 = B**, **OPT3 = C** e **OPT4 = D**.
- **OPT5** e **OPT6** são reconhecidas, mas ficam vazias no formato atual de quatro projetos; o aparelho mostra `OPT EMPTY` e não toca a tecla.
- O combo é consumido antes do hold normal, portanto não executa UNDO e não altera as atribuições existentes de cenas por `GLO`/`REC`.

### HOME: segunda tela = MIXER (layout da imagem)
O toque curto em `HOME` percorre agora **seis** telas, na ordem:

| # | Tela | K1 | K2 | K3 | K4 |
|---|------|----|----|----|----|
| 1 | TRACKS | parâmetro 1 da track | 2 | 3 | 4 |
| 2 | **MIXER** | LEVEL | PAN | REV | MUTE |
| 3 | MIDI CH | canal da T1 | T2 | T3 | T4 |
| 4 | OCTAVE | oitava da T1 | T2 | T3 | T4 |
| 5 | **MUTE** | mute T1 | T2 | T3 | T4 |
| 6 | CLOCK | BPM | SWING | CLK | CLICK |

- A tela **MIXER** (tela 2) traz os quatro cards da track selecionada (LEVEL/PAN/REV/MUTE) e, abaixo, as
  quatro strips do mixer (nome do som, nível, PAN/REV, medidor), como na imagem de referência.
- O knob **ALGORITHM** escolhe qual track está sendo configurada, em qualquer tela — inclusive no MIXER.
- O rodapé mostra `MIXER n/4` com a track selecionada.

### CCs novos (a lista completa está em `release/COMANDOS-MIDI-1.2.md`)

| CC | Parâmetro | CC | Parâmetro |
|---|---|---|---|
| **78** | **SUSTAIN do envelope** | 92 | SEQ SWING |
| 79 | LFO RATE | 95 | SEQ GATE |
| 80 | LFO → PITCH | 102 | VOICE |
| 81 | LFO → FILTER | 103 | DETUNE |
| 82 | LFO → AMP | 104 | GLIDE MODE |
| 83 | DIST | 105 | ENV SYNC |
| 84 | SPRD | 106 | FILTER TYPE |
| 85 | MUTE da track | 107 | CHORD |
| 86 | ARP MODE | 108 | VOICING |
| 87 | ARP RATE | 109 | OCTAVE |
| 88 | ARP OCT | 110 | QUANTIZE |
| 89 | ARP GATE | 111 | TRANSPOSE |
| 90 | SEQ LEN | 112/113 | SCALE / ROOT |
| | | 114/115 | INSERT TYPE / MIX |
| | | 116 | AFTERTOUCH AMT |
| | | 117/118 | SLICER RATE / DEPTH |
| | | 119 | PRIORITY |

**CC64 continua sendo o pedal** (damper), não o sustain do envelope. O nível de sustentação do envelope é **CC78**.
Um parâmetro aprendido por MIDI Learn agora **ganha** do mapa fixo: aprender LEVEL em CC73 faz CC73 editar LEVEL
e ATTACK fica no painel.

## 3. Como conferir no aparelho
1. `HOME` uma vez: a segunda tela é o MIXER; gire `ALGORITHM` e veja o rodapé mudar de `MIXER 1/4` a `MIXER 4/4`.
2. Gire K4 no MIXER: a strip da track selecionada ganha o badge `MUTE` e o nível cai a zero.
3. `GLO` + tecla preta 1: T1 muda; envie o CC que você aprendeu e confirme que ele também muda.
4. `GLO` + F4 duas vezes no mesmo intervalo: o BPM do cabeçalho assume o tempo dos toques.
5. `GLO` + G4/A4/B4/C5/D5: cada tecla carrega a cena mostrada na célula correspondente.
6. `REC` + G4: a célula passa de `A` para `B` (a atribuição é salva ao soltar `REC`).
7. Envie CC78 e ouça o nível de sustentação do envelope mudar; envie CC64 e ouça o pedal (as notas ficam retidas).

## 4. Validação
Ver `release/VALIDATION-1.2.txt` para os números do build (tamanho da imagem, RAM, pool), o resultado dos
testes de host e o que não foi coberto.

## 5. CLICK PAN (1.2.1)
Em `MENU > AUDIO > CLICK PAN`, o click pode permanecer em **STEREO** (padrão) ou ser separado da música:
**SOM L/CLICK R** coloca todos os timbres no canal esquerdo e o metrônomo somente no direito; **SOM R/CLICK L** faz o inverso. A separação acontece apenas na saída DAC/line/headphone; USB audio, MIDI e o pan individual dos timbres continuam inalterados. A escolha é persistente.
