# Relatório da importação do WooCommerce

Gerado em 26/10/2026, 13:48:29 a partir de https://torkzferramentas.com.br.

## Resumo

| Item | Total |
|---|---|
| Produtos importados | 121 |
| Prontos para publicar (`dados/produtos.csv`) | 115 |
| Em análise, não publicados (`dados/produtos-em-analise.csv`) | 6 |
| Linhas de especificação | 2252 |
| Imagens | 591 |
| Falhas de imagem | 0 |
| Sem link de compra | 61 |

**Por categoria:** Acessórios e Kits (58), Ferramentas a Bateria (24), Ferramentas Elétricas (15), Ferramentas Manuais (15), Ferramentas de Jardinagem (5), (sem categoria) (4)

**Por subcategoria:** Brocas (30), Discos (16), Furadeira (13), Parafusadeira (12), Bateria (9), Chave de Fenda (7), Carregador (6), Serra (6), Alicate (5), Gerador (4), Bits (4), Trena (4), Chave Philips (3), Esmerilhadeira (3), Pazinha para Jardim (3), Ventosas (3), Alicate Meia Cana (2), Barra de Extensão (2), Junta Universal (2), Soquetes (2), Bolsa (2), Brushless (2), Tesoura de Poda (2), Chave de Impacto (2), Martelete (2), Ancinho para Jardim (2), Chave Sextavada (1), Catraca Reversível (1), Chaves Combinadas (1), Jogo Serra Copo (1), Cortador de Galhos (1), Pistola de Pintura (1), Borrifador (1), Foice (1), Pistola de Irrigação (1), Tesoura para Cerca-Viva (1), Lixadeira (1), Plaina (1), Soprador (1), Tupia (1), Alicate de Pressão (1), Alicate Universal (1), Arco para Serra (1), Martelo (1)

## Próximos passos

1. Cadastre as categorias em `CATEGORIAS` de `config/site.mjs` (ajuste cores e resumos):

```js
export const CATEGORIAS = [
  { nome: 'Acessórios e Kits', slug: 'acessorios-e-kits', resumo: '', cor: '#888888' },
  { nome: 'Ferramentas a Bateria', slug: 'ferramentas-a-bateria', resumo: '', cor: '#888888' },
  { nome: 'Ferramentas Elétricas', slug: 'ferramentas-eletricas', resumo: '', cor: '#888888' },
  { nome: 'Ferramentas Manuais', slug: 'ferramentas-manuais', resumo: '', cor: '#888888' },
  { nome: 'Ferramentas de Jardinagem', slug: 'ferramentas-de-jardinagem', resumo: '', cor: '#888888' },
];
```

2. Cole os endereços antigos de categoria em `MIGRACAO.urlsAntigas` (`config/site.mjs`), para virarem redirecionamentos 301:

```js
urlsAntigas: [
    "/categoria-produto/acessorios-e-kits/",
    "/categoria-produto/ferramentas-a-bateria/",
    "/categoria-produto/ferramentas-de-jardinagem/",
    "/categoria-produto/ferramentas-eletricas/",
    "/categoria-produto/ferramentas-manuais/",
    "/categoria-produto/produtos/"
  ],
```

3. Rode `npm run validar` e corrija o que ele apontar.
4. Revise os produtos em análise abaixo: corrija o dado, apague a coluna `motivo` e mova a linha para `dados/produtos.csv`.

## Produtos em análise

| motivo | sku | nome | slug |
|---|---|---|---|
| Sem categoria | 100069413 | Gerador de Energia à Gasolina Torkz TRE0022 | gerador-de-energia-a-gasolina-torkz-tre0022 |
| Sem categoria | 100069414 | Gerador de Energia à Gasolina Torkz TRE0030 | gerador-de-energia-a-gasolina-torkz-tre0030 |
| Sem categoria | 100069415 | Gerador de Energia à Gasolina Torkz TRE0065 | gerador-de-energia-a-gasolina-torkz-tre0065 |
| Sem categoria | 100069416 | Gerador de Energia à Gasolina Torkz TRE0100 | gerador-de-energia-a-gasolina-torkz-tre0100 |
| Sem SKU (renomeie a pasta de fotos ao cadastrar) | sem-sku-2420 | Broca Titânio Torkz 12 mm, 5 Peças | broca-ar-torkz-titanio-12-mm-5-pecas |
| URL de outro produto (sugerido: trena-torkz-3-metros) | TRC0003 | Trena Torkz, 3 metros | trena-emborrachada-torkz-3m-trava-dupla |

## Falhas de imagem

_Nenhum._
