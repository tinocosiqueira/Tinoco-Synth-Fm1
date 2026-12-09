# Tinoco Synth 1.2.1 — M‑VAVE FM‑1

Firmware customizado para M‑VAVE FM‑1, derivado da base Felucca 1.8.2. Este repositório reúne o pacote instalável, fontes e documentação do projeto.

**Identificação das variantes:** `1.2.1` é o firmware convencional, com USB Device. `1.2.1-HOST-2026.12.08` é o build experimental antigo com USB MIDI Host automático. `1.2.1-USB-MODE-2026.12.09` é a variante experimental atual, com `USB MODE` configurável, `DEVICE` como padrão e `HOST` selecionável no menu.

## Downloads

**Firmware pronto para instalação (1.2.1):** [tinoco-synth-1.2.1.fwsc](tinoco-synth-1.2.1.fwsc). É o pacote completo com app e loader. Não instale o arquivo `.bin` isolado que possa aparecer no pacote de fontes.

**Versão anterior (1.1):** [tinoco-synth-fm1-actions-scenes.fwsc](tinoco-synth-fm1-actions-scenes.fwsc).

**Fontes, testes e documentação da versão convencional:** [tinoco-synth-development-source-1.2.1.zip](tinoco-synth-development-source-1.2.1.zip).

**Fontes da variante Host automático antiga:** [tinoco-synth-development-source-1.2.1-usb-host.zip](tinoco-synth-development-source-1.2.1-usb-host.zip). Esse pacote é mantido para referência e não é a opção recomendada para uso diário, porque inicializa sempre em Host e impede o reconhecimento normal pelo computador.

**Firmware Host automático antigo:** [tinoco-synth-1.2.1-usb-host.fwsc](tinoco-synth-1.2.1-usb-host.fwsc). Ele não foi substituído. Consulte o [checksum antigo](SHA256SUMS-tinoco-synth-1.2.1-usb-host) antes de usar.

**Firmware USB MODE configurável:** [tinoco-synth-1.2.1-usb-host-device.fwsc](tinoco-synth-1.2.1-usb-host-device.fwsc). O padrão é `DEVICE`, preservando o uso com computador e editor. O modo `HOST` é selecionado em `MENU → SYSTEM → USB MODE`. USB Audio foi desativado para manter margem de RAM; USB MIDI e CDC continuam disponíveis em `DEVICE`.

**Fontes da variante USB MODE configurável:** [tinoco-synth-development-source-1.2.1-usb-host-device.zip](tinoco-synth-development-source-1.2.1-usb-host-device.zip). O pacote contém o código, testes e documentação necessários para reproduzir o perfil.

**Comandos MIDI:** [lista completa, CC a CC](COMANDOS-MIDI-1.2.md). **Mudanças desta versão:** [notas das correções](NOTAS-CORRECOES-1.2.md). **Resumo:** [funções e sons](RESUMO-TINOCO-SYNTH.md). **Validação:** [relatório de testes](VALIDATION-1.2.1.txt). **Integridade dos pacotes:** [checksums da versão convencional](SHA256SUMS-tinoco-synth-1.2.1) e [checksums da variante USB MODE](SHA256SUMS-tinoco-synth-1.2.1-usb-host-device).

## Novidades da 1.2

**MIDI Learn de Tap e Mute corrigido.** O Learn de ações passou a rodar antes do mapa fixo de CCs e não descarta mais CCs reservados (64, 1, 11, 76, 77…), que eram recusados em silêncio — a causa do "leu o comando mas não aplicou". Um parâmetro aprendido também passa a ter precedência sobre o mapa fixo.

**Tap tempo com dois toques.** `GLO` + `F4` define o BPM em dois toques. Com clock externo selecionado mas silencioso, os toques assumem o tempo e o clock volta para `INT`.

**Sustain do envelope por MIDI.** Até a 1.1 o único dos quatro estágios do envelope sem comando era o sustain (CC64 é o pedal, não ele). Agora é **CC78**, e os CCs 79–119 cobrem LFO, drive, spread, mute, arp, sequência, voz/unison, glide, filtro, chord, oitava, quantize, transpose, escala, insert, aftertouch, slicer e prioridade.

**Mute por track em quatro caminhos.** `GLO` + tecla preta 1–4, `HOME` > `MUTE` (K1–K4 = T1–T4), `HOME` > `MIXER` (K4) e MIDI Learn (CC por track). É a opção que faltava para o multi layer.

**Cenas pelas teclas.** `GLO` + teclas brancas 9–13 (G4…D5) recuperam a cena da tecla; `REC` + a mesma tecla cicla A→B→C→D→nenhuma, escolha salva nas configurações.

**Acesso rápido por SAVE.** O toque curto em `SAVE` continua abrindo o salvamento normal. Mantendo `SAVE` pressionado, as seis primeiras teclas brancas da esquerda funcionam como `OPT1`–`OPT6`; `OPT1`–`OPT4` piscam suavemente como opções disponíveis; ao tocar uma delas, ela permanece acesa e carrega diretamente o projeto A–D. A combinação é consumida e não toca nota nem executa UNDO. `OPT5` e `OPT6` exibem `OPT EMPTY` e também são consumidas. As atribuições existentes de cenas por `GLO`/`REC` permanecem intactas e não existe atribuição `REC+OPT`.

**HOME com sete telas, a segunda é o MIXER e a última é CLICK.** K1 LEVEL, K2 PAN, K3 REV, K4 MUTE da track selecionada, com as quatro strips abaixo e `MIXER n/4` no rodapé. O knob `ALGORITHM` escolhe a track em qualquer tela. Na tela `HOME > CLICK`, K1 seleciona `CLICK` (OFF/REC/ON), K2 o nível (LOW/MID/HIGH), K3 o COUNT-IN (OFF/1 BAR/2 BARS) e K4 o paneamento (STEREO, SOM L/CLICK R ou SOM R/CLICK L). Os valores são aplicados imediatamente e persistem nas configurações.

