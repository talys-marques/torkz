#!/usr/bin/env node
// ONE-TIME MIGRATION: imports a WooCommerce catalog (public Store API, no keys needed) into the
// CSVs the site reads, downloads the photos by SKU and converts them to resized WebP.
// After the migration the CSVs are edited by hand (via Git), so this script refuses to
// overwrite them unless asked to.
//
// Usage (from the project root):
//   node scripts/importar-woocommerce.mjs --origem https://www.site-antigo.com.br
//   ... --sem-imagens      CSVs and report only
//   ... --sobrescrever     overwrite existing dados/*.csv
//   ... --tamanho 1600     longest image side in px (default: 1600)
//   ... --qualidade 80     WebP quality 1-100 (default: 80)
//
// Category: the attribute MIGRACAO.woocommerce.atributoCategoria when the product has it,
// otherwise the top-level WooCommerce category. Subcategory: atributoSubcategoria, otherwise
// the product's child categories, then its tags when MIGRACAO.woocommerce.subcategoriaPelasTags
// is on. Other attributes and "Key: Value" lines of the description
// become the spec sheet; one named "Garantia" goes to the garantia column.
//
// Output:
//   dados/produtos.csv              products ready to publish
//   dados/produtos-em-analise.csv   products with missing data, NOT published (column "motivo")
//   dados/especificacoes.csv        specs for both files above
//   imagens/produtos/{sku}/1.webp   source images used by the site build
//   docs/relatorio-importacao.md    what needs a decision, category list and old URLs
//   .cache/originais/{sku}/1.jpg    download cache, never published

import { mkdir, writeFile, stat } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';
import { MIGRACAO } from '../config/site.mjs';
import { slugify } from '../src/lib/texto.mjs';
import { PRODUCT_COLUMNS, SPEC_COLUMNS } from '../src/lib/catalogo.mjs';

const args = process.argv.slice(2);
const argValue = (name, fallback) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);
const ORIGEM = argValue('--origem', '')?.replace(/\/$/, '');
const SKIP_IMAGES = args.includes('--sem-imagens');
const OVERWRITE = args.includes('--sobrescrever');
const MAX_SIDE = Number(argValue('--tamanho', 1600));
const WEBP_QUALITY = Number(argValue('--qualidade', 80));
const DATA_DIR = 'dados';
const IMAGES_DIR = join('imagens', 'produtos');
const CACHE_DIR = join('.cache', 'originais');
const DOCS_DIR = 'docs';
const IMG_CONCURRENCY = 6;
const WC = MIGRACAO.woocommerce;
const IGNORED = new Set(WC.ignorarCategorias.map((c) => c.toLocaleLowerCase('pt-BR')));

// ─── Text ────────────────────────────────────────────────────────────────────

const NAMED_ENTITIES = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ',
  ndash: '–', mdash: '—', ldquo: '"', rdquo: '"', lsquo: "'", rsquo: "'",
  hellip: '…', deg: '°', ordm: 'º', ordf: 'ª', times: '×', sup2: '²', sup3: '³',
};

function decodeEntities(s) {
  return String(s ?? '')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z0-9]+);/gi, (m, n) => NAMED_ENTITIES[n.toLowerCase()] ?? m);
}

const cleanSpaces = (s) => s.replace(/[ ​\t ]+/g, ' ').trim();

// Strips HTML (including Word/Office span soup) into plain paragraphs
function htmlToText(html) {
  const text = decodeEntities(
    String(html ?? '')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(p|div|li|h[1-6])>/gi, '\n')
      .replace(/<[^>]+>/g, '')
  );
  return text.split('\n').map(cleanSpaces).filter(Boolean).join('\n');
}

// ─── Specs written inside the description ────────────────────────────────────
// Many stores keep the spec sheet in the description HTML instead of attributes:
//   <h5>Group</h5><p>Key: Value<br>Key: Value</p>   or   <p><b>Group</b></p><p>Key: Value</p>
//   <p><strong>Label</strong><br>Value</p>            (one field per block)
// Key/value lines become specs; everything else stays as prose in the descricao column.

const H = '\u0001H\u0001';

