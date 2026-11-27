# Tinoco Synth FM‑1 — lista completa de comandos MIDI (firmware 1.2)

Firmware `Tinoco Synth 1.2` (base Felucca 1.8.2 + patches Tinoco), pacote `FM-1_925`.
Fontes conferidas: `firmware/src/midi_control.c`, `midi_learn.c`, `midi_clock.c`, `midi_uart.c`,
`firmware/bsp/chip/usb.c`, `seq.c`, `ui_layer.c`.

Legenda: **novo em 1.2** = implementado nesta versão; *(sem CC até 1.1)* = existia no painel mas não tinha comando MIDI.

---

## 0. Resumo do que mudou nesta versão

| Item | Antes (1.1) | Agora (1.2) |
|---|---|---|
| **SUSTAIN do envelope** | **não tinha CC** (o único dos quatro ADSR sem comando; CC64 é o pedal, não o sustain) | **CC 78** |
| LFO (rate e profundidades), DIST, SPRD, MUTE, ARP, sequência, VOICE, DETUNE, GLIDE MODE, ENV SYNC, FILTER TYPE, CHORD/VOICING, OCTAVE, QUANTIZE, TRANSPOSE, SCALE, ROOT, INSERT, AFTERTOUCH, SLICER, PRIO | sem CC | CCs 79–119 (tabela 3b) |
| MIDI Learn de parâmetro num CC já mapeado | o mapa fixo ganhava e o vínculo era ignorado em silêncio | o **vínculo aprendido ganha** do mapa fixo |
| MIDI Learn de Tap/Mute/Cena em CC reservado (64, 1, 11…) | recusado em silêncio | aceito (qualquer CC 0–119) |
| Tap tempo | 3 toques, só com CLK interno | **2 toques**; com clock externo silencioso os toques assumem (`TAP: CLK INT`) |

---

## 1. Entradas e roteamento

| Entrada | Estado | Observação |
|---|---|---|
| USB MIDI (EP1 OUT, cable 0) | ativa | mensagens de canal, realtime e SysEx |
| TRS MIDI IN (UART1, 31250 baud) | ativa | canal + Clock/Start/Continue/Stop; **ignora SysEx e system common** |
| `MIDI IN` (menu) | herdado, não lido | os dois barramentos escutam ao mesmo tempo |

Roteamento (`MIDI IN`): `CH1‑4` (padrão), `SEL` (todos os canais → track selecionada), `CH5‑8`, `CH9‑12`,
`CH13‑16`, `TRACK` (por track: canal 1–16, `ALL`, `OFF`, `OMNI`).
**Mensagem de canal vinda de um canal não roteado é descartada** — inclusive CCs aprendidos.

---

## 2. Mensagens de canal recebidas

| Mensagem | Status | Função |
|---|---|---|
| Note Off | 0x8n | nota off (com pedal: fica retida) |
| Note On (vel 0 = off) | 0x9n | nota on; acorde/harmonia da track; GM Drum mapeia 35–81 na track DRUM |
| Poly Aftertouch | 0xAn | ignorado |
| Control Change | 0xBn | tabelas 3a, 3b, 4 |
| Program Change | 0xCn | timbre da track que o canal toca — **zero‑based** (PC 0 = 1º, PC 9 = 10º) |
| Channel Aftertouch | 0xDn | fonte `AT` da matriz de modulação |
| Pitch Bend | 0xEn | ±2 semitons; faixa por RPN 0 (0–24 semitons + 0–99 cents) |

---

## 3a. Mapa CC fixo — envelope, filtro, mixagem (sempre ativo)

Aplicado à(s) track(s) que o canal toca; valor 0–127 escalado na faixa do parâmetro; entra na automação (motion).

| CC | Parâmetro | Observação |
|---|---|---|
| 5 | GLIDE | |
| 7 | LEVEL | |
| 10 | PAN | 0 = esquerda, 64 = centro, 127 = direita |
| 71 | Ressonância do engine | depende do engine |
| 72 | RELEASE | |
| 73 | ATTACK | |
| 74 | Cutoff / brilho do engine | depende do engine |
| 75 | DECAY | |
| **78** | **SUSTAIN (nível do envelope)** | **novo em 1.2** |
| 91 | REVERB send | |
| 93 | CHORUS send | |
| 94 | DELAY send | |

