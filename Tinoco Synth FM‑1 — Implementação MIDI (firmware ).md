# Tinoco Synth FM‑1 — Implementação MIDI (firmware `tinoco-synth-fm1-actions-scenes`)

Base: Felucca 1.8.2 + patches Tinoco (Tap, Mute, Cenas, filtro global).
Fontes verificadas: `firmware/src/midi_control.c`, `midi_learn.c`, `midi_clock.c`, `midi_uart.c`,
`firmware/bsp/chip/usb.c`, `seq.c` (`events_block`, `midi_targets_for_channel`), `ui_layer.c` (`glo_tap`, `midi_action_poll`).

## 1. Entradas

| Entrada | Estado | Observação |
|---|---|---|
| USB MIDI (EP1 OUT, cable 0) | ativa | recebe mensagens de canal, realtime, SysEx |
| TRS MIDI IN (UART1, 31250 baud) | ativa | recebe mensagens de canal + Clock/Start/Continue/Stop; **ignora SysEx e system common** |
| `MIDI IN` (menu, USB/TRS) | herdado, **não lido** | os dois barramentos escutam ao mesmo tempo |

Roteamento (`MIDI IN`): `CH1‑4` (padrão), `SEL` (todos os canais → track selecionada), `CH5‑8`, `CH9‑12`, `CH13‑16`, `TRACK`
(por track: canal 1–16, `ALL`, `OFF`, `OMNI`). **Mensagem de canal vinda de um canal não roteado é descartada** — inclusive CCs aprendidos.

## 2. Mensagens de canal recebidas

| Mensagem | Status | Função |
|---|---|---|
| Note Off | 0x8n | nota off (com pedal: fica retida) |
| Note On (vel 0 = off) | 0x9n | nota on; acorde/harmonia da track; GM Drum mapeia notas 35–81 na track DRUM |
| Poly Aftertouch | 0xAn | ignorado |
| Control Change | 0xBn | ver tabelas 3 e 4 |
| Program Change | 0xCn | seleciona timbre da track que o canal toca — **zero‑based** (PC 0 = 1º timbre, PC 9 = 10º) |
| Channel Aftertouch | 0xDn | fonte `AT` da matriz de modulação |
| Pitch Bend | 0xEn | ±2 semitons por padrão; faixa ajustável por RPN 0 (0–24 semitons + 0–99 cents) |

## 3. Mapa CC padrão (fixo, sempre ativo)

Aplicado à(s) track(s) que o canal toca; valor 0–127 escalado na faixa do parâmetro; entra na automação (motion).

| CC | Parâmetro |
|---|---|
| 5 | GLIDE |
| 7 | LEVEL |
| 10 | PAN |
| 71 | Ressonância/filtro próprio do engine (se existir) |
| 72 | RELEASE |
| 73 | ATTACK |
| 74 | Cutoff/brilho próprio do engine (se existir) |
| 75 | DECAY |
| 91 | REVERB send |
| 93 | CHORUS send |
| 94 | DELAY send |

`CC74`/`CC71` dependem do engine (ex.: ANALOG CUT/RES, FM6 MLVL, PHYS BRIT, DRUM TONE, VOICE Q, SAMPLE CUT, LOFI TONE, NOISE FREQ/RES, GRAIN TONE, SLICE TONE; ADPCM e WHEEL não têm).

## 4. CCs com função própria

| CC | Função |
|---|---|
| 1 | Mod wheel → fonte `MW` da matriz de modulação (também sai por MIDI OUT) |
| 11 | Expression → fonte `EXPR` (invertida internamente) |
| **76** | **Filtro GLOBAL — cutoff** (Tinoco; aplicado uma vez, global) |
| **77** | **Filtro GLOBAL — ressonância** (Tinoco; aplicado uma vez, global) |
| 64 | Sustain pedal (≥64 liga; <64 solta; não retém tracks de bateria) |
| 98 / 99 | Seleção NRPN (cancela o RPN pendente) |
| 100 / 101 | RPN LSB / MSB |
| 6 / 38 | Data Entry MSB/LSB — só RPN 0 (bend range: semitons / cents) |
| 120 | All Sound Off (ignora o pedal) |
| 121 | Reset All Controllers (bend, wheel, RPN, pedal; mantém a faixa de bend) |
| 123 | All Notes Off (release normal, honra o pedal) |
| 0, 32 | Bank Select — **reservado, não implementado** (ignorado) |
| 96, 97 | Data Increment/Decrement — **reservado, não implementado** (ignorado) |