// Text pasted without line breaks glues fields together: "Marca: TorkzModelo: TRE0008" or
// "01 Serra tico-tico01 Chave allen". Splits before a capitalized word stuck to the previous one
// (units such as Kg, Hz, mAh are too short to match) and before a glued "01 " item counter.
const GLUED = /(?<=[a-zà-úç0-9.)°%])(?<!(?:^|\s)\d{1,2})(?=[A-ZÁÉÍÓÚÂÊÔÃÕÇ][a-zà-úç]{2,})|(?<=[^\d\s(.,x+/-])(?=0\d\s)/g;
const unglue = (line) => line.split(GLUED);
const GENERAL_GROUP = 'Informações gerais';

function descriptionToLines(html) {
  const marked = String(html ?? '')
    // Unwrap Office/Word spans first, so <b><span>Label</span></b> reads as <b>Label</b>
    .replace(/<\/?span[^>]*>/gi, '')
    .replace(/<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/gi, (_, inner) => `\n${H}${inner.replace(/<[^>]+>/g, '')}\n`)
    .replace(/<p[^>]*>\s*<(strong|b)>([\s\S]*?)<\/\1>\s*<\/p>/gi, (_, __, inner) => `\n${H}${inner.replace(/<[^>]+>/g, '')}\n`)
    .replace(/<(strong|b)>([^<]*)<\/\1>\s*<br\s*\/?>/gi, (_, __, inner) => `\n${H}${inner}\n`);
  return htmlToText(marked)
    .split('\n')
    .flatMap(unglue)
    .map((line) => {
      const raw = cleanSpaces(line.replaceAll(H, '').replace(/^[•·*]\s*/, ''));
      // A short line ending in ":" ("Diferenciais do produto:") also opens a group
      const isHeading = line.startsWith(H) || (/:$/.test(raw) && raw.length <= 60);
      return { isHeading, text: raw.replace(/:$/, '').trim() };
    })
    .filter((l) => l.text);
}

const capitalize = (s) => s.charAt(0).toLocaleUpperCase('pt-BR') + s.slice(1);

function splitKeyValue(line) {
  const m = line.match(/^([^:]{2,60}):\s*(.+)$/);
  return m ? { key: capitalize(cleanSpaces(m[1])), value: cleanSpaces(m[2]) } : null;
}

function parseSpecs(html, productName) {
  const lines = descriptionToLines(html);
  const specs = [];
  const prose = [];
  let i = 0;
  // Lines before the first heading: key/values go to the general group, the rest is prose
  while (i < lines.length && !lines[i].isHeading) {
    const kv = splitKeyValue(lines[i].text);
    if (kv) specs.push({ grupo: GENERAL_GROUP, atributo: kv.key, valor: kv.value });
    else prose.push(lines[i].text);
    i++;
  }
  while (i < lines.length) {
    const heading = lines[i++].text;
    const body = [];
    while (i < lines.length && !lines[i].isHeading) body.push(lines[i++].text);
    if (!body.length) continue;
    const pairs = body.map(splitKeyValue);
    const group = capitalize(heading.toLocaleLowerCase('pt-BR'));
    if (pairs.some(Boolean)) {
      // Grouped section; lines without "Key:" show as bullet points ("Destaque")
      body.forEach((t, idx) => specs.push(pairs[idx] ? { grupo: group, atributo: pairs[idx].key, valor: pairs[idx].value } : { grupo: group, atributo: 'Destaque', valor: t }));
    } else if (heading.length > 40 || slugify(heading) === slugify(productName)) {
      // Product-title heading introduces marketing text
      prose.push(...body);
    } else if (body.length > 1) {
      body.forEach((t) => specs.push({ grupo: group, atributo: 'Destaque', valor: t }));
    } else {
      // Single-field section: "Garantia" → 60 meses
      specs.push({ grupo: GENERAL_GROUP, atributo: group, valor: body[0] });
    }
  }
  return { specs, prose: prose.join('\n') };
}

// Share of slug words found in the name; low values mean the slug came from another product
function slugMatchesName(slug, name) {
  const slugWords = slug.replace(/-\d+$/, '').split('-').filter((w) => w.length > 2);
  const nameWords = new Set(slugify(name).split('-'));
  if (!slugWords.length) return true;
  return slugWords.filter((w) => nameWords.has(w)).length / slugWords.length >= 0.5;
}

// Semicolon + UTF-8 BOM: opens correctly in Excel with pt-BR locale, where commas are decimals
function toCsv(rows, columns) {
  const esc = (v) => {
    const s = v == null ? '' : String(v);
    return /[;"\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return '﻿' + [columns.join(';'), ...rows.map((r) => columns.map((c) => esc(r[c])).join(';'))].join('\r\n') + '\r\n';
}

// ─── Data access ─────────────────────────────────────────────────────────────

async function fetchJson(url, tries = 3) {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      if (attempt >= tries) throw new Error(`${url}: ${err.message}`);
      await new Promise((r) => setTimeout(r, 1000 * attempt));
    }
  }
}

async function fetchAll(path) {
  const all = [];
  for (let page = 1; ; page++) {
    const batch = await fetchJson(`${ORIGEM}/wp-json/wc/store/v1/${path}?per_page=100&page=${page}`);
    all.push(...batch);
    if (batch.length < 100) return all;
  }
}

// ─── Images ──────────────────────────────────────────────────────────────────

const fileInfo = (path) => stat(path).then((s) => s, () => null);

// Downloads each original once (cached), then writes a resized WebP.
// Reruns skip downloads that exist and conversions newer than their original.
async function processImages(jobs) {
  const failures = [];
  let done = 0;
  const queue = [...jobs];
  async function worker() {
    while (queue.length) {
      const job = queue.shift();
      let stage = 'download';
      try {
        let original = await fileInfo(job.original);
        if (!original) {
          const res = await fetch(job.url);
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          await writeFile(job.original, Buffer.from(await res.arrayBuffer()));
          original = await fileInfo(job.original);
        }
        stage = 'conversão';
        const webp = await fileInfo(job.dest);
        if (!webp || webp.mtimeMs < original.mtimeMs) {
          await sharp(job.original, { animated: true })
            .autoOrient()
            .resize({ width: MAX_SIDE, height: MAX_SIDE, fit: 'inside', withoutEnlargement: true })
            .webp({ quality: WEBP_QUALITY, effort: 5 })
            .toFile(job.dest);
        }
      } catch (err) {
        failures.push({ sku: job.sku, url: job.url, erro: `${stage}: ${err.message}` });
      }
      done++;
      if (done % 50 === 0 || done === jobs.length) process.stdout.write(`\r  imagens: ${done}/${jobs.length}`);
    }
  }
  await Promise.all(Array.from({ length: IMG_CONCURRENCY }, worker));
  process.stdout.write('\n');
  return failures;
}

// ─── Main ────────────────────────────────────────────────────────────────────

async function main() {
  if (!ORIGEM) throw new Error('Informe o site antigo: --origem https://www.site-antigo.com.br');
  if (!OVERWRITE && (await fileInfo(join(DATA_DIR, 'produtos.csv')))) {
    throw new Error(`${join(DATA_DIR, 'produtos.csv')} já existe e pode ter edições manuais. Use --sobrescrever para substituir.`);
  }
  console.log(`Lendo ${ORIGEM}...`);
  const [raw, categories] = await Promise.all([fetchAll('products'), fetchAll('products/categories')]);
  console.log(`  ${raw.length} produtos, ${categories.length} categorias`);

  const catById = new Map(categories.map((c) => [c.id, c]));
  const rootOf = (id) => {
    let c = catById.get(id);
    while (c?.parent && catById.has(c.parent)) c = catById.get(c.parent);
    return c;
  };
  const isIgnored = (name) => IGNORED.has(String(name).toLocaleLowerCase('pt-BR'));
  const attrTerms = (p, taxonomy) => (p.attributes.find((a) => a.taxonomy === taxonomy)?.terms ?? []).map((t) => cleanSpaces(decodeEntities(t.name)));
  const unique = (arr) => [...new Set(arr.filter(Boolean))];
  const slugs = new Set(raw.map((p) => p.slug));

  const produtos = [];
  const especificacoes = [];
  const imageJobs = [];
  const conflicts = new Map();
  const flag = (folder, reason) => conflicts.set(folder, [...(conflicts.get(folder) ?? []), reason]);

  // Variations are not imported: each parent product becomes one catalog item
  for (const p of raw.filter((x) => !x.parent)) {
    const sku = cleanSpaces(p.sku ?? '');
    const nome = cleanSpaces(decodeEntities(p.name));
    const folder = sku || `sem-sku-${p.id}`;
    if (!sku) flag(folder, 'Sem SKU (renomeie a pasta de fotos ao cadastrar)');

    const productCats = p.categories.map((c) => catById.get(c.id) ?? { ...c, parent: 0 }).filter((c) => !isIgnored(decodeEntities(c.name)));
    const categoria =
      attrTerms(p, WC.atributoCategoria)[0] ??
      unique(productCats.map((c) => decodeEntities(rootOf(c.id)?.name ?? c.name)).filter((n) => !isIgnored(n)))[0] ??
      '';
    const subFromAttr = attrTerms(p, WC.atributoSubcategoria);
    let subcategorias = subFromAttr.length ? subFromAttr : unique(productCats.filter((c) => c.parent).map((c) => decodeEntities(c.name)));
    // Stores without child categories may group products by tag instead
    if (!subcategorias.length && WC.subcategoriaPelasTags) subcategorias = unique(p.tags.map((t) => cleanSpaces(decodeEntities(t.name))));
    if (!categoria) flag(folder, 'Sem categoria');
    if (!subcategorias.length) flag(folder, 'Sem subcategoria');

    // "-N" slug next to an existing base: duplicate if the name gives the same base, otherwise a
    // product copied and renamed that kept someone else's URL
    const base = p.slug.replace(/-\d+$/, '');
    if (base !== p.slug && slugs.has(base) && slugify(nome) === base) flag(folder, `Possível duplicado de /produtos/${base}/`);
    else if (!slugMatchesName(p.slug, nome)) flag(folder, `URL de outro produto (sugerido: ${slugify(nome)})`);

    // Spec sheet: WooCommerce attributes first, then "Key: Value" lines of the description
    const fromAttributes = p.attributes
      .filter((a) => ![WC.atributoCategoria, WC.atributoSubcategoria].includes(a.taxonomy))
      .map((a) => ({ grupo: GENERAL_GROUP, atributo: cleanSpaces(decodeEntities(a.name)), valor: a.terms.map((t) => cleanSpaces(decodeEntities(t.name))).join(', ') }))
      .filter((s) => s.valor);
    const { specs: fromDescription, prose } = parseSpecs(p.description, nome);
    let garantia = '';
    let ordem = 0;
    for (const s of [...fromAttributes, ...fromDescription]) {
      if (/^garantia$/i.test(s.atributo) && !garantia) garantia = s.valor;
      else especificacoes.push({ sku: folder, ordem: ++ordem, ...s });
    }

    const redundant = new Set([categoria, ...subcategorias].map((s) => s.toLocaleLowerCase('pt-BR')));
    const tags = unique(p.tags.map((t) => cleanSpaces(decodeEntities(t.name)))).filter((t) => !redundant.has(t.toLocaleLowerCase('pt-BR')));

    const imageIds = new Set();
    const images = p.images.filter((img) => (imageIds.has(img.id) ? false : imageIds.add(img.id)));
    if (!images.length) flag(folder, 'Sem fotos');
    if (images.length && !SKIP_IMAGES) {
      await mkdir(join(CACHE_DIR, folder), { recursive: true });
      await mkdir(join(IMAGES_DIR, folder), { recursive: true });
    }
    images.forEach((img, idx) => {
      const ext = (img.src.split('?')[0].split('.').pop() || 'jpg').toLowerCase().replace('jpeg', 'jpg');
      imageJobs.push({ sku: folder, url: img.src, original: join(CACHE_DIR, folder, `${idx + 1}.${ext}`), dest: join(IMAGES_DIR, folder, `${idx + 1}.webp`) });
    });

    produtos.push({
      sku: folder,
      slug: p.slug,
      nome,
      categoria,
      subcategoria: subcategorias.join('|'),
      tags: tags.join('|'),
      descricao_curta: htmlToText(p.short_description),
      descricao: prose,
      garantia,
      link_compra: p.type === 'external' ? (p.add_to_cart?.url ?? '') : '',
      ativo: 'sim',
    });
  }

  produtos.sort((a, b) => a.categoria.localeCompare(b.categoria) || a.subcategoria.localeCompare(b.subcategoria) || a.nome.localeCompare(b.nome));
  const published = produtos.filter((p) => !conflicts.has(p.sku));
  const inReview = produtos.filter((p) => conflicts.has(p.sku)).map((p) => ({ motivo: conflicts.get(p.sku).join(' | '), ...p }));

  await mkdir(DATA_DIR, { recursive: true });
  await mkdir(DOCS_DIR, { recursive: true });
  await writeFile(join(DATA_DIR, 'produtos.csv'), toCsv(published, PRODUCT_COLUMNS));
  await writeFile(join(DATA_DIR, 'produtos-em-analise.csv'), toCsv(inReview, ['motivo', ...PRODUCT_COLUMNS]));
  await writeFile(join(DATA_DIR, 'especificacoes.csv'), toCsv(especificacoes, SPEC_COLUMNS));
  console.log(`  produtos.csv (${published.length}), produtos-em-analise.csv (${inReview.length}), especificacoes.csv (${especificacoes.length} linhas)`);

  let imageFailures = [];
  if (SKIP_IMAGES) console.log('  imagens: ignoradas (--sem-imagens)');
  else imageFailures = await processImages(imageJobs);

  const reportPath = join(DOCS_DIR, 'relatorio-importacao.md');
  await writeFile(reportPath, buildReport({ produtos, published, inReview, especificacoes, categories, imageJobs, imageFailures }));
  console.log(`Pronto. Veja ${reportPath}`);
}

// ─── Report ──────────────────────────────────────────────────────────────────

function table(rows, columns) {
  if (!rows.length) return '_Nenhum._\n';
  const cell = (v) => String(v ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');
  return [`| ${columns.join(' | ')} |`, `|${columns.map(() => '---').join('|')}|`, ...rows.map((r) => `| ${columns.map((c) => cell(r[c])).join(' | ')} |`)].join('\n') + '\n';
}

function buildReport({ produtos, published, inReview, especificacoes, categories, imageJobs, imageFailures }) {
  const count = (list) => Object.entries(list.reduce((m, k) => ((m[k] = (m[k] ?? 0) + 1), m), {})).sort((a, b) => b[1] - a[1]);
  const byCategory = count(produtos.map((p) => p.categoria || '(sem categoria)'));
  const bySub = count(produtos.flatMap((p) => p.subcategoria.split('|').filter(Boolean)));
  const names = byCategory.map(([n]) => n).filter((n) => n !== '(sem categoria)');
  const snippet = names.map((n) => `  { nome: '${n}', slug: '${slugify(n)}', resumo: '', cor: '#888888' },`).join('\n');
  const oldPaths = categories
    .map((c) => {
      try {
        return new URL(c.permalink).pathname;
      } catch {
        return null;
      }
    })
    .filter(Boolean);

  return `# Relatório da importação do WooCommerce

Gerado em ${new Date().toLocaleString('pt-BR')} a partir de ${ORIGEM}.

## Resumo

| Item | Total |
|---|---|
| Produtos importados | ${produtos.length} |
| Prontos para publicar (\`dados/produtos.csv\`) | ${published.length} |
| Em análise, não publicados (\`dados/produtos-em-analise.csv\`) | ${inReview.length} |
| Linhas de especificação | ${especificacoes.length} |
| Imagens | ${imageJobs.length}${SKIP_IMAGES ? ' (não baixadas)' : ''} |
| Falhas de imagem | ${imageFailures.length} |
| Sem link de compra | ${produtos.filter((p) => !p.link_compra).length} |

**Por categoria:** ${byCategory.map(([n, c]) => `${n} (${c})`).join(', ')}

**Por subcategoria:** ${bySub.map(([n, c]) => `${n} (${c})`).join(', ')}

## Próximos passos

1. Cadastre as categorias em \`CATEGORIAS\` de \`config/site.mjs\` (ajuste cores e resumos):

\`\`\`js
export const CATEGORIAS = [
${snippet}
];
\`\`\`

2. Cole os endereços antigos de categoria em \`MIGRACAO.urlsAntigas\` (\`config/site.mjs\`), para virarem redirecionamentos 301:

\`\`\`js
urlsAntigas: ${JSON.stringify(oldPaths, null, 2).replace(/\n/g, '\n  ')},
\`\`\`

3. Rode \`npm run validar\` e corrija o que ele apontar.
4. Revise os produtos em análise abaixo: corrija o dado, apague a coluna \`motivo\` e mova a linha para \`dados/produtos.csv\`.

## Produtos em análise

${table(inReview, ['motivo', 'sku', 'nome', 'slug'])}
## Falhas de imagem

${table(imageFailures, ['sku', 'url', 'erro'])}`;
}

main().catch((err) => {
  console.error(err.message ?? err);
  process.exit(1);
});
