# Tinoco Synth 1.1 — M‑VAVE FM‑1



Firmware customizado para M‑VAVE FM‑1, derivado da base Felucca 1.8.2. Este repositório reúne o pacote instalável, fontes e documentação do projeto.



## Downloads



**Firmware pronto para instalação:** [tinoco-synth-fm1-actions-scenes.fwsc](tinoco-synth-fm1-actions-scenes.fwsc). É o pacote completo com app e loader. Não instale o arquivo `.bin` isolado que possa aparecer no pacote de fontes.



**Fontes, testes e documentação:** [tinoco-synth-development-source.zip](tinoco-synth-development-source.zip).



**Resumo:** [funções e sons](RESUMO-TINOCO-SYNTH.md). **Validação:** [relatório de testes](VALIDATION-1.1.txt). **Integridade:** [checksums SHA-256](SHA256SUMS-tinoco-synth-actions).



## Funções



**Tracks e Home.** Quatro tracks; telas Home para visualização, canal MIDI individual (1–16 ou `ALL`), oitava, BPM, swing e click/metrônomo.



**Filtros globais.** Cutoff e ressonância globais respondem a CC76 e CC77; release global também está disponível. Os controles individuais de filtro e release continuam disponíveis.



**MIDI.** MIDI Learn permite atribuir CC ao Tap Tempo e ao mute individual de cada track. O mute usa rampas para suavizar silenciamento e reativação. Program Change seleciona timbres; o valor é zero-based, portanto PC 9 seleciona o décimo timbre.



**Cenas.** Slots A–D de projeto podem ser recuperados por CC ou Program Change e destinam-se a salvar/restaurar o estado completo do projeto.



**Inicialização.** Arte pixel-art com o título `TINOCO SYNTH` e animação curta.



## Sons



O firmware inclui engines FM6, DRUM, PHYS, VOICE, GRAIN, SAMPLE, SLICE, DIGITAL e ADPCM. O banco FM6 recuperado do Tinoco Synth v1.0 contém `GLASS BELL`, `ROUND BASS`, `BRASS SECT`, `SOFT PAD`, `WOOD BARS`, `DRAWBARS`, `NYLON PICK` e `DX-PIANO`.



Foram adicionados `GM PIANO` e `GM DRUM` ao fim das listas, sem deslocar presets antigos. O piano usa o multisample existente; a bateria é sintetizada e mapeia notas GM 35–81. Isso não constitui um banco General MIDI completo nem um novo banco de samples de bateria.



## Validação e cautelas



Build e testes focados das funções novas passaram, assim como a simulação local do pacote instalador. A suíte integral ainda apresenta falhas registradas no relatório, incluindo UI, renders de referência e memória de engines.



**A instalação e o downgrade não foram testados em hardware. O erro 258 não foi reproduzido nem está comprovadamente corrigido; o retorno ao firmware original também não foi confirmado.** Faça backup antes de atualizar. A compatibilidade física de troca de firmware permanece pendente de validação em um FM‑1 real.
