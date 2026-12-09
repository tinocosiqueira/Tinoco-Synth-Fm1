# Tinoco Synth 1.2.1-USB-MODE-2026.12.09 — USB MIDI Host para o SMC Pad Pocket

Esta é a variante experimental configurável do Tinoco Synth. Ela permite que o M‑VAVE FM‑1 receba MIDI de um controlador USB, como o M‑VAVE SMC Pad Pocket, sem computador, celular ou caixa USB MIDI Host entre os equipamentos. O modo padrão é `DEVICE`, então o computador continua reconhecendo o FM‑1 até que `HOST` seja selecionado.

## O que foi implementado

O pacote contém um host USB MIDI 1.0 para a porta USB do FM‑1. Ele enumera controladores diretamente ou por um hub, identifica interfaces MIDI streaming e recebe eventos USB MIDI de 4 bytes. Os eventos são encaminhados ao mesmo anel MIDI usado pela entrada USB convencional e pelo MIDI TRS.

São aceitos Note On, Note Off, velocity, Control Change, pitch bend, Program Change, channel aftertouch e clock/start/continue/stop. SysEx do controlador não é encaminhado. O suporte é para USB MIDI 1.0 full-speed, com endpoints de entrada bulk ou interrupt.

A opção `USB MODE` fica em `MENU → SYSTEM`. `DEVICE` mantém o funcionamento convencional com computador e editor. `HOST` ativa o controlador USB. A seleção é salva ao fechar o menu e permanece depois de desligar e ligar o FM‑1. Ao mudar o valor, a tela deve atualizar imediatamente e mostrar `USB HOST: RESTART` ou `USB DEVICE: RESTART`; isso confirma que a solicitação de troca foi registrada. O ID `33` também foi reservado para a opção no menu do editor.

## Limitação elétrica obrigatória

A porta USB do FM‑1 não fornece 5 V VBUS no modo Host. O SMC Pad Pocket é alimentado pela USB, portanto a ligação deve usar um hub USB alimentado ou um adaptador OTG/Host com alimentação externa compatível. Um cabo USB‑C simples entre os aparelhos pode não ligar o controlador, mesmo com o firmware Host correto.

O hub deve ser USB 2.0 full-speed compatível. O host aceita um hub, mas não hubs aninhados. Não use o hub para outro dispositivo durante o teste inicial.

## Procedimento pelo menu

1. Instale o pacote `tinoco-synth-1.2.1-usb-host-device.fwsc` somente em um FM‑1 que esteja no firmware original V16. Faça backup e mantenha uma forma de recuperação.
2. Ligue o FM‑1 ao computador em `USB MODE = DEVICE` para confirmar que o computador e o editor o reconhecem.
3. No FM‑1, abra `MENU → SYSTEM → USB MODE`.
4. Selecione `HOST` e confirme que o valor mudou na mesma tela. Feche o menu. O firmware salva a preferência e reinicializa a sessão USB quando necessário.
5. Desligue o FM‑1, conecte o hub alimentado e ligue o SMC Pad Pocket a uma porta downstream do hub.
6. Conecte a porta Host do hub ao FM‑1 com o cabo ou adaptador compatível.
7. Ligue o FM‑1 e aguarde a enumeração. A tela INFO deve indicar `HOST`.
8. Toque um pad e confira a Track e o canal MIDI configurados no Tinoco Synth.

A tela INFO pode mostrar `HOST` quando o host está selecionado. Em `DEVICE`, ela pode indicar `DEVICE WAIT` enquanto aguarda o computador ou `DEVICE MIDI` quando a conexão MIDI está ativa.

## Roteamento MIDI

O roteamento continua sendo o do Tinoco Synth. Configure cada Track para o canal do controlador ou use `ALL`. A opção `MIDI IN` define o modo de roteamento entre bloco de canais, Track selecionada e atribuições individuais.

## Retorno ao computador e ao editor

Antes de usar o FM‑1 com computador ou editor, abra `MENU → SYSTEM → USB MODE`, selecione `DEVICE` e feche o menu. Desligue e ligue o FM‑1 se a tela INFO não mudar para `DEVICE WAIT` ou `DEVICE MIDI`. Depois conecte o cabo ao computador. A opção fica salva como `DEVICE` para os próximos reinícios.

## Como a variante é gerada

No diretório do pacote de fontes, use o perfil configurável com estas variáveis:

```sh
FELUCCA_USB_HOST=1 FELUCCA_USB_HOST_DEFAULT=0 FELUCCA_CDC=1 FELUCCA_UAC=0 FELUCCA_UAC_AS_FIRST=0 JIELI_DOCKER=0 python3 tools/build.py
```

`FELUCCA_USB_HOST=1` inclui o driver Host no aplicativo. `FELUCCA_USB_HOST_DEFAULT=0` deixa `DEVICE` como padrão. `FELUCCA_CDC=1` mantém a comunicação serial do modo Device. `FELUCCA_UAC=0` e `FELUCCA_UAC_AS_FIRST=0` deixam USB Audio desativado para preservar a margem de RAM. O loader força o Host para desligado e mantém o caminho de atualização USB em modo Device.

## Estado de validação

A suíte automatizada validou enumeração direta e por hub, descritores inválidos, entrada MIDI, saída MIDI, pressão do anel, desconexão, reconexão, endpoints de entrada e saída, troca entre Host e Device, CDC e loader. O build aprovado tem aplicação de 447.680 bytes, RAM `.data + .bss` de 67.412 bytes em 73.728 e margem de 6.316 bytes. O pacote `.fwsc` tem 610.286 bytes.

A alternância física com o SMC Pad Pocket, hub alimentado e FM‑1 real ainda aguarda teste do usuário. Se a tela não mostrar a mensagem de reinício ou o valor só mudar depois de trocar de tela, use a revisão mais recente do pacote. Não instale automaticamente o pacote e use-o por sua própria conta e risco.