## 5. Realtime / sincronismo

| Mensagem | Status | Função |
|---|---|---|
| Clock | 0xF8 | avança o sequenciador/arp/click; mede o tempo (BPM) |
| Start | 0xFA | transporte: passo zero |
| Continue | 0xFB | transporte: mantém o passo |
| Stop | 0xFC | transporte: para |
| 0xF2, 0xF3, 0xF6, 0xF9, 0xFD, 0xFE, 0xFF | — | ignorados |

`CLK` (GLOBAL/CLOCK) = `INT` / `USB` / `TRS`. Só o barramento escolhido fornece clock/transporte (filtro por fonte).
Sem clock externo por 500 ms: o transporte para e a nota presa é liberada (`clock_lost`). Com `CLK = EXT` o Tap Tempo não atua.

## 6. SysEx (somente USB)

- Protocolo do editor web (F0 … F7), v2 — leitura/escrita de parâmetros, presets, motion, MIDI Learn.
- Chave de bootloader/OTA: `F0 22 24 35 7D F7` (entra no uBoot) e `F0 22 24 35 7D 7F F7` (OTA).
- TRS nunca aceita SysEx.

## 7. MIDI Learn (16 posições persistentes)

Ativação: **GLO + D4** (LEARN). Gira um knob → envia o CC → vínculo criado. `OCT−` apaga o vínculo da ação
selecionada; `OCT+` ou GLO+D4 saem. `MENU > MIDI > LEARN CLEAR` apaga todos.

CCs **não aprendíveis**: 0, 1, 6, 11, 32, 38, 64, 96–101, 120–127.
Ações aprendíveis (ocupam as mesmas 16 posições):

| Ação | Como armar | Entrada aceita | Semântica |
|---|---|---|---|
| **TAP TEMPO** | GLO + D4, depois **F4** na camada GLO | CC | borda: <64 libera, ≥64 conta um toque |
| MUTE T1…T4 | GLO + D4, depois tecla preta 1–4 | CC | absoluto: ≥64 muta, <64 libera |
| SCENE A…D | GLO + D4, depois tecla branca A–D | CC **ou** PC | CC dispara na borda de subida; PC aprendido fica reservado à cena |

## 8. Tap Tempo — detalhes

1. **Aprender**: mantenha **GLO**, toque **D4** (LEARN), na camada GLO toque **F4** (TAP) — o display mostra `TAP: SEND CC`.
   Envie o CC desejado. Confirmação: `CC nn -> TAP TEMPO`. O vínculo é salvo nas settings e sobrevive a reboot.
2. **Uso**: cada CC ≥64 **após** um CC <64 conta um toque (`TAP: SEND CC` exige borda; manter 127 não gera toques repetidos).
   O CC precisa chegar num canal que o `MIDI IN` esteja roteando.
3. **Cálculo** (`glo_tap`): a partir do **3º toque**; usa os **4 últimos** toques; silêncio > 2 s reinicia a contagem.
   BPM = 60000 × (n−1) / (Δt), limitado a **40–240 BPM**. O LED/valor de BPM pisca por 40 frames.
4. **Restrição**: só com `CLK = INT`. Com clock externo o display mostra `TAP: CLK IS EXT` e nada acontece.
5. O mesmo algoritmo é usado pelo **F4 físico** na camada GLO (o botão TAP aparece esmaecido quando o clock é externo).

## 9. MIDI OUT (somente USB)

O FM‑1 também transmite, no canal da track:

| Evento | Quando |
|---|---|
| Note On / Note Off | teclas do painel (respeitando chord/harmonia) |
| Channel Pressure (0xDn) | aftertouch das teclas (SENS da track) |
| CC1 | movimento do mod wheel |

Não há **clock out**, **CC out de knobs** nem **MIDI THRU** do TRS. A saída TRS não existe (jack é só IN).

## 10. Limitações conhecidas

- Bank Select (CC0/32) não implementado: um banco só por lista de timbres.
- Poly aftertouch ignorado; SysEx ignorado no TRS.
- `MIDI IN` (USB/TRS) é herdado e não lido: ambos os barramentos ficam sempre ativos.
- Sem MIDI 2.0, sem MPE, sem Song Position Pointer.
