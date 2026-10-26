// Builds the redirect list written to dist/_redirects (format read by Cloudflare Pages and Netlify)
// and, on GitHub Pages, to HTML redirect pages. "de" is relative to the site root; "para" already
// carries the base path (see url.mjs).
// Sources: MIGRACAO in config/site.mjs, products under review, legacy catalog/warranty PDF paths
// and the hand-maintained dados/redirecionamentos.csv.

import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { parseCsv } from './csv.mjs';
import { slugify } from './texto.mjs';
import { catalogo, CatalogError } from './catalogo.mjs';
import { MIGRACAO } from '../../config/site.mjs';
import { GARANTIA } from '../../config/conteudo.mjs';
import { url } from './url.mjs';

const MANUAL_FILE = join('dados', 'redirecionamentos.csv');

function readManual(errors) {
  if (!existsSync(MANUAL_FILE)) return [];
  const { rows } = parseCsv(readFileSync(MANUAL_FILE, 'utf8'));
  return rows.flatMap(({ line, values }) => {
    const { de, para } = values;
    if (!de?.startsWith('/') || !(para?.startsWith('/') || para?.startsWith('https://'))) {
      errors.push(`${MANUAL_FILE} linha ${line}: "de" deve começar com / e "para" com / ou https://`);
      return [];
    }
    return [{ de, para: url(para), status: 301 }];
  });
}

export function redirecionamentos() {
  const { categorias, porSlug, emAnalise, catalogos } = catalogo();
  const errors = [];
  const list = [];
  const add = (de, para, status = 301) => list.push({ de, para, status });

  // Every live URL of the new site, so nothing redirects away from a real page
  const live = new Set([url('/'), url('/produtos/'), ...[...porSlug.values()].map((p) => p.url)]);
  const byTerm = new Map();
  for (const categoria of categorias) {
    live.add(categoria.url);
    byTerm.set(categoria.slug, categoria.url);
    for (const sub of categoria.subcategorias) {
      live.add(sub.url);
      // When a subcategory exists in two categories, the bigger one wins
      const current = byTerm.get(sub.slug);
      if (!current || current.count < sub.produtos.length) byTerm.set(sub.slug, { url: sub.url, count: sub.produtos.length });
    }
  }
  const termUrl = (term) => {
    const hit = byTerm.get(MIGRACAO.aliases[term] ?? term);
    return typeof hit === 'string' ? hit : hit?.url;
  };

  for (const r of MIGRACAO.fixos) add(r.de, url(r.para));

  for (const path of MIGRACAO.urlsAntigas) {
    if (live.has(url(path))) continue;
    const term = path.split('/').filter(Boolean).pop();
    const target = termUrl(term);
    if (target) add(path, target);
    else if (path.startsWith('/produto-tag/')) add(path, url(`/produtos/?busca=${encodeURIComponent(term.replace(/-/g, ' '))}`));
    else add(path, url('/produtos/'));
  }

  // Products under review are temporarily off the site: 302 to their category
  for (const p of emAnalise) {
    if (!p.slug) continue;
    const categoria = categorias.find((x) => x.nome.toLocaleLowerCase('pt-BR') === String(p.categoria).toLocaleLowerCase('pt-BR'));
    const sub = categoria?.subcategorias.find((s) => s.slug === slugify(String(p.subcategoria).split('|')[0]));
    add(`/produtos/${p.slug}/`, sub?.url ?? categoria?.url ?? url('/produtos/'), 302);
  }

  for (const c of catalogos) for (const old of c.legado ?? []) add(old, c.url);
  for (const g of GARANTIA) if (g.certificado?.legado) add(g.certificado.legado, g.certificado.url);

  list.push(...readManual(errors));
  if (errors.length) throw new CatalogError(errors);

  // Also match the path without its trailing slash; later entries (manual) win over generated ones
  const byFrom = new Map();
  for (const r of list) {
    byFrom.set(r.de, r);
    if (r.de.endsWith('/') && r.de.length > 1) byFrom.set(r.de.slice(0, -1), { ...r, de: r.de.slice(0, -1) });
  }
  return [...byFrom.values()].filter((r) => url(r.de) !== r.para);
}

export const formatRedirects = (list) => list.map((r) => `${url(r.de)} ${r.para} ${r.status}`).join('\n') + '\n';
