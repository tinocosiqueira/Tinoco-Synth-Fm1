# Guia simples de uso diário — Tinoco Synth FM-1

O firmware customizado **Tinoco Synth** transforma o M‑VAVE FM‑1 em um sintetizador com quatro Tracks, vários motores de síntese, cenas, controles MIDI, metrônomo e possibilidade de adicionar sons FM6 por meio do editor web.

A proposta é usar o FM‑1 como um instrumento do dia a dia: criar uma configuração, salvar cenas, escolher os sons de cada Track, tocar, controlar efeitos e trocar rapidamente de timbres durante uma apresentação ou ensaio.

## 1. As quatro Tracks

O FM‑1 possui quatro Tracks independentes. Cada Track pode ter seu próprio som, canal MIDI, oitava, volume, panorama, reverb e estado de mute.

As Tracks podem ser usadas de várias maneiras:

- um som diferente em cada canal MIDI;
- quatro sons controlados por equipamentos MIDI distintos;
- camadas de sons, como piano mais pad;
- divisão de funções entre baixo, acordes, lead e efeitos;
- combinação de motores diferentes, como FM6, SAMPLE, DRUM, VOICE, GRAIN, SLICE, DIGITAL e ADPCM.

A Track selecionada é a Track que será editada na tela HOME. O controle **ALGORITHM** também é usado para escolher a Track em algumas telas de configuração.

## 2. Canais MIDI e oitavas

Cada Track pode ser configurada para receber dados de um canal MIDI específico, do canal 1 ao 16, ou de todos os canais com a opção **ALL**.

Isso permite, por exemplo:

- Track 1 no canal MIDI 1 para piano;
- Track 2 no canal MIDI 2 para baixo;
- Track 3 no canal MIDI 3 para pad;
- Track 4 no canal MIDI 10 para bateria ou percussão.

Também é possível ajustar a oitava de cada Track. A oitava é útil quando o mesmo teclado ou controlador precisa tocar sons em regiões diferentes, sem alterar a afinação física do instrumento.

## 3. Mute por Track

Cada Track possui seu próprio mute. O mute permite silenciar uma parte sem desligar as outras, sendo útil para testar arranjos, tocar ao vivo ou retirar temporariamente o baixo, o pad, o lead ou a bateria.

O mute pode ser acessado por:

- **GLO + tecla preta 1–4**;
- tela **HOME > MUTE**;
- tela **HOME > MIXER**, usando K4;
- um comando MIDI configurado pelo **MIDI Learn**.

O firmware usa uma transição suave para evitar cortes muito bruscos no áudio.

## 4. Cenas

As cenas são memórias completas do projeto. Uma cena pode guardar a combinação de sons, Tracks, canais MIDI, oitavas, volumes, efeitos, mute e outras configurações do sintetizador.

As cenas são organizadas nos projetos **A, B, C e D**. Elas podem ser usadas para preparar partes diferentes de uma música, como:

- introdução;
- verso;
- refrão;
- ponte;
- final da música.

### Acesso rápido às cenas

O firmware permite recuperar cenas rapidamente usando:

- **GLO + teclas brancas 9–13**;
- comandos MIDI configurados para cenas;
- Program Change, quando configurado para essa função;
- manter **SAVE** pressionado e tocar uma das seis primeiras teclas brancas da esquerda.

As quatro primeiras opções indicam as cenas disponíveis A–D. As opções 5 e 6 podem permanecer vazias ou ser reservadas para expansões futuras.

O toque curto em **SAVE** continua sendo usado para o salvamento normal. Para evitar tocar uma nota por engano, a combinação de SAVE mantido com a tecla de opção é consumida pelo sistema e não executa a função normal da tecla.

## 5. Metrônomo e click

A tela **HOME > CLICK** concentra as configurações do metrônomo. Nela é possível ajustar:

- **CLICK:** desligado, ativo somente durante REC ou sempre ligado;
- **LEVEL:** volume baixo, médio ou alto;
- **COUNT-IN:** sem contagem, um compasso ou dois compassos;
- **PAN:** estéreo, som à esquerda e click à direita, ou som à direita e click à esquerda.

O paneamento separado é útil quando o músico deseja ouvir o click em um lado do fone e os timbres do FM‑1 no outro lado. Também facilita a gravação, pois o click pode ser enviado para uma saída diferente da utilizada para os sons.

O tempo pode ser ajustado pelo BPM. Também é possível usar **GLO + F4** para definir o tempo com dois toques, funcionando como tap tempo. Se o clock externo estiver selecionado, mas não estiver enviando pulsos, os toques podem assumir temporariamente o controle do tempo interno.

## 6. Controle MIDI e MIDI Learn

O firmware oferece comandos MIDI para controlar as principais funções sem usar os botões do FM‑1. O **MIDI Learn** permite escolher um CC para um parâmetro ou ação.

Entre as funções que podem ser controladas por MIDI estão:

- volume e panorama;
- cutoff e ressonância;
- ataque, decay, sustain e release;
- LFO, drive e spread;
- mute por Track;
- tap tempo;
- seleção de cenas;
- arpejador e sequência;
- glide, chord, oitava e transpose;
- aftertouch, slicer e prioridade de voz.

No envelope, o sustain usa **CC78**. O **CC64** é reservado para a função de pedal sustain e não substitui o parâmetro sustain do envelope.

O Program Change também pode selecionar timbres. A numeração é baseada em zero: por exemplo, o valor PC 9 seleciona o décimo timbre da lista correspondente.

## 7. Controlador USB sem computador

A variante experimental com USB MIDI Host permite usar um SMC Pad Pocket diretamente com o FM‑1. Ela recebe Note On, Note Off, velocity, CC, pitch bend, Program Change, channel aftertouch e clock MIDI. O roteamento usa os mesmos canais e Tracks da entrada MIDI convencional.

