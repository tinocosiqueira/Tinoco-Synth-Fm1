# Banco DX7 A convertido e firmware USB Host/Device

## Resultado

O primeiro banco de `fm1-browser-banks(2).zip`, `fm1-bank-a.syx`, foi validado como bulk SysEx DX7 padrão de 32 vozes e convertido usando a mesma lógica de `web/fm6-editor/src/main.js` (`parseDx7`, `dx7ToFm6` e `sanitize`). Foram gerados 32 registros FM6 de 128 bytes, sem parâmetros limitados pelo sanitizador.

O banco FM6 transmissível é `banks/dx7-bank-a-fm6/tinoco-fm6-bank-a.syx`. Ele contém `FM6B_BEGIN`, 32 mensagens `FM6B_WRITE` para B1–B32 e `FM6B_END` com CRC. O manifesto lista os nomes exatos extraídos de cada voz.

## Firmware 1.2.2

A variante `tinoco-synth-1.2.2-usb-host-device-fm6-bank-a.fwsc` foi compilada com:

- `FELUCCA_USB_HOST=1`
- `FELUCCA_USB_HOST_DEFAULT=0`
- `FELUCCA_CDC=1`
- `FELUCCA_UAC=0`
- `FELUCCA_UAC_AS_FIRST=0`
- SDK AC79 e toolchain JieLi do ambiente de build

A imagem usa 452.292 bytes de aplicação e RAM `.data + .bss` de 67.412/73.728 bytes. O banco A foi incorporado como fallback de primeiro boot em `firmware/src/fm6_vbank.c`: ele só é gravado em `0xE7000` quando não há banco persistente válido. Portanto, um banco B1–B32 já enviado pelo usuário não é sobrescrito.

## Validação

A suíte `firmware/bsp/tests/run_usb_host_tests.sh` passou integralmente, incluindo Host direto, Host atrás de hub, MIDI IN/OUT, reconexão, retorno a Device, CDC e loader. Isso é validação de código/modelo do SIE, não teste elétrico no SMC Pad Pocket.

A comparação com a variante Host automática anterior encontrou o mesmo `usb.c` e `usb_host.c`; a diferença funcional principal está no modo configurável persistente do firmware atual. A revisão do código confirmou que `fm1_usb_host_attach()` ativa `FM1_USB_CON0` com `0x25`, incluindo o controle de VBUS do Host. Portanto, conforme observado no firmware de referência, o SMC Pad Pocket deve poder ser ligado diretamente ao FM-1, sem hub alimentado. A afirmação anterior de que VBUS externo era obrigatório estava incorreta e foi removida.

## Uso do banco

1. Conecte o FM-1 ao computador em `USB MODE = DEVICE`.
2. Abra o editor FM6 e escolha a saída MIDI do FM-1.
3. Use `Enviar banco` com `tinoco-fm6-bank-a.syx` ou carregue o arquivo no editor e envie B1–B32.
4. No FM-1, selecione uma Track, escolha engine `FM6`, abra `EDIT`, avance até `EDIT 2`, localize `SLOT` e selecione B1–B32.
5. Para usar o Host com o SMC, selecione `USB MODE = HOST`, confirme o reinício e conecte diretamente o controlador ao FM-1. O FM-1 deve estar ligado e com bateria/carga suficiente para fornecer VBUS.
6. Para voltar ao computador/editor, selecione `USB MODE = DEVICE`, confirme o reinício e reconecte o cabo ao computador.

O firmware é experimental e deve ser instalado por conta e risco. A ligação direta observada no firmware de referência ainda não foi reproduzida fisicamente nesta sessão; faça backup e mantenha a versão anterior disponível para retorno.

## Checksums

- FWSC 1.2.2: `82ce5b7c2ff92133b35e2d3842c6544ceca12f799e33042a89af4ea950d2ea4f`
- Banco FM6 A: `3c0ab89c786d07197ff38602991713d8b9d082dd3833b6d155cdd34728d9b1bd`
