# Tinoco Synth 1.2 — resumo de funções e sons

Firmware customizado para M‑VAVE FM‑1, derivado da base Felucca 1.8.2. O pacote completo de instalação é `tinoco-synth-1.2.fwsc`; o arquivo isolado `.bin` que aparece no pacote de fontes é apenas para diagnóstico e não deve ser usado como pacote instalador.

## Funções

- Quatro tracks independentes. Toques curtos em `Home` percorrem seis telas: visão das quatro tracks; `MIXER` (K1 LEVEL, K2 PAN, K3 REV, K4 MUTE da track selecionada, com as quatro strips e `MIXER n/4` no rodapé); canal MIDI por track (1–16 ou `ALL`); oitava por track; `MUTE` (K1–K4 = T1–T4); BPM, swing e click/metrônomo. O knob `ALGORITHM` escolhe a track em todas elas. Manter `Home` pressionado preserva o acesso às configurações existentes.
- Página `GLOBAL FLT` na família FX oferece cutoff global, ressonância global e release global. Cutoff e ressonância globais respondem aos CC76 e CC77. Os parâmetros por track continuam disponíveis; CC72 segue controlando release individual. Release global em 64 é neutro.
- MIDI Learn permite atribuir **qualquer CC 0–119** a parâmetros e a ações (Tap Tempo, mute por track, cenas), inclusive os que têm função fixa: o vínculo aprendido ganha do mapa fixo. Mutes são persistentes e usam rampas para reduzir cliques ao silenciar/reativar.
- Envelope completo por CC: attack (73), decay (75), **sustain (78)** e release (72). CC64 é o pedal, não o sustain. Os CCs 79–119 cobrem LFO, drive, spread, mute, arp, sequência, voz/unison, glide, filtro, chord, oitava, quantize, transpose, escala, insert, aftertouch, slicer e prioridade (lista completa em `COMANDOS-MIDI-1.2.md`).
- Tap tempo em dois toques (`GLO` + `F4`); com clock externo silencioso os toques assumem e o clock volta para `INT`.
- Mute por track em quatro caminhos: `GLO` + tecla preta 1–4, `HOME` > `MUTE`, `HOME` > `MIXER` (K4) e MIDI Learn.
- Cenas pelas teclas: `GLO` + teclas brancas 9–13 (G4…D5) recuperam a cena da tecla; `REC` + a mesma tecla cicla A→B→C→D→nenhuma.
- Program Change seleciona timbres. O valor MIDI é zero-based: PC 9 (décimo valor na contagem humana) seleciona o décimo timbre da lista.
- Cenas A–D usam slots completos de projeto e podem ser recuperadas pelas teclas, por CC ou Program Change. O projeto guarda o estado do arranjo/configuração (tracks, padrões, automações e patches), não apenas um nome de som. Para acesso rápido, mantenha `SAVE` pressionado e toque `OPT1`–`OPT4` (A–D); `OPT5`/`OPT6` mostram `OPT EMPTY`. O toque curto em `SAVE` continua abrindo o salvamento normal; não há atribuição `REC+OPT`.
- `MENU > AUDIO > CLICK PAN` oferece `STEREO`, `SOM L/CLICK R` e `SOM R/CLICK L`. No modo solicitado, os timbres vão para a esquerda e o click para a direita; a configuração afeta somente o DAC/saída de fones/linha e é persistente.
- Inicialização exibe arte pixel-art com o título `TINOCO SYNTH` por cerca de 1,2 s e uma animação simples do sprite de peixe.

## Engines e conteúdo sonoro

Engines disponíveis incluem FM6, DRUM, PHYS (modelagem física), VOICE (formantes), GRAIN, SAMPLE, SLICE, DIGITAL e ADPCM.

Oito patches FM6 recuperados do banco Tinoco Synth v1.0 foram reintegrados: `GLASS BELL`, `ROUND BASS`, `BRASS SECT`, `SOFT PAD`, `WOOD BARS`, `DRAWBARS`, `NYLON PICK` e `DX-PIANO`.

Foram acrescentados `GM PIANO` e `GM DRUM` ao fim das listas de presets, preservando a posição dos presets antigos. `GM PIANO` usa o multisample de piano existente. `GM DRUM` é uma bateria sintetizada com mapa de notas General MIDI 35–81; não é um banco novo de samples de bateria nem um conjunto General MIDI completo.

## Validação e ressalvas

O build, a suíte host integral e os testes focados das funções desta versão estão funcionando normalmente. MIDI/clock, UI, telas, instalador e as funções principais do firmware foram validados, e as falhas históricas de renderização e memória foram corrigidas.

A instalação foi testada em um FM‑1 físico e funcionou normalmente. O aparelho precisa estar previamente no firmware original **V16**. Até o momento não foram encontradas falhas nos testes realizados, mas o Tinoco Synth continua sendo um firmware experimental. Bugs podem ocorrer; portanto, a instalação e o uso são por conta e risco de quem decidir testá-lo. Faça backup antes da atualização e mantenha uma forma de recuperação do firmware original.