A porta do FM‑1 não alimenta o controlador com 5 V. Use um hub USB alimentado ou um adaptador Host com alimentação externa. Um cabo direto pode deixar o SMC Pad Pocket sem energia e não produzir enumeração.

O firmware convencional `1.2.1` continua configurado como USB Device para computador. A variante configurável pronta está identificada como `1.2.1-USB-MODE-2026.12.09`. Ela inicia em `DEVICE`, mantém o computador e o editor funcionando e permite selecionar `HOST` em `MENU → SYSTEM → USB MODE`. A seleção fica salva após reiniciar. O procedimento técnico completo está em [USB-MIDI-HOST-SMC-PAD.md](USB-MIDI-HOST-SMC-PAD.md).

## 8. Adição de sons FM6

A ferramenta web **Tinoco Synth FM6 Editor** foi criada para importar, converter, editar e enviar sons para o banco FM6 do FM‑1.

A ferramenta aceita:

- bancos DX7 SysEx `.syx`;
- arquivos individuais `.fm6`;
- bancos SysEx Tinoco já convertidos.

O editor funciona em Chrome ou Edge no computador, com o FM‑1 conectado por USB MIDI e com autorização para Web MIDI/SysEx.

### Procedimento básico

1. Abra o editor Tinoco FM6.
2. Conecte o FM‑1 por USB.
3. Clique em **Conectar MIDI / SysEx**.
4. Autorize o acesso MIDI.
5. Escolha a porta de entrada e a porta de saída do FM‑1.
6. Clique em **Selecionar DX7 / FM6**.
7. Escolha os arquivos `.syx` ou `.fm6`.
8. Organize os sons nos slots B1–B32.
9. Revise os nomes e os parâmetros do som.
10. Clique em **Enviar banco** somente depois de revisar tudo.

A importação não envia o som automaticamente. Primeiro o arquivo é carregado na biblioteca local do navegador. O envio só acontece quando o usuário escolhe explicitamente **Enviar banco** ou **Testar na Track 1**.

## 9. Edição dos sons FM6

Cada voz FM6 possui seis operadores. No editor é possível modificar:

- algoritmo;
- feedback;
- transpose;
- pitch envelope;
- velocidade, delay, PMD e AMD do LFO;
- rates e levels dos envelopes;
- coarse e fine dos operadores;
- detune;
- breakpoint;
- profundidade esquerda e direita;
- níveis dos operadores;
- nome do patch, com até 10 caracteres.

As alterações são feitas localmente no editor até que o usuário decida enviá-las ao FM‑1.

## 10. Banco B1–B32 e teste na Track 1

O banco FM6 persistente possui os slots **B1 a B32**. Depois de enviar um banco corretamente, o som pode ser localizado no FM‑1 por este caminho:

```text
Track → engine FM6 → EDIT → EDIT 2 → SLOT → B1–B32
```

O botão **Testar na Track 1** tem outra finalidade: ele envia temporariamente a voz selecionada para a Track 1 para que o som possa ser ouvido rapidamente. Esse teste não grava o patch no banco B1–B32.

Para gravar definitivamente, use **Enviar banco** e aguarde no monitor a confirmação:

```text
Banco finalizado: rc=0
```

O editor inclui dois pacotes já preparados:

- pacote atual com 24 patches, ocupando B1–B24;
- pacote anterior com 20 patches, ocupando B1–B20.

Eles devem ser tratados como bancos separados para não misturar as posições.

## 11. Leitura e backup

O botão **Ler vozes Track 1–4** solicita ao FM‑1 os sons que estão atualmente carregados nas quatro Tracks e coloca as respostas localmente em B1–B4 para inspeção ou exportação.

O botão **Ler nomes B1–B32** consulta apenas os nomes e a ocupação dos slots. Ele não baixa os bytes completos dos sons armazenados no banco persistente. Por isso, para manter um backup editável, é importante guardar os arquivos `.fm6` e `.syx` no computador.

Antes de fazer alterações importantes:

1. use **Exportar banco .syx**;
2. guarde também os arquivos `.fm6` individuais;
3. anote qual cena e qual banco estavam sendo usados;
4. somente depois envie novas configurações ao FM‑1.

## 12. Uso como sintetizador do dia a dia

Uma forma prática de organizar o FM‑1 é preparar cada Track com uma função fixa:

- **Track 1:** piano, EP ou som principal;
- **Track 2:** baixo ou subgrave;
- **Track 3:** pad, strings ou órgão;
- **Track 4:** lead, efeito ou bateria.

Depois, crie cenas para cada música ou parte da apresentação. Configure os canais MIDI, as oitavas, os volumes, os efeitos e os mutes uma única vez. Durante o uso, basta selecionar uma cena, tocar e fazer pequenas mudanças pelo mixer ou pelo controlador MIDI.

Assim, o FM‑1 deixa de ser apenas um módulo de sons e passa a funcionar como um pequeno sintetizador multitimbral: quatro Tracks, sons FM6 personalizados, cenas para troca rápida, metrônomo, click separado, controle MIDI e ferramentas para manter a biblioteca organizada.

## 13. Cuidados importantes

- Faça backup antes de substituir um banco.
- Confirme sempre a porta MIDI de entrada e a porta de saída.
- Não desligue o FM‑1 durante o envio de um banco.
- Aguarde a confirmação `rc=0` no monitor.
- Use **Testar na Track 1** para experimentar e **Enviar banco** para gravar.
- Não confunda o banco B1–B32 com Program Change.
- Mantenha os bancos de 20 e 24 patches em pastas separadas.
- Se uma função não responder, confira primeiro o canal MIDI, a Track selecionada, o modo MIDI Learn e a tela de configuração correspondente.
