# Migração do torkzferramentas.com.br

Site estático gerado a partir do `catalogo-base`, com o catálogo importado do WooCommerce em 26/10/2026 (`npm run importar`). O relatório automático está em `relatorio-importacao.md`.

## O que foi ajustado depois da importação

| Item | Decisão |
|---|---|
| Subcategorias | A loja não tinha categorias-filhas: as **tags** dos produtos viraram subcategorias (`MIGRACAO.woocommerce.subcategoriaPelasTags`). |
| Fichas técnicas | Várias descrições tinham campos colados sem quebra de linha ("Marca: TorkzModelo: TRE0008"). O importador agora separa esses campos. |
| Geradores (4) | Estavam sem categoria no WooCommerce. Foram para **Equipamentos à Combustão**, linha que já existia nas políticas de garantia. |
| Broca Titânio 12 mm | Estava sem SKU. Recebeu o código do modelo, `TRC0027`, como os demais acessórios. |
| Trena Torkz 3 m | O endereço antigo (`trena-emborrachada-torkz-3m-trava-dupla`) não bate com o nome, mas foi mantido para não perder o link. |
| Garantia "03 meses" | Padronizada como "3 meses". |
| Manuais de instrução | 42 PDFs baixados para `public/arquivos/manuais/` e ligados pela ficha técnica (botão "Manual de instruções" na página do produto). 3 produtos apontavam para uma pasta local do OneDrive; esse link foi removido. |
| Políticas de garantia | 4 PDFs em `public/arquivos/garantia/`, com 301 a partir dos endereços antigos. |

## Redirecionamentos

- `/product/{slug}/` (endereço do WooCommerce) → `/produtos/{slug}/`, um por produto, em `dados/redirecionamentos.csv`.
- `/produto-tag/{tag}/` → subcategoria correspondente; `/categoria-produto/produtos/` → `/produtos/`.
- PDFs antigos em `/wp-content/uploads/...` (manuais, garantias e catálogos) → arquivos novos.

## Pendências

1. **Catálogo em PDF (53 MB)**: passa do limite de 25 MB por arquivo do Cloudflare Pages. Hospedar `Torkz_CatalogoCompleto-2026.pdf` num armazenamento de arquivos em `/catalogos/` e configurar `PUBLIC_ARQUIVOS_URL` (veja "Arquivos grandes" no README). Original: `https://torkzferramentas.com.br/wp-content/uploads/2026/08/Torkz_CatalogoCompleto-2026-2.pdf`.
2. **WhatsApp da Agropecuária Hortêncio**: o site antigo usa o número `5192164401`, sem o código do país (55) e com 8 dígitos. Confirmar o número correto em `REVENDAS` (`config/site.mjs`).
3. **Formulário de contato**: o site antigo usava o formulário do Elementor (WordPress). Aqui ele abre o e-mail do visitante (`CONTATO.envio: null`). Para receber direto, configure um serviço de formulários em `CONTATO.envio`.
4. **Analytics**: preencher `ANALYTICS.ga4` e `ANALYTICS.clarity`, se houver.
5. **61 produtos sem link de compra**: o botão leva para "Onde encontrar". Preencher `link_compra` em `dados/produtos.csv` quando houver página na taQi.