## Funções

**Tracks e Home.** Quatro tracks; telas Home para visualização, mixer, canal MIDI individual (1–16 ou `ALL`), oitava, mute e BPM/swing/click.

**Filtros globais.** Cutoff e ressonância globais respondem a CC76 e CC77; release global também está disponível. Os controles individuais de filtro e release continuam disponíveis.

**MIDI.** MIDI Learn permite atribuir CC a qualquer parâmetro e às ações (Tap Tempo, mute por track, cenas). O mute usa rampas para suavizar silenciamento e reativação. Program Change seleciona timbres; o valor é zero-based, portanto PC 9 seleciona o décimo timbre.

**Cenas.** Slots A–D de projeto podem ser recuperados pelas teclas (GLO + 9–13), por CC ou por Program Change e destinam-se a salvar/restaurar o estado completo do projeto.

**Inicialização.** Arte pixel-art com o título `TINOCO SYNTH` e animação curta.

## Sons

O firmware inclui engines FM6, DRUM, PHYS, VOICE, GRAIN, SAMPLE, SLICE, DIGITAL e ADPCM. O banco FM6 recuperado do Tinoco Synth v1.0 contém `GLASS BELL`, `ROUND BASS`, `BRASS SECT`, `SOFT PAD`, `WOOD BARS`, `DRAWBARS`, `NYLON PICK` e `DX-PIANO`.

Foram adicionados `GM PIANO` e `GM DRUM` ao fim das listas, sem deslocar presets antigos. O piano usa o multisample existente; a bateria é sintetizada e mapeia notas GM 35–81. Isso não constitui um banco General MIDI completo nem um novo banco de samples de bateria.

## Ferramenta web FM6

O repositório também inclui o [Tinoco Synth FM6 Editor](web/fm6-editor/), uma ferramenta web específica para converter bancos DX7, editar vozes FM6, organizar os slots B1-B32 e enviar bancos/vozes ao FM-1 por Web MIDI/SysEx. Consulte o [guia do editor](web/fm6-editor/README.md) para executar localmente e o [guia completo de conversão, envio e localização no FM-1](GUIA-EDITOR-FM6.md) para o procedimento físico no aparelho.

**Pacote de sons convertidos:** o banco [tinoco-fm6-solicitados.syx](web/fm6-editor/packs/tinoco-solicitados/tinoco-fm6-solicitados.syx), os [24 registros FM6 individuais](web/fm6-editor/packs/tinoco-solicitados/fm6/), o [manifesto de origem](web/fm6-editor/packs/tinoco-solicitados/manifest.csv) e o [relatório de conversão](web/fm6-editor/packs/tinoco-solicitados/RELATORIO.md) estão disponíveis para importação no editor. O banco ocupa B1–B24.

**Pacote anterior DX7 → FM6:** o banco [FM6_DX7_IMPORT.syx](web/fm6-editor/packs/dx7-import-20/FM6_DX7_IMPORT.syx), o [banco binário](web/fm6-editor/packs/dx7-import-20/FM6_DX7_IMPORT.bin), os [20 arquivos FM6 individuais](web/fm6-editor/packs/dx7-import-20/fm6/), o [relatório JSON](web/fm6-editor/packs/dx7-import-20/conversion_report.json) e as [instruções de importação](web/fm6-editor/packs/dx7-import-20/INSTRUCOES_IMPORTACAO.md) também estão disponíveis. Esse banco ocupa B1–B20.

## USB MIDI Host experimental

A variante atual `1.2.1-USB-MODE-2026.12.09` mantém o USB Device como padrão e acrescenta a opção persistente `MENU → SYSTEM → USB MODE`. Em `DEVICE`, o FM‑1 continua sendo reconhecido pelo computador e pelo editor. Em `HOST`, ele recebe MIDI de controladores USB, incluindo o SMC Pad Pocket. A escolha é salva ao fechar o menu e reaplicada depois do reinício.

A porta do FM‑1 não fornece VBUS de 5 V no modo Host. Use um hub USB alimentado ou um adaptador Host com fonte externa. USB Audio foi desativado neste perfil para preservar a margem de RAM; USB MIDI e CDC ficam disponíveis no modo Device. O pacote foi compilado com `FELUCCA_USB_HOST=1`, `FELUCCA_USB_HOST_DEFAULT=0`, `FELUCCA_CDC=1`, `FELUCCA_UAC=0` e `FELUCCA_UAC_AS_FIRST=0`.

A suíte automatizada validou enumeração direta e por hub, entrada e saída MIDI, desconexão, reconexão, troca para Device, CDC, loader e casos de erro. A alternância física com o SMC Pad Pocket ainda aguarda teste do usuário em um FM‑1 real. Leia o [procedimento completo](USB-MIDI-HOST-SMC-PAD.md).

## Validação e cautelas

O build, a suíte host integral e os testes focados desta versão estão funcionando normalmente. Foram validados MIDI/clock, interface, layout das telas, instalador e as funções principais do firmware, sem as falhas históricas de renderização e memória registradas em versões anteriores.

A instalação foi testada em um FM‑1 físico e funcionou normalmente. O requisito para a instalação é que o aparelho esteja primeiro no firmware original **V16**. Até o momento não foram encontradas falhas nos testes realizados, mas este é um firmware experimental: bugs podem ocorrer. Quem decidir testá-lo deve concordar que a instalação e o uso são por sua própria conta e risco. Faça backup antes de atualizar e mantenha uma forma de recuperação do firmware original.
