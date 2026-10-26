# Torkz Ferramentas

Site estático de catálogo da [Torkz](https://torkzferramentas.com.br), feito em [Astro](https://astro.build) a partir do template `catalogo-base`. Substitui o WordPress/WooCommerce: os produtos vêm de planilhas CSV versionadas no Git, e cada alteração publicada gera o site de novo.

As decisões da migração e o que ainda falta fazer estão em [`docs/migracao-torkz.md`](docs/migracao-torkz.md).

O que o site entrega:

- Home, listagem com busca, páginas de categoria e subcategoria, página de produto (galeria, ficha técnica, garantia, manual em PDF, botão de compra na taQi), atendimento (canais, formulário, políticas de garantia, FAQ), catálogo em PDF e 404.
- Validação dos dados: o build **para com erro** e mostra arquivo e linha quando um CSV tem problema.
- Fotos: qualquer JPG/PNG/WebP em `imagens/produtos/{sku}/` vira WebP de 1600px e 640px no build.
- SEO: sitemap, robots.txt, canonical, Open Graph e JSON-LD (Organization, WebSite, Product, BreadcrumbList, ItemList, FAQPage).
- Redirecionamentos dos endereços do WordPress (`/product/…`, `/produto-tag/…`, PDFs em `/wp-content/uploads/…`): `dist/_redirects` (Cloudflare Pages e Netlify) e páginas HTML de redirecionamento no GitHub Pages.
- Publicação no GitHub Pages a cada push na `main`, com verificação de links quebrados.

## Criar um site novo a partir deste

1. Copie esta pasta (sem `node_modules/`, `dist/`, `.astro/`, `public/img/` e `src/generated/`) para a pasta do novo site e rode `git init`.
2. Troque `"name"` no `package.json`.
3. Edite os arquivos de configuração (detalhes abaixo):
   - `config/site.mjs`: marca, endereço, contatos, cores, categorias, revendas, analytics, formulário e migração.
   - `config/conteudo.mjs`: textos da home, "Quem somos", catálogos em PDF, garantia e perguntas frequentes.
4. Coloque a identidade visual em `public/`: `marca/logo.svg`, `marca/logo-negativo.svg` (versão para fundo escuro), `favicon-32.png`, `favicon-192.png` e `apple-touch-icon.png`.
5. Substitua os produtos de exemplo: limpe `dados/*.csv` e `imagens/produtos/`, ou importe do site antigo (veja "Migrar de um WooCommerce").
6. Rode `npm install` e `npm run dev`.

Não é preciso mexer em `src/` para montar um site novo. Mexa só quando quiser mudar layout ou criar páginas.

## Rodar no computador

Requer Node.js 22.23 ou mais novo.

```bash
npm install
npm run dev        # site em http://localhost:4321, atualiza ao salvar
npm run validar    # confere os CSVs sem gerar o site
npm run build      # gera o site final em dist/
npm run preview    # serve o dist/ para conferir antes de publicar
npm run verificar  # depois do build: procura links internos quebrados
```

## Configuração (`config/site.mjs`)

| Bloco | O que define |
|---|---|
| `PRODUCAO_URL` | Endereço oficial. As métricas só carregam nele |
| `SITE` | Nome, idioma, título e descrição padrão, slogan, razão social, endereço, e-mail, WhatsApp (`null` esconde os botões) |
| `MARCA` | Arquivos de logo, largura do logo no topo, logo quadrado para o Google e imagem padrão de compartilhamento |
| `TEMA` | Cores, fonte e arredondamento. Cada chave de `cores` vira uma variável CSS (`--bg`, `--ink`, `--accent`...) |
| `ANALYTICS` | IDs do GA4 e do Microsoft Clarity (vazio desliga) |
| `CATEGORIAS` | Categorias de primeiro nível, com resumo e cores. A coluna `categoria` do CSV precisa usar um destes nomes |
| `HOME` | Fotos do topo da home, capas das categorias e produtos em destaque, apontando para `{ sku, imagem }` |
| `REVENDAS` | Lojas da seção "Onde encontrar". Lista vazia esconde a seção e os links |
| `LOJAS_PARCEIRAS` | Domínio do `link_compra` → nome da loja, para o botão "Comprar em {loja}" |
| `CONTATO` | Assuntos do formulário e o serviço que recebe as mensagens (`envio: null` abre o e-mail do visitante). Há um exemplo da Emarsys no comentário |
| `MIGRACAO` | Endereços antigos que viram 301, apelidos de termos antigos e os atributos do WooCommerce usados na importação |

Cada categoria tem três cores: `cor` (faixas, marcadores e o fundo do topo da página da categoria), `corTexto` (versão escura, legível sobre fundo claro) e `corSobre` (cor do texto em cima de `cor`). Confira o contraste antes de publicar.

### Fonte

O padrão é a fonte do sistema. Para usar uma webfont do [Fontsource](https://fontsource.org):

```bash
npm install @fontsource-variable/inter
```

Importe a fonte no topo de `src/layouts/Base.astro` com `import '@fontsource-variable/inter';` e defina `TEMA.fonte` como `"'Inter Variable', system-ui, sans-serif"`. Para uma fonte licenciada, adicione os `.woff2` e um `@font-face` em `src/styles/global.css`.

### Seções opcionais

| Seção | Aparece quando |
|---|---|
| Página `/catalogos/` e faixa de catálogos da home | `CATALOGOS` tem itens |
| "Onde encontrar" | `REVENDAS` tem itens |
| "Quem somos" | `TEXTOS.sobre` não é `null` |
| Garantia no atendimento | `GARANTIA` tem itens |
| Perguntas frequentes | `FAQ` tem itens |
| Botões de WhatsApp | `SITE.whatsapp` não é `null` |

## Dados do catálogo

| Arquivo | O que é |
|---|---|
| `dados/produtos.csv` | Produtos publicados |
| `dados/produtos-em-analise.csv` | Produtos com dados em conflito, **não publicados**. A coluna `motivo` diz o que corrigir. Os endereços deles redirecionam (302) para a categoria |
| `dados/especificacoes.csv` | Ficha técnica: uma linha por atributo (`sku; ordem; grupo; atributo; valor`). O atributo `Destaque` vira item de lista |
| `dados/redirecionamentos.csv` | Endereços antigos que devem apontar para novos (`de; para; observacao`) |
| `imagens/produtos/{sku}/` | Fotos do produto: `1.jpg`, `2.jpg`... na ordem de exibição (jpg, png, webp, gif ou avif) |

Os CSVs usam `;` como separador e UTF-8, e abrem direto no Excel em português.

### Colunas de `produtos.csv`

| Coluna | Regra |
|---|---|
| `sku` | Obrigatório e único. É também o nome da pasta de fotos |
| `slug` | Final do endereço (`/produtos/{slug}/`). Só minúsculas, números e hífens. **Não mude sem criar um redirecionamento** |
| `nome` | Obrigatório |
| `categoria` | Um dos nomes de `CATEGORIAS` |
| `subcategoria` | Obrigatória. Mais de uma separada por `\|`. Uma subcategoria nova vira página automaticamente |
| `tags` | Opcional, separadas por `\|`. Entram na busca |
| `descricao_curta` | Texto de abertura da página do produto |
| `descricao` | Texto longo opcional ("Sobre o produto") |
| `garantia` | Ex.: `60 meses sobre defeitos de fabricação` |
| `link_compra` | Endereço `https://` da loja parceira. Vazio: o botão vira "Onde encontrar" |
| `ativo` | `sim` ou `não` |

## Migrar de um WooCommerce

`scripts/importar-woocommerce.mjs` lê a API pública da loja (sem chaves), monta os CSVs, baixa as fotos por SKU e gera `docs/relatorio-importacao.md` com o que precisa de decisão.

```bash
npm run importar -- --origem https://www.site-antigo.com.br --sobrescrever
```

- `--sem-imagens` gera só os CSVs e o relatório.
- `--sobrescrever` é obrigatório quando já existem CSVs (como os de exemplo), para não apagar edições manuais por engano.
- A categoria vem do atributo `MIGRACAO.woocommerce.atributoCategoria` ou, se não houver, da categoria-mãe do WooCommerce. A subcategoria vem de `atributoSubcategoria`, das categorias-filhas ou, com `subcategoriaPelasTags: true`, das tags do produto.
- A ficha técnica vem dos atributos do produto e das linhas "Atributo: valor" da descrição.
- Produtos sem SKU, sem categoria, sem fotos, duplicados ou com endereço de outro produto vão para `produtos-em-analise.csv`.

Depois da importação, siga os passos do relatório: cadastrar as categorias em `config/site.mjs`, colar os endereços antigos em `MIGRACAO.urlsAntigas` e rodar `npm run validar`.

## Publicação

### GitHub Pages

O workflow `.github/workflows/pages.yml` gera e publica o site a cada push na `main` (dá para rodar à mão em **Actions › Deploy no GitHub Pages › Run workflow**). Em **Settings › Pages**, a origem precisa estar como **GitHub Actions**.

- Sem domínio próprio, o site fica em `https://usuario.github.io/repositorio/`. Todo link interno passa por `url()` de `src/lib/url.mjs`, que adiciona o prefixo `BASE_PATH`. **Em links e caminhos de imagem novos, use `url('/caminho/')`** em vez de `'/caminho/'`.
- Domínio próprio: configure em **Settings › Pages › Custom domain**. O workflow passa a gerar o site na raiz, sem mudar código.
- O GitHub Pages não lê `_redirects`: o build cria páginas HTML que redirecionam os endereços antigos terminados em `/`.
- `PUBLIC_ARQUIVOS_URL` (PDFs dos catálogos) vem da variável de repositório de mesmo nome, em **Settings › Secrets and variables › Actions › Variables**.

Para gerar localmente como no GitHub Pages:

```bash
SITE_URL=https://usuario.github.io BASE_PATH=/repositorio GITHUB_PAGES=true npm run build
BASE_PATH=/repositorio npm run verificar
```

No Git Bash do Windows, rode antes `export MSYS2_ENV_CONV_EXCL=BASE_PATH`. Sem isso, o Git Bash troca `/repositorio` por um caminho do Windows.

### Cloudflare Pages ou Netlify

- Comando de build: `npm run build`
- Pasta publicada: `dist`
- Variáveis: `NODE_VERSION=22.23.4` e, se houver catálogos em PDF, `PUBLIC_ARQUIVOS_URL`

Os dois serviços leem o `dist/_redirects` gerado no build.

### Arquivos grandes

PDFs de catálogo costumam passar de 25 MB, o limite por arquivo do Cloudflare Pages, e incham o Git. Hospede-os num armazenamento de arquivos (ex.: Cloudflare R2 em `arquivos.exemplo.com.br`), em `/catalogos/{arquivo}`, e configure `PUBLIC_ARQUIVOS_URL`. PDFs pequenos, como certificados de garantia, podem ficar em `public/arquivos/`.

## Estrutura

```
config/            o que muda de um site para outro
dados/             CSVs do catálogo
imagens/produtos/  fotos originais, por SKU
public/            logo, favicons e arquivos servidos como estão
scripts/           imagens, validação, verificação de links e importação
src/lib/           leitura e validação dos dados, URLs, SEO, tema e redirecionamentos
src/components/    cabeçalho, rodapé, listagem, card, formulário, FAQ, ícones
src/pages/         rotas do site
src/styles/        estilos globais (as cores vêm de config/site.mjs)
```

As URLs seguem o formato do WooCommerce (`/produtos/{slug}/` e `/categoria-produto/{categoria}/{subcategoria}/`), o que preserva os endereços numa migração de WordPress.
