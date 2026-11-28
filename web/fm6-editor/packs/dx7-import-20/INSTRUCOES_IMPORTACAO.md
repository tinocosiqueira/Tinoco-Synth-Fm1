# Importação no FM-1 com Tinoco Synth

## Arquivos

Use `FM6_DX7_IMPORT.syx` para a transferência do banco inteiro. O arquivo contém 20 vozes nos slots `B1`–`B20`; `B21`–`B32` ficam livres. Os arquivos individuais `*.fm6` são registros compactados de 128 bytes para diagnóstico ou uso por ferramentas que aceitem uma voz FM6.

Não envie os arquivos `.syx` DX7 originais diretamente ao FM-1. O FM-1 espera o protocolo do editor Tinoco, não o bulk dump Yamaha.

## Procedimento recomendado

1. Faça backup do projeto/cenas atuais pelo editor Tinoco.
2. Ligue o FM-1 com o firmware Tinoco Synth atualizado e conecte-o por USB.
3. Abra o editor Tinoco compatível com a versão do firmware.
4. Na função de importação de banco FM6, selecione `FM6_DX7_IMPORT.syx`.
5. Aguarde o término da sequência: início do banco, uma gravação para cada slot usado e finalização com CRC. Não desligue o FM-1 durante a gravação.
6. Abra a lista de vozes FM6 e confirme `B1` até `B20`. Se a interface não tiver importação de arquivo, use a função de envio SysEx bruto do editor, mantendo os frames na ordem do arquivo.
7. Selecione uma track FM6, escolha o slot de banco correspondente (`B1`–`B20`) e toque algumas notas para verificar o timbre.
8. Salve o projeto/cena depois de confirmar os sons.

## Observações

A lista TXT recebida contém 20 entradas, embora a solicitação mencione 24. A conversão respeitou as 20 posições efetivamente presentes no TXT. Alguns rótulos descritivos também não coincidem com o nome gravado na posição do SysEx fornecido; o relatório preserva ambos. Por exemplo, `ROM1B.syx #11` contém `CLAV 2` no banco recebido, não `E. PIANO 2`.

A conversão preserva os seis operadores, envelopes, níveis, rates, modo e frequência, detune, algoritmo, feedback, LFO, pitch envelope e origem do nome. O firmware Tinoco aplica seus próprios limites de segurança; valores fora do intervalo atual foram reduzidos e são listados em `conversion_report.json`. Os parâmetros LKS/LFW/LPMS e transpose foram preenchidos com os defaults atuais do FM6.

Se o editor mostrar erro de CRC, cancele a operação, reconecte o FM-1 e tente novamente com apenas um envio ativo. O banco usa CRC-32 sobre os registros compactados escritos, no mesmo formato usado por `FM6B_END` no firmware.
