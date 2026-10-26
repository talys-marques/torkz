// Site settings: everything that changes from one brand to another, except product data
// (dados/*.csv), photos (imagens/) and editorial texts (config/conteudo.mjs).
import { url } from '../src/lib/url.mjs';

// Production address. SITE_URL + BASE_PATH override it for previews (GitHub Pages workflow)
const PRODUCAO_URL = 'https://torkzferramentas.com.br';
const ORIGEM = (process.env.SITE_URL || PRODUCAO_URL).replace(/\/$/, '');

export const SITE = {
  nome: 'Torkz',
  url: (ORIGEM + url('/')).replace(/\/$/, ''),
  producao: ORIGEM === PRODUCAO_URL,
  idioma: 'pt-BR',
  locale: 'pt_BR',
  // Default <title> (home) and meta description
  titulo: 'Torkz Ferramentas | Ferramentas elétricas, a bateria e manuais',
  descricao: 'Conheça a Torkz: ferramentas elétricas, a bateria, manuais, de jardinagem, acessórios e equipamentos à combustão. Fotos, especificações e onde comprar.',
  slogan: 'Força para realizar.',
  empresa: 'Global Distribuição de Bens de Consumo Ltda',
  endereco: { rua: 'BR 116, km 223,5, nº 7350', cidade: 'Dois Irmãos', uf: 'RS', cep: '93950-000', pais: 'BR' },
  email: 'contato@torkzferramentas.com.br',
  // null hides every WhatsApp button
  whatsapp: { numero: '5551995016168', exibicao: '(51) 99501-6168' },
};

// Files in public/. The negative logo is used on dark backgrounds (footer)
export const MARCA = {
  logo: url('/marca/logo.svg'),
  logoNegativo: url('/marca/logo-negativo.svg'),
  logoLargura: 120,
  // Square raster logo for schema.org (Google asks for at least 112x112)
  logoQuadrado: url('/favicon-192.png'),
  // Fallback image for link previews (og:image) when the page has none
  imagemCompartilhamento: url('/marca/hero-produtos.webp'),
};

// Colors and type. Each key becomes a CSS variable (--bg, --ink...) used by src/styles/global.css
export const TEMA = {
  cores: {
    bg: '#f0f3f6',
    'bg-deep': '#e3e8ee',
    surface: '#ffffff',
    ink: '#10263b',
    'ink-2': '#3f444b',
    'ink-3': '#5d646d',
    line: '#cfd6de',
    'line-soft': '#e3e8ee',
    dark: '#10263b',
    'on-dark': '#f0f3f6',
    accent: '#004a98',
  },
  fonte: "'Kanit', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  // 0 for square cards and panels; buttons and chips stay pill shaped
  raio: '4px',
};

// Loaded only on the production address, never on previews
export const ANALYTICS = {
  ga4: '',
  clarity: '',
};

// Base URL for large files kept out of Git (catalog PDFs). Set PUBLIC_ARQUIVOS_URL in the deploy,
// e.g. https://arquivos.exemplo.com.br; files are expected under /catalogos/{arquivo}
export const ARQUIVOS_URL = (import.meta.env?.PUBLIC_ARQUIVOS_URL || process.env.PUBLIC_ARQUIVOS_URL || url('/arquivos')).replace(/\/$/, '');

