// Editorial content that is not product data. Empty lists hide their sections.
import { ARQUIVOS_URL } from './site.mjs';
import { url } from '../src/lib/url.mjs';

export const TEXTOS = {
  home: {
    titulo: 'A força que vai revolucionar o seu trabalho.',
    lead: 'Prepare-se para conhecer a nova marca de ferramentas que vai fazer a diferença no seu dia a dia.',
    // Third number of the hero; null hides it
    destaqueNumero: { rotulo: 'Garantia', valor: 'até 12 meses' },
  },
  // null hides the "Quem somos" section of the home
  sobre: {
    titulo: 'Garantia de força, autonomia e confiança.',
    // Optional photo under the title (public/marca/)
    imagem: { src: url('/marca/packshot.webp'), largura: 800, altura: 687, alt: 'Serra circular e bateria Torkz 20V' },
    paragrafos: [
      'A Torkz é uma marca brasileira, nascida com a missão de fornecer soluções de alta qualidade em uma ampla variedade de produtos, que incluem ferramentas elétricas, a bateria, manuais, acessórios e equipamentos à combustão.',
      'A nossa equipe é composta por profissionais apaixonados pelo que fazem, acumulando décadas de experiência no setor. Cada detalhe dos nossos produtos foi meticulosamente concebido para proporcionar mais desempenho, segurança, qualidade e confiabilidade, representando os pilares essenciais da nossa marca.',
      'A Torkz está presente em diversos pontos de venda e nos principais marketplaces do Brasil, refletindo o nosso compromisso inabalável de fornecer o melhor atendimento para nossos consumidores e parceiros.',
      'Conheça nossos produtos para descobrir sua nova referência em ferramentas!',
    ],
    valores: [
      { icone: 'bolt', titulo: 'Desempenho', texto: 'para o trabalho pesado' },
      { icone: 'shield', titulo: 'Segurança', texto: 'e confiabilidade em cada detalhe' },
      { icone: 'check', titulo: 'Qualidade', texto: 'que é garantia de força' },
    ],
  },
  rodape: 'Ferramentas elétricas, a bateria, manuais, acessórios e equipamentos à combustão. Força para realizar.',
};

// Catalog PDFs, served from ARQUIVOS_URL/catalogos/. Empty list: no /catalogos/ page.
// capa: { sku, imagem } of a catalog photo. legado: old paths redirected to the current file
export const CATALOGOS = [
  {
    titulo: 'Catálogo completo',
    ano: 2026,
    arquivo: 'Torkz_CatalogoCompleto-2026.pdf',
    tamanhoMB: 53,
    capa: { sku: 'TRB0020', imagem: 1 },
    legado: [
      '/wp-content/uploads/2026/08/Torkz_CatalogoCompleto-2026-2.pdf',
      '/wp-content/uploads/2026/01/Torkz_CatalogoCompleto-2026.pdf',
      '/wp-content/uploads/2025/10/Torkz_CatalogoCompleto-2025-10-1.pdf',
      '/wp-content/uploads/2025/10/Torkz_CatalogoCompleto-2025-10.pdf',
      '/wp-content/uploads/2025/08/Torkz_CatalogoCompleto-2025.pdf',
      '/wp-content/uploads/2024/05/Torkz-Catalogo-Completo-1.pdf',
      '/wp-content/uploads/2023/10/Catalogo-Baterias-Eletricas.pdf',
    ],
  },
].map((c) => ({ ...c, url: `${ARQUIVOS_URL}/catalogos/${c.arquivo}` }));

// Warranty section of /atendimento-ao-cliente/. Empty list hides it.
// certificado: { titulo, url: url('/arquivos/garantia/arquivo.pdf'), legado? } for a PDF in public/
const politica = (arquivo) => ({
  titulo: 'Política de garantia',
  url: url(`/arquivos/garantia/${arquivo.toLowerCase()}`),
  legado: `/wp-content/uploads/2024/09/${arquivo}`,
});

export const GARANTIA = [
  {
    linha: 'Ferramentas elétricas e a bateria',
    produtos: 'Furadeiras, parafusadeiras, serras, esmerilhadeiras, baterias e carregadores',
    texto: 'Garantia contra defeitos de fabricação a partir da data da compra, comprovada pela nota fiscal. O prazo de cada produto aparece na página dele.',
    certificado: politica('Politica-de-Garantia-Ferramentas-Eletricas-e-a-Bateria.pdf'),
  },
  {
    linha: 'Ferramentas manuais',
    produtos: 'Alicates, chaves, martelos e ventosas',
    texto: 'Garantia contra defeitos de fabricação a partir da data da compra, comprovada pela nota fiscal.',
    certificado: politica('Politica-de-Garantia-Ferramentas-Manuais.pdf'),
  },
  {
    linha: 'Equipamentos à combustão',
    produtos: 'Geradores de energia a gasolina',
    texto: 'Garantia contra defeitos de fabricação a partir da data da compra, comprovada pela nota fiscal.',
    certificado: politica('Politica-de-Garantia-Equipamentos-a-Combustao.pdf'),
  },
  {
    linha: 'Acessórios',
    produtos: 'Brocas, discos, bits, trenas e bolsas',
    texto: 'Garantia contra defeitos de fabricação a partir da data da compra, comprovada pela nota fiscal.',
    certificado: politica('Politica-de-Garantia-Acessorios.pdf'),
  },
];

// Shown on the home and on /atendimento-ao-cliente/, and sent to Google as FAQPage. Empty list hides it.
export const FAQ = [
  {
    pergunta: 'Onde posso comprar produtos Torkz?',
    resposta: 'Nas lojas e no site da taQi e nas revendas autorizadas listadas em “Onde encontrar”. Na página de cada produto, o botão de compra leva direto ao parceiro.',
  },
  {
    pergunta: 'Como aciono a garantia do meu produto?',
    resposta: 'Entre em contato pelo e-mail contato@torkzferramentas.com.br, pelo WhatsApp (51) 99501-6168 ou pelo formulário de atendimento. Tenha em mãos a nota fiscal de compra.',
  },
  {
    pergunta: 'Qual é o prazo de garantia?',
    resposta: 'O prazo aparece na página de cada produto. Fique atento também às condições de garantia que constam no manual de instruções.',
  },
  {
    pergunta: 'Onde encontro o manual de instruções?',
    resposta: 'Na página do produto, quando houver manual digital, logo abaixo da garantia. O manual impresso acompanha a embalagem.',
  },
];
