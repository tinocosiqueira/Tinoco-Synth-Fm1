# Guia do Tinoco Synth FM6 Editor

Este guia explica o fluxo completo para importar sons, converter bancos DX7, editar vozes FM6, organizar os slots B1–B32 e localizar os sons dentro do M‑VAVE FM‑1 com o firmware Tinoco Synth.

## 1. Abrir a ferramenta

A ferramenta publicada está disponível em:

**https://tinocoeditor-mj4c84ln.manus.space**

Para executar localmente:

```bash
cd web/fm6-editor
npm install
npm run dev
```

Use **Chrome** ou **Edge** em um computador. O Web MIDI/SysEx normalmente não funciona no celular nem em navegadores sem Web MIDI.

## 2. Conectar o FM‑1

1. Conecte o FM‑1 ao computador por USB.
2. Abra a ferramenta e clique em **Conectar MIDI / SysEx**.
3. Autorize o acesso MIDI e SysEx.
4. Em **Entrada · respostas FM‑1**, escolha a porta MIDI do FM‑1 que recebe as respostas.
5. Em **Saída · envio ao FM‑1**, escolha a porta MIDI do FM‑1 usada para enviar os comandos.
6. Clique em **Testar conexão** ou **Ler nomes B1–B32** e confirme no monitor que aparece uma resposta `cmd 77`.

A entrada e a saída podem aparecer como duas portas com nomes parecidos. Se o envio funcionar, mas não houver resposta no monitor, selecione manualmente a outra porta na entrada.

## 3. Importar e converter um banco DX7

A ferramenta aceita:

- banco bulk DX7 SysEx padrão de 32 vozes (`.syx`, 4104 bytes);
- registro individual FM6 (`.fm6`);
- banco SysEx Tinoco exportado pelo próprio editor (`.syx`).

Para importar:

1. Clique em **Selecionar DX7 / FM6**.
2. Escolha um ou mais arquivos `.syx` ou `.fm6`.
3. Para um banco DX7 de 32 vozes, os patches serão convertidos automaticamente para o formato compacto FM6.
4. Escolha **Slots sequenciais B1–B32** para preencher a partir de B1, ou **A partir do slot selecionado** para começar no slot atualmente selecionado.
5. Revise os nomes, algoritmos, feedback, transpose, pitch envelope, LFO e os seis operadores.

A conversão não envia nada automaticamente. Os arquivos DX7 são apenas carregados e convertidos na biblioteca local do navegador. O envio só ocorre quando o usuário clica em **Enviar banco** ou **Testar na Track 1**.

Durante a conversão, alguns valores DX7 podem ser limitados aos intervalos aceitos pelo motor FM6. Esses ajustes aparecem no monitor do protocolo.

## 4. Editar e organizar os patches

Clique em qualquer slot B1–B32 para abrir o editor da voz. É possível alterar:

- nome de até 10 caracteres;
- algoritmo;
- feedback;
- transpose;
- pitch envelope;
- velocidade, delay, PMD e AMD do LFO;
- rates, levels, coarse, fine, detune e níveis dos seis operadores.

Os patches ficam organizados localmente nos botões **B1** a **B32**. A indicação `VAZIO` significa que o slot ainda não possui dados locais prontos para envio. A indicação `NO FM-1` significa que o FM‑1 informou um nome/ocupação, mas não forneceu os bytes do banco para reconstrução local.

## 5. Enviar o banco completo ao FM‑1

Para gravar os sons no banco persistente do FM‑1:

1. Preencha os slots desejados, de B1 a B32.
2. Clique em **Enviar banco**.
3. Aguarde o envio de `FM6B_BEGIN`, dos registros `FM6B_WRITE` e de `FM6B_END`.
4. No monitor, confirme uma mensagem semelhante a:

```text
Banco finalizado: rc=0 · vozes=32
```

O resultado importante é `rc=0`. Ele confirma que o FM‑1 aceitou e finalizou a gravação do banco.

Depois do envio, a ferramenta mostra uma orientação semelhante a:

```text
FM6 → SLOT → B1–B32
```

### Atenção sobre o envio de um único slot

**Gravar só este B no banco** inicia uma nova gravação contendo apenas o slot escolhido. Dependendo do conteúdo enviado, isso pode substituir os demais slots do banco no FM‑1. Para enviar vários sons ou preservar a biblioteca preparada no editor, use **Enviar banco**.

## 6. Testar rapidamente na Track 1

O botão **Testar na Track 1** usa `ED_FM6_PUT` para colocar temporariamente a voz selecionada na Track 1.

