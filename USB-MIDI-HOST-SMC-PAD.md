# Tinoco Synth 1.2.1-HOST-2026.12.08 — USB MIDI Host para o SMC Pad Pocket

Esta é a variante experimental `1.2.1-HOST-2026.12.08` do Tinoco Synth. Ela permite que o M‑VAVE FM‑1 receba MIDI de um controlador USB, como o M‑VAVE SMC Pad Pocket, sem computador, celular ou caixa USB MIDI Host entre os equipamentos.

## O que foi implementado

O pacote de fontes contém um host USB MIDI 1.0 para a porta USB0 do FM‑1. Ele enumera controladores diretamente ou por um hub, identifica interfaces MIDI streaming e recebe eventos USB MIDI de 4 bytes. Os eventos são encaminhados ao mesmo anel MIDI usado pela entrada USB convencional e pelo MIDI TRS.

São aceitos Note On, Note Off, velocity, Control Change, pitch bend, Program Change, channel aftertouch e clock/start/continue/stop. SysEx do controlador não é encaminhado. O suporte é para USB MIDI 1.0 full-speed, com endpoints de entrada bulk ou interrupt.

## Limitação elétrica obrigatória

A porta USB do FM‑1 não fornece 5 V VBUS no modo Host. O SMC Pad Pocket é alimentado pela USB, portanto a ligação deve usar um hub USB alimentado ou um adaptador OTG/Host com alimentação externa compatível. Um cabo USB‑C simples entre os aparelhos pode não ligar o controlador, mesmo com o firmware Host correto.

O hub deve ser USB 2.0 full-speed compatível. O host aceita um hub, mas não hubs aninhados. Não use o hub para outro dispositivo durante o teste inicial.

## Como a variante é gerada

No diretório do pacote de fontes, use o perfil Host dedicado com estas variáveis:

```sh
FELUCCA_USB_HOST=1 FELUCCA_USB_HOST_DEFAULT=1 FELUCCA_CDC=0 FELUCCA_UAC=0 python3 tools/build.py
```

`FELUCCA_USB_HOST=1` inclui o driver Host no aplicativo. `FELUCCA_USB_HOST_DEFAULT=1` solicita o modo Host depois do boot. `FELUCCA_CDC=0` e `FELUCCA_UAC=0` retiram as funções de comunicação serial e áudio USB para preservar a margem de RAM no perfil controlador. O build padrão mantém `FELUCCA_USB_HOST=0` e continua apresentando o FM‑1 como USB Device para computador e editor.

O loader sempre força o Host para desligado. Isso mantém o caminho de atualização USB em modo Device.

## Conexão física

1. Desligue o FM‑1 e o SMC Pad Pocket.
2. Conecte uma fonte USB ao hub alimentado.
3. Ligue o SMC Pad Pocket a uma porta downstream do hub.
4. Ligue a porta Host do hub ao FM‑1 com o cabo/adaptador compatível com USB Host.
5. Ligue o FM‑1.
6. Aguarde a enumeração. Depois toque um pad e confira a Track e o canal MIDI configurados.

O roteamento continua sendo o do Tinoco Synth. Configure cada Track para o canal do controlador ou use `ALL`. A opção `MIDI IN` define o modo de roteamento entre bloco de canais, Track selecionada e atribuições individuais.

## Verificação no firmware

A página de informações USB deve sair de espera e indicar MIDI quando um dispositivo compatível for enumerado. Um dispositivo sem MIDI, um cabo sem alimentação ou um controlador de baixa velocidade não inicia uma sessão MIDI.

O controlador deve enviar mensagens MIDI padrão. LEDs, configurações proprietárias e SysEx específicos do SMC Pad Pocket não são necessários para tocar os pads e não são tratados pelo host.

## Estado de validação

Os testes de host cobrem enumeração, descritores inválidos, entrada MIDI, pressão do anel, desconexão, reconexão, hubs, endpoints de entrada e saída e retorno ao modo Device. O perfil dedicado foi compilado e empacotado com sucesso: `felucca.bin` de 439.996 bytes, `ota.bin` de 7.130 bytes e `.fwsc` de 610.286 bytes. A validação física específica com FM‑1, hub alimentado e SMC Pad Pocket ainda não foi realizada. Não instale automaticamente o pacote Host no aparelho.