// Top-level categories. The "categoria" column of dados/produtos.csv must use one of these names.
// Subcategories come from the data. Only categories with published products show up on the site.
// cor: category color; corTexto: darker shade readable on light backgrounds; corSobre: text on top of cor
export const CATEGORIAS = [
  { nome: 'Ferramentas Elétricas', slug: 'ferramentas-eletricas', resumo: 'Eficiência e praticidade do que há de mais novo em ferramentas elétricas.', cor: '#004a98', corTexto: '#004a98', corSobre: '#ffffff' },
  { nome: 'Ferramentas a Bateria', slug: 'ferramentas-a-bateria', resumo: 'Versatilidade e mobilidade da energia portátil. Sem fios, sem limites.', cor: '#3b82d6', corTexto: '#1f5fae', corSobre: '#ffffff' },
  { nome: 'Ferramentas Manuais', slug: 'ferramentas-manuais', resumo: 'Mais domínio, precisão e controle para elevar as suas habilidades.', cor: '#5b6f86', corTexto: '#44566b', corSobre: '#ffffff' },
  { nome: 'Ferramentas de Jardinagem', slug: 'ferramentas-de-jardinagem', resumo: 'Poda, plantio e cuidado do jardim com ferramentas resistentes.', cor: '#2f8a5b', corTexto: '#21704a', corSobre: '#ffffff' },
  { nome: 'Equipamentos à Combustão', slug: 'equipamentos-a-combustao', resumo: 'Geradores a gasolina para energia autônoma onde a rede não chega.', cor: '#e0782b', corTexto: '#a24f12', corSobre: '#10263b' },
  { nome: 'Acessórios e Kits', slug: 'acessorios-e-kits', resumo: 'Brocas, discos, bits, baterias e carregadores para completar o trabalho.', cor: '#10263b', corTexto: '#10263b', corSobre: '#ffffff' },
];

// Photos taken from the catalog: { sku, imagem } points to imagens/produtos/{sku}/{imagem}.*
export const HOME = {
  // Brand photo of the hero (public/marca/). null falls back to the product photos below
  banner: {
    imagem: url('/marca/hero-produtos.webp'),
    fundo: url('/marca/hero-fundo.webp'),
    largura: 700,
    altura: 526,
    alt: 'Furadeira e parafusadeira Torkz 20V com maleta, baterias e carregador duplo',
  },
  // 1 to 3 photos; the first is the large one
  hero: [
    { sku: 'TRB0020', imagem: 1, alt: 'Furadeira e parafusadeira Torkz 18V com maleta' },
  ],
  // Cover per category slug; missing ones use the first photo of the category
  capas: {
    'ferramentas-eletricas': { sku: 'TRE0006', imagem: 1 },
    'ferramentas-a-bateria': { sku: 'TRB0019', imagem: 1 },
    'ferramentas-manuais': { sku: 'TRM0001', imagem: 1 },
    'ferramentas-de-jardinagem': { sku: 'TRJ0005', imagem: 1 },
    'equipamentos-a-combustao': { sku: '100069416', imagem: 1 },
    'acessorios-e-kits': { sku: 'TRK0007', imagem: 1 },
  },
  // Published SKUs shown in "Destaques" (multiples of 4 fill the grid)
  destaques: ['TRE0011', 'TRB0020', 'TRE0002', 'TRB0004', '100069416', 'TRD0001', 'TRK0008', 'TRE0016'],
};

// Where to buy. Empty list hides the "Onde encontrar" section and links. link: null hides the button
export const REVENDAS = [
  { nome: 'taQi', logo: url('/revendas/taqi.webp'), link: 'https://www.taqi.com.br/ferramentas-torkz', acao: 'Comprar na taQi', tipo: 'Lojas físicas e on-line' },
  { nome: 'Agropecuária e Ferragens Hortêncio', logo: url('/revendas/hortencio.webp'), link: 'https://wa.me/5192164401', acao: 'Chamar no WhatsApp', tipo: 'Revenda autorizada' },
  { nome: 'MixBond', logo: url('/revendas/mixbond.webp'), link: 'https://wa.me/555181297813', acao: 'Chamar no WhatsApp', tipo: 'Revenda autorizada' },
];

// Hostname of link_compra → store name, for the "Comprar em {nome}" button
export const LOJAS_PARCEIRAS = {
  'taqi.com.br': 'taQi',
};

// Contact form. envio: null opens the visitor's e-mail app with the message filled in.
// To post to a form service through a hidden iframe (Emarsys, RD Station, Formspree...), fill:
//   action:      form endpoint
//   camposFixos: hidden fields sent as they are
//   campos:      form field → field name(s) in the service ('' skips it)
// Emarsys example (same mechanism as the Modaza site):
//   envio: {
//     action: 'https://link.exemplo.com.br/u/register.php',
//     camposFixos: { CID: '123', f: '456', p: '2', a: 'r', SID: '', UID: '', llid: '', c: '', counted: '', RID: '', mailnow: '' },
//     campos: { nome: 'inp_1', email: ['inp_3', 'el'], telefone: '', assunto: '', mensagem: '' },
//   }
export const CONTATO = {
  assuntos: ['Dúvida', 'Reclamação', 'Sugestão', 'Garantia', 'Quero ser uma assistência técnica autorizada', 'Quero ser um distribuidor/representante'],
  envio: null,
};

