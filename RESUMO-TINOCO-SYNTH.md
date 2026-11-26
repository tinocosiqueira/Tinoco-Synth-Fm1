# Tinoco Synth 1.1 — resumo de funções e sons

Firmware customizado para M‑VAVE FM‑1, derivado da base Felucca 1.8.2. O pacote completo de instalação é `tinoco-synth-fm1-actions-scenes.fwsc`; o arquivo isolado `tinoco-synth-fm1-actions-scenes-app.bin` é apenas para diagnóstico e não deve ser usado como pacote instalador.

## Funções

- Quatro tracks independentes. Toques curtos em `Home` percorrem: visão das quatro tracks; seleção do canal MIDI por track (1–16 ou `ALL`); oitava por track; BPM, swing e click/metrônomo. Manter `Home` pressionado preserva o acesso às configurações existentes.
- Página `GLOBAL FLT` na família FX oferece cutoff global, ressonância global e release global. Cutoff e ressonância globais respondem aos CC76 e CC77. Os parâmetros por track continuam disponíveis; CC72 segue controlando release individual. Release global em 64 é neutro.
- MIDI Learn permite atribuir CC ao Tap Tempo e a mute de cada track. Mutes são persistentes e usam rampas para reduzir cliques ao silenciar/reativar.
- Program Change seleciona timbres. O valor MIDI é zero-based: PC 9 (décimo valor na contagem humana) seleciona o décimo timbre da lista.
- Cenas A–D usam slots completos de projeto e podem ser recuperadas via CC ou Program Change. O projeto guarda o estado do arranjo/configuração (tracks, padrões, automações e patches), não apenas um nome de som.
- Inicialização exibe arte pixel-art com o título `TINOCO SYNTH` por cerca de 1,2 s e uma animação simples do sprite de peixe.

## Engines e conteúdo sonoro

Engines disponíveis incluem FM6, DRUM, PHYS (modelagem física), VOICE (formantes), GRAIN, SAMPLE, SLICE, DIGITAL e ADPCM.

Oito patches FM6 recuperados do banco Tinoco Synth v1.0 foram reintegrados: `GLASS BELL`, `ROUND BASS`, `BRASS SECT`, `SOFT PAD`, `WOOD BARS`, `DRAWBARS`, `NYLON PICK` e `DX-PIANO`.

Foram acrescentados `GM PIANO` e `GM DRUM` ao fim das listas de presets, preservando a posição dos presets antigos. `GM PIANO` usa o multisample de piano existente. `GM DRUM` é uma bateria sintetizada com mapa de notas General MIDI 35–81; não é um banco novo de samples de bateria nem um conjunto General MIDI completo.

## Validação e ressalvas

O build do pacote e os testes focados das funções MIDI novas passaram, assim como a simulação local do pacote instalador. A suíte integral apresentou falhas em alguns testes de UI, comparação de renders e memória de engines; portanto, ela não está totalmente aprovada. A recuperação oficial V15 não pôde ser testada sem o pacote oficial correspondente.

Não houve teste de instalação/downgrade em um FM‑1 físico. O erro 258 relatado anteriormente não foi reproduzido e não se pode afirmar que esteja corrigido ou garantir que o retorno ao firmware original funcione. Faça backup antes de atualizar.