Isso é útil para ouvir uma edição rapidamente, mas:

- não grava a voz em B1–B32;
- não cria um preset persistente no banco;
- não faz o som aparecer por Program Change.

Para gravar no banco, use **Enviar banco** e aguarde `FM6B_END` com `rc=0`.

## 7. Localizar os sons no hardware FM‑1

Depois de confirmar a gravação do banco:

1. Selecione a Track que deseja usar.
2. Selecione o engine **FM6** para essa Track.
3. Pressione **EDIT** para abrir a edição do engine.
4. Pressione **EDIT** novamente para avançar pelas páginas até aparecer **EDIT 2**.
5. Na página **EDIT 2**, localize o parâmetro **SLOT**.
6. Gire o controle correspondente ao quarto parâmetro, normalmente **K4**.
7. Passe pela sequência:

```text
F1 → F2 → F3 → F4 → F5 → F6 → F7 → F8 → OWN → B1 → B2 → ... → B32
```

8. Selecione B1, B2 ou outro slot e toque notas para ouvir o patch.

`F1–F8` são presets de fábrica. `OWN` é o patch próprio da Track. Os sons enviados para o banco persistente começam em `B1` e terminam em `B32`.

O caminho correto no FM‑1 é:

```text
Track → FM6 → EDIT → EDIT 2 → SLOT → B1–B32
```

Os slots B1–B32 não aparecem como uma lista global separada e não são localizados por Program Change.

## 8. Ler sons do FM‑1

### Ler as Tracks

Clique em **Ler vozes Track 1–4** para solicitar as vozes atualmente carregadas nas quatro Tracks. O editor usa `ED_FM6_GET` e coloca as respostas locais em B1–B4 para inspeção, edição ou exportação.

### Ler nomes B1–B32

Clique em **Ler nomes B1–B32** para consultar ocupação e nomes. O comando `FM6B_LIST` não baixa os bytes dos patches do banco customizado. Portanto, ele pode informar o nome de B1, B2 etc., mas não consegue reconstruir o conteúdo da voz para edição.

Essa limitação é do protocolo/firmware Tinoco, não do navegador.

## 9. Exportar e fazer backup

Antes de alterar o FM‑1, clique em **Exportar banco .syx** para salvar uma cópia do banco preparado no editor. O arquivo exportado contém os comandos Tinoco `FM6B_BEGIN`, `FM6B_WRITE` e `FM6B_END` e pode ser importado novamente na ferramenta.

Também é possível selecionar uma voz e usar **Baixar .fm6** para salvar um registro individual.

## 10. Diagnóstico

### O editor conecta, mas não envia

- confirme a **Saída** MIDI;
- confirme que existe pelo menos um slot ocupado;
- verifique se a voz não tem erro de validação;
- use Chrome ou Edge em computador;
- desconecte e reconecte o USB se a porta MIDI desapareceu.

### O editor envia, mas não há resposta

- selecione a outra porta disponível em **Entrada**;
- repita **Ler nomes B1–B32**;
- confira se aparece `Resposta Tinoco cmd 77` no monitor.

### B1–B32 não aparecem no FM‑1

Primeiro confirme no log:

```text
Banco finalizado: rc=0
```

Depois confirme que a Track está usando **FM6** e que a navegação chegou especificamente ao parâmetro **SLOT** da página **EDIT 2**. Não confunda `SLOT` com `ALG`, `FB`, `MEG` ou outro parâmetro.

Se ainda aparecer somente `F1–F8` e `OWN`, envie junto ao relatório:

1. o trecho do log contendo `FM6B_END` ou `Banco finalizado`;
2. uma foto da tela do FM‑1 na página de edição;
3. uma foto mostrando o parâmetro selecionado, especialmente se `SLOT` não mostrar B1–B32.

## 11. Protocolos usados pela ferramenta

A ferramenta utiliza o cabeçalho SysEx Tinoco `F0 7D 46 4C` e os comandos:

| Comando | Código | Função |
|---|---:|---|
| `ED_FM6_GET` | 68 | lê uma voz de Track/preset |
| `ED_FM6_PUT` | 69 | coloca uma voz na Track 1 para teste |
| `FM6B_BEGIN` | 74 | inicia a gravação do banco |
| `FM6B_WRITE` | 75 | grava um registro B1–B32 |
| `FM6B_END` | 76 | finaliza e valida o banco com CRC-32 |
| `FM6B_LIST` | 77 | lê nomes e ocupação, sem baixar os bytes |

Todos os registros FM6 enviados são validados como SysEx 7-bit e têm 128 bytes compactados.