`CC74`/`CC71` por engine: ANALOG CUT/RES, FM6 MLVL/RES(nenhuma), PHYS BRIT, DRUM TONE, VOICE Q, SAMPLE CUT,
LOFI TONE, NOISE FREQ/RES, GRAIN TONE, SLICE TONE; ADPCM e WHEEL não têm (CC ignorado).

> **CC64 é o pedal (damper)**, não o sustain do envelope. Quem quiser o nível de sustentação usa **CC78**.

## 3b. Mapa CC fixo — extensão 1.2 (LFO, drive, ARP, sequência, voz)

Todos novos em 1.2, mesma semântica (0–127 → faixa do parâmetro, por track roteada, gravável na automação).

| CC | Parâmetro | Para que serve |
|---|---|---|
| 79 | LFO RATE | velocidade do LFO |
| 80 | LFO → PITCH | profundidade no pitch (vibrato) |
| 81 | LFO → FILTER | profundidade no filtro |
| 82 | LFO → AMP | profundidade na amplitude (tremolo) |
| 83 | DIST | drive/distorção da track |
| 84 | SPRD (SPREAD) | abertura dos voos em POLY/UNISON |
| 85 | MUTE | ≥64 silencia a track, <64 libera |
| 86 | ARP MODE | OFF / UP / DN / UPDN / RND / ORD / REPEAT |
| 87 | ARP RATE | divisão do arpejo |
| 88 | ARP OCT | oitavas do arpejo |
| 89 | ARP GATE | duração das notas do arpejo |
| 90 | SEQ LEN | comprimento da sequência da track |
| 92 | SEQ SWING | swing da sequência |
| 95 | SEQ GATE | gate dos passos |
| 102 | VOICE | vozes / unison |
| 103 | DETUNE | desafinação do unison |
| 104 | GLIDE MODE | RATE / TIME (como o glide segue o tempo) |
| 105 | ENV SYNC | ATK/DEC/REL como valores de tempo do tempo (BPM) |
| 106 | FILTER TYPE | LP / BP / HP (ANALOG) |
| 107 | CHORD | teclas de acorde ON/OFF |
| 108 | VOICING | voicing do acorde |
| 109 | OCTAVE | deslocamento de oitava da track (−3…+3) |
| 110 | QUANTIZE | OFF / SNAP / WHITE / SEQ / SEQ+T |
| 111 | TRANSPOSE | transposição da track |
| 112 | SCALE | escala |
| 113 | ROOT | tônica da escala |
| 114 | INSERT TYPE | OFF / SOFT / HARD / FOLD / FUZZ / CRUSH / PHASR / FLANG / CHOR |
| 115 | INSERT MIX | mix do insert |
| 116 | AFTERTOUCH AMT | quantidade de aftertouch |
| 117 | SLICER RATE | rate do slicer |
| 118 | SLICER DEPTH | profundidade do slicer |
| 119 | PRIO (PRIORITY) | prioridade de vozes |

Fora do mapa (reservados): 96–101 (NRPN/data inc/dec) e 120–127 (channel mode).

## 4. CCs com função própria (não são parâmetros)

| CC | Função |
|---|---|
| 1 | Mod wheel → fonte `MW` da matriz de modulação (também sai por MIDI OUT) |
| 11 | Expression → fonte `EXPR` |
| 64 | **Pedal de sustain** (≥64 liga, <64 solta; não retém a track DRUM) |
| 76 | **Filtro GLOBAL — cutoff** (aplicado uma vez, global) |
| 77 | **Filtro GLOBAL — ressonância** (global) |
| 98 / 99 | Seleção NRPN (cancela o RPN pendente) |
| 100 / 101 | RPN LSB / MSB |
| 6 / 38 | Data Entry MSB/LSB — só RPN 0 (faixa de bend) |
| 120 | All Sound Off (ignora o pedal) |
| 121 | Reset All Controllers (bend, wheel, RPN, pedal; mantém a faixa de bend) |
| 123 | All Notes Off (release normal, honra o pedal) |
| 0, 32 | Bank Select — reservado, ignorado |
| 96, 97 | Data Increment/Decrement — reservado, ignorado |

---

## 5. Realtime / sincronismo

| Mensagem | Status | Função |
|---|---|---|
| Clock 0xF8 | ativo | avança sequenciador/arp/click e mede o BPM |
| Start 0xFA | ativo | transporte: passo zero |
| Continue 0xFB | ativo | transporte: mantém o passo |
| Stop 0xFC | ativo | transporte: para |
| 0xF2, 0xF3, 0xF6, 0xF9, 0xFD, 0xFE, 0xFF | — | ignorados |

