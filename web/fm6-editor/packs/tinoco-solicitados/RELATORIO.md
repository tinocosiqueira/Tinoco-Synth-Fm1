# Pacote Tinoco FM6 — sons solicitados

Gerado a partir de `dx7.zip` e dos bancos `vrc101a.syx`/`vrc111a.syx` baixados da coleção [Yamaha Black Boxes](https://yamahablackboxes.com/collection/yamaha-dx7-synthesizer/patches/). Os patches foram convertidos do bulk DX7 compactado para registros FM6 de 128 bytes e reunidos em `tinoco-fm6-solicitados.syx`.

## Resultado

- Convertidos para B1–B24: **24**
- Correspondências exatas: **14**
- Aproximações identificadas: **10**
- Solicitados sem patch confiável no anexo: **6**
- CRC-32 do banco Tinoco: `c1ba40b5`

## Patches convertidos

| Slot | Nome solicitado | Status | Origem real | Arquivo FM6 |
|---:|---|---|---|---|
| B1 | GRAND PIANO | APROXIMADO | `external/vrc101a.syx #01 PIANO 1` | `B01_GRAND_PIANO.fm6` |
| B2 | E.PIANO 1 | EXATO | `external/vrc101a.syx #07 E.PIANO 1` | `B02_E_PIANO_1.fm6` |
| B3 | WURLI | APROXIMADO | `dx7/vrc110a (1).syx #08 WurliChrs` | `B03_WURLI.fm6` |
| B4 | STRINGS 1 | EXATO | `dx7/vrc103a.syx #08 STRINGS 1` | `B04_STRINGS_1.fm6` |
| B5 | STRINGS 2 | EXATO | `dx7/vrc103a.syx #09 STRINGS 2` | `B05_STRINGS_2.fm6` |
| B6 | STRINGS 3 | EXATO | `dx7/vrc103a.syx #10 STRINGS 3` | `B06_STRINGS_3.fm6` |
| B7 | STRINGS 4 | EXATO | `dx7/vrc103a.syx #11 STRINGS 4` | `B07_STRINGS_4.fm6` |
| B8 | STRINGS 5 | EXATO | `dx7/vrc103a.syx #12 STRINGS 5` | `B08_STRINGS_5.fm6` |
| B9 | STRINGS 6 | EXATO | `dx7/vrc103a.syx #13 STRINGS 6` | `B09_STRINGS_6.fm6` |
| B10 | STRINGS 7 | EXATO | `dx7/vrc103a.syx #14 STRINGS 7` | `B10_STRINGS_7.fm6` |
| B11 | STRINGS 8 | EXATO | `dx7/vrc103a.syx #15 STRINGS 8` | `B11_STRINGS_8.fm6` |
| B12 | CHORUS 1 | EXATO | `dx7/vrc103b.syx #08 CHORUS 1` | `B12_CHORUS_1.fm6` |
| B13 | CHORUS 4 | EXATO | `dx7/vrc103b.syx #11 CHORUS 4` | `B13_CHORUS_4.fm6` |
| B14 | E.ORGAN 1 | EXATO | `dx7/vrc103b.syx #17 E. ORGAN 1` | `B14_E_ORGAN_1.fm6` |
| B15 | E.ORGAN 2 | EXATO | `dx7/vrc103b.syx #18 E. ORGAN 2` | `B15_E_ORGAN_2.fm6` |
| B16 | ANA BRASS | APROXIMADO | `dx7/vrc106a .syx #14 SYN.BRA. 1` | `B16_ANA_BRASS.fm6` |
| B17 | FAT SYN | APROXIMADO | `dx7/vrc110b (1).syx #10 Anna Fat` | `B17_FAT_SYN.fm6` |
| B18 | SPACE PAD | APROXIMADO | `dx7/vrc112a.syx #31 SPACE-TRIP` | `B18_SPACE_PAD.fm6` |
| B19 | SWEEP | APROXIMADO | `dx7/vrc111b (1).syx #15 StrSweep` | `B19_SWEEP.fm6` |
| B20 | FM RHODES | APROXIMADO | `dx7/vrc110a (1).syx #04 VicRhodes` | `B20_FM_RHODES.fm6` |
| B21 | OB-8 STRG | APROXIMADO | `dx7/vrc109b .syx #20 ANALOG-STG` | `B21_OB-8_STRG.fm6` |
| B22 | ANALOG PAD | APROXIMADO | `dx7/vrc110b (1).syx #04 Digi Pad` | `B22_ANALOG_PAD.fm6` |
| B23 | WARM PAD | APROXIMADO | `dx7/2.syx #30 Slow3D Pad` | `B23_WARM_PAD.fm6` |
| B24 | SHIMMER | EXATO | `dx7/rom2b.syx #23 SHIMMER` | `B24_SHIMMER.fm6` |

## Não encontrados no anexo

- **DYNO RHODES** — No exact or reliable source patch found in the supplied archive or in the linked Yamaha Black Boxes collection.
- **JUPITER 8** — No exact source patch found in the supplied archive or in the linked Yamaha Black Boxes collection.
- **APOLLO** — No exact source patch found in the supplied archive or in the linked Yamaha Black Boxes collection.
- **AN ENDING** — No exact source patch found in the supplied archive or in the linked Yamaha Black Boxes collection.
- **PROPHET 5** — No exact source patch found in the supplied archive or in the linked Yamaha Black Boxes collection.
- **MINIMOOG** — No exact source patch found in the supplied archive or in the linked Yamaha Black Boxes collection.

## Como usar

1. Abra o Tinoco FM6 Editor.
2. Importe `tinoco-fm6-solicitados.syx` ou os arquivos individuais da pasta `fm6/`.
3. Revise os slots B1–B24.
4. Use **Enviar banco**.
5. Confirme no monitor `Banco finalizado: rc=0`.
6. No FM-1, selecione uma Track com engine FM6 e navegue em **EDIT → EDIT 2 → SLOT → B1–B24**.

Os nomes solicitados foram limitados a 10 caracteres quando gravados no registro FM6. O `manifest.csv` preserva o nome solicitado, o nome real encontrado e a origem.
