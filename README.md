# Tinoco Synth 1.1 — M‑VAVE FM‑1



Firmware customizado para o M‑VAVE FM‑1, derivado da base Felucca 1.8.2. Este repositório reúne o pacote instalável, fontes e documentação do projeto.



## Downloads



- **Firmware pronto para instalação:** [tinoco-synth-fm1-actions-scenes.fwsc](tinoco-synth-fm1-actions-scenes.fwsc). Este é o pacote completo com app e loader. Não instale o arquivo `.bin` isolado que possa aparecer dentro do pacote de fontes.
- 
- [Fontes, testes e documentação do ambiente (.zip)](tinoco-synth-development-source.zip)
- 
- [Resumo das funções e sons](RESUMO-TINOCO-SYNTH.md)
- 
- [Relatório de validação](VALIDATION-1.1.txt)
- 
- [Checksums SHA-256](SHA256SUMS-tinoco-synth-actions)
- 


## Funções em destaque



- Quatro tracks com telas Home para visualização, canal MIDI individual (1–16 ou `ALL`), oitava, BPM, swing e click/metrônomo.
- 
- Cutoff e ressonância globais (CC76 e CC77), além de release global; os controles de filtro/release individuais continuam disponíveis.
- 
- MIDI Learn para atribuir CC ao Tap Tempo e ao mute individual de cada track. O mute usa rampas para suavizar a entrada e saída.
- 
- Seleção de timbres por Program Change. O valor recebido é zero-based: PC 9 seleciona o décimo timbre.
- 
- Cenas A–D nos slots de projeto, recuperáveis por CC ou Program Change e destinadas a salvar/restaurar o estado completo do projeto.
- 
- Tela pixel-art `TINOCO SYNTH` e animação curta na inicialização.
- 


## Sons



O firmware traz engines FM6, DRUM, PHYS, VOICE, GRAIN, SAMPLE, SLICE, DIGITAL e ADPCM. O banco FM6 recuperado do Tinoco Synth v1.0 inclui `GLASS BELL`, `ROUND BASS`, `BRASS SECT`, `SOFT PAD`, `WOOD BARS`, `DRAWBARS`, `NYLON PICK` e `DX-PIANO`. Foram acrescentados os presets `GM PIANO` e `GM DRUM`, sem deslocar os presets existentes. `GM PIANO` usa o multisample já presente; `GM DRUM` é uma bateria sintetizada com mapa de notas GM 35–81, não um banco novo de samples nem um banco General MIDI completo.



## Validação e cautelas



Build completo e testes focados das novas funções passaram; a simulação local do pacote instalador também passou. A suíte integral ainda tem falhas registradas no relatório, incluindo UI, renders de referência e memória de engines.



**Não houve teste de instalação nem downgrade em hardware FM‑1. O erro 258 não foi reproduzido e não está comprovadamente corrigido; o retorno ao firmware original também não foi confirmado.** Faça backup dos projetos e presets antes de atualizar. A compatibilidade física de troca de firmware permanece pendente de validação em um aparelho real.