// Migration from an older site. Every entry becomes a 301 in dist/_redirects (plus HTML redirect
// pages on GitHub Pages). Manual one-off redirects go in dados/redirecionamentos.csv instead.
export const MIGRACAO = {
  // Old category/tag URLs still indexed. Each one goes to the category or subcategory with the
  // same last segment (or its alias below), tags to a search, anything else to /produtos/
  urlsAntigas: [
    '/categoria-produto/produtos/',
    '/categoria-produto/acessorios-e-kits/',
    '/categoria-produto/ferramentas-a-bateria/',
    '/categoria-produto/ferramentas-de-jardinagem/',
    '/categoria-produto/ferramentas-eletricas/',
    '/categoria-produto/ferramentas-manuais/',
    '/produto-tag/alicate/',
    '/produto-tag/alicate-de-pressao/',
    '/produto-tag/alicate-meia-cana/',
    '/produto-tag/alicate-universal/',
    '/produto-tag/ancinho-para-jardim/',
    '/produto-tag/arco-para-serra/',
    '/produto-tag/barra-de-extensao/',
    '/produto-tag/bateria/',
    '/produto-tag/bits/',
    '/produto-tag/bolsa/',
    '/produto-tag/borrifador/',
    '/produto-tag/brocas/',
    '/produto-tag/brushless/',
    '/produto-tag/carregador/',
    '/produto-tag/catraca-reversivel/',
    '/produto-tag/chave-de-fenda/',
    '/produto-tag/chave-de-impacto/',
    '/produto-tag/chave-philips/',
    '/produto-tag/chave-sextavada/',
    '/produto-tag/chaves-combinadas/',
    '/produto-tag/cortador-de-galhos/',
    '/produto-tag/discos/',
    '/produto-tag/esmerilhadeira/',
    '/produto-tag/foice/',
    '/produto-tag/furadeira/',
    '/produto-tag/gerador/',
    '/produto-tag/jogo-serra-copo/',
    '/produto-tag/junta-universal/',
    '/produto-tag/lixadeira/',
    '/produto-tag/martelete/',
    '/produto-tag/martelo/',
    '/produto-tag/parafusadeira/',
    '/produto-tag/pazinha-para-jardim/',
    '/produto-tag/pistola-de-irrigacao/',
    '/produto-tag/pistola-de-pintura/',
    '/produto-tag/plaina/',
    '/produto-tag/serra/',
    '/produto-tag/soprador/',
    '/produto-tag/soquetes/',
    '/produto-tag/tesoura-de-poda/',
    '/produto-tag/tesoura-para-cerca-viva/',
    '/produto-tag/trena/',
    '/produto-tag/tupia/',
    '/produto-tag/ventosas/',
  ],
  // Old term slug → current category or subcategory slug
  aliases: {},
  // Fixed redirects: { de: '/loja/', para: '/produtos/' }
  fixos: [
    { de: '/shop/', para: '/produtos/' },
    { de: '/loja/', para: '/produtos/' },
    { de: '/product/', para: '/produtos/' },
    { de: '/produto-tag/', para: '/produtos/' },
    { de: '/categoria-produto/', para: '/produtos/' },
  ],
  // Used by scripts/importar-woocommerce.mjs (WooCommerce attributes that hold the categories)
  woocommerce: {
    atributoCategoria: 'pa_categoria',
    atributoSubcategoria: 'pa_subcategoria',
    ignorarCategorias: ['Sem categoria', 'Uncategorized', 'Todos os Produtos'],
    // Torkz has no child categories: product tags (Furadeira, Brocas...) become subcategories
    subcategoriaPelasTags: true,
  },
};
