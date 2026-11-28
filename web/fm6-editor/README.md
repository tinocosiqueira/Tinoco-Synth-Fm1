# Tinoco Synth FM6 Editor

Editor web específico para o firmware customizado Tinoco Synth do M-VAVE FM-1.

**Guia completo:** [conversão DX7, edição, envio do banco e localização de B1–B32 no FM-1](../../GUIA-EDITOR-FM6.md).

## Recursos

- conexão Web MIDI com suporte a SysEx;
- importação e conversão de bancos DX7 (`.syx`) para FM6;
- importação de registros `.fm6` e bancos SysEx Tinoco;
- edição de nome, algoritmo, feedback, transpose, pitch envelope, LFO e seis operadores;
- organização local dos patches nos slots B1-B32;
- envio de voz para a Track 1 e envio de banco pelo protocolo `FM6B_BEGIN/WRITE/END`;
- leitura `FM6B_LIST`, validação 7-bit e CRC-32 Tinoco;
- exportação de bancos Tinoco em `.syx`.

## Desenvolvimento

Na pasta `web/fm6-editor/`:

```bash
npm install
npm run dev
```

Para gerar a versão de produção:

```bash
npm run build
```

Use Chrome ou Edge em um computador com o FM-1 conectado por USB MIDI. A ferramenta não envia nada automaticamente ao importar ou editar; o envio precisa ser confirmado pelo usuário.

## Procedimento recomendado

1. Conecte o FM-1 por USB, autorize Web MIDI/SysEx e selecione a entrada e a saída MIDI.
2. Importe um bulk DX7 `.syx` ou registros `.fm6` por **Selecionar DX7 / FM6**.
3. Revise e organize os patches nos slots B1–B32.
4. Use **Enviar banco** para gravar o banco persistente. Aguarde no monitor `Banco finalizado: rc=0`.
5. No FM-1, selecione uma Track com engine **FM6**, abra **EDIT**, avance até **EDIT 2**, localize **SLOT** e gire até B1–B32.

**Testar na Track 1** somente troca temporariamente a Track 1; não grava B1–B32. Program Change também não localiza os slots do banco FM6.

## Pacote de sons convertidos

O repositório inclui um banco pronto em [packs/tinoco-solicitados/tinoco-fm6-solicitados.syx](packs/tinoco-solicitados/tinoco-fm6-solicitados.syx), com 24 vozes organizadas em B1–B24. Os [arquivos FM6 individuais](packs/tinoco-solicitados/fm6/) podem ser importados separadamente. O [manifesto CSV](packs/tinoco-solicitados/manifest.csv) registra o nome solicitado, a origem e se a correspondência foi exata ou aproximada; o [relatório](packs/tinoco-solicitados/RELATORIO.md) documenta as limitações da coleção de origem.

O [banco anterior FM6_DX7_IMPORT.syx](packs/dx7-import-20/FM6_DX7_IMPORT.syx) também está preservado, com [20 registros FM6 individuais](packs/dx7-import-20/fm6/), o [arquivo binário compacto](packs/dx7-import-20/FM6_DX7_IMPORT.bin), o [relatório JSON](packs/dx7-import-20/conversion_report.json) e as [instruções específicas](packs/dx7-import-20/INSTRUCOES_IMPORTACAO.md). Ele ocupa B1–B20 e deve ser tratado como banco separado do pacote atual de 24 patches.

## Leitura do FM-1

- **Ler vozes Track 1–4** usa o comando `ED_FM6_GET` e carrega as quatro vozes atuais nas posições locais B1-B4 para edição/exportação.
- **Ler nomes B1-B32** usa `FM6B_LIST` e consulta somente ocupação e nomes do banco. O firmware Tinoco não implementa download dos bytes do banco customizado B1-B32; por isso esses slots não podem ser reconstruídos apenas pela leitura da lista.