`CLK` = `INT` / `USB` / `TRS`. Sem clock externo por 500 ms o transporte para e a nota presa é liberada.
**Tap tempo (1.2):** com clock externo realmente chegando (`TAP: CLK IS EXT`) o tempo não muda; com clock
selecionado e silencioso os toques assumem e o clock volta para `INT` (`TAP: CLK INT`).

## 6. SysEx (somente USB)

- Protocolo do editor web (F0 … F7), v2: parâmetros, presets, motion, MIDI Learn.
- Bootloader/OTA: `F0 22 24 35 7D F7` (uBoot) e `F0 22 24 35 7D 7F F7` (OTA).
- TRS nunca aceita SysEx.

---

## 7. MIDI Learn (16 posições persistentes)

Ativação: **GLO + D4** (LEARN). Gire um knob (parâmetro) ou arme uma ação → envie o CC → vínculo criado.
`OCT−` apaga o vínculo da ação selecionada; `OCT+` ou GLO + D4 saem; `MENU > MIDI > LEARN CLEAR` apaga todos.

- **Parâmetros:** qualquer CC **0–119** pode ser aprendido, **inclusive os que já têm função fixa** (5, 7, 10,
  71–75, 78–95, 91…): em 1.2 o **vínculo aprendido tem precedência** sobre o mapa fixo (em 1.1 o mapa ganhava e
  o vínculo era ignorado em silêncio). CCs 0, 6, 32, 38, 96–101 e 120–127 continuam reservados ao protocolo.
- **Ações** (também qualquer CC 0–119, inclusive 64, 1, 11 — o caso típico de footswitch e pedal):

| Ação | Como armar | Entrada | Semântica |
|---|---|---|---|
| **TAP TEMPO** | GLO + D4, depois **F4** | CC | borda: <64 libera, ≥64 conta um toque |
| **MUTE T1…T4** | GLO + D4, depois tecla preta 1–4 | CC | absoluto: ≥64 muta, <64 libera |
| **SCENE 1…5** | GLO + D4, depois tecla branca 9–13 (G4…D5) | CC **ou** PC | CC na borda de subida; PC aprendido fica reservado à cena |

---

## 8. MIDI OUT (somente USB)

| Evento | Quando |
|---|---|
| Note On / Note Off | teclas do painel (respeitando chord/harmonia) |
| Channel Pressure (0xDn) | aftertouch das teclas (SENS da track) |
| CC1 | movimento do mod wheel |

Não há clock out, CC out de knobs nem MIDI THRU do TRS (o jack é só IN).

---

## 9. Referência rápida do painel (o que também dá para fazer por MIDI)

| Função | Painel | MIDI |
|---|---|---|
| Tap tempo | GLO + F4 (2 toques) | CC aprendido (borda) |
| Mute da track | GLO + tecla preta 1–4; HOME > MUTE (K1–K4); HOME > MIXER (K4) | CC85 (fixo) ou CC aprendido por track |
| Nível / pan / sends | HOME > MIXER (K1–K3) | CC7 / CC10 / CC91·93·94 |
| Envelope | páginas ENV | CC73 / CC75 / **CC78** / CC72 |
| Filtro | páginas FILTER | CC74 / CC71 (+ CC76/77 globais) |
| Cena (projeto A–D) | GLO + tecla 9–13; REC + tecla para atribuir; SAVE mantido + OPT1–OPT4 para acesso rápido | CC/PC aprendido |
| Roteamento do click | MENU > AUDIO > CLICK PAN: STEREO / SOM L-CLICK R / SOM R-CLICK L | — (configuração local) |
| Canal MIDI por track | HOME > MIDI CH | — (configuração local) |
| Oitava por track | HOME > OCTAVE | CC109 |

---

## 10. O que continua sem MIDI (por decisão de projeto)

- **Bank Select** (CC0/32): um banco por lista de timbres; não implementado.
- **Escolha do canal MIDI por track** (`HOME > MIDI CH`), **clock source** e **click/metrônomo**: são
  configurações de aparelho, não parâmetros de som — ficam no painel (o SysEx do editor cobre o resto).
- **Seleção de cena por número fixo** (CC/PC sem Learn): use MIDI Learn; não há CC fixo para cena, para não
  roubar um CC de uso geral.
- **Poly aftertouch**, **MPE**, **MIDI 2.0**, **Song Position Pointer**: não implementados.
- **Trilha de automação por CC arbitrário**: só os parâmetros do mapa fixo e os aprendidos entram na automação.
