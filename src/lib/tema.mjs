// Turns TEMA and CATEGORIAS (config/site.mjs) into CSS variables, inlined by Base.astro.
// global.css declares neutral defaults; ":root:root" wins over them whatever the stylesheet order.
import { TEMA, CATEGORIAS } from '../../config/site.mjs';

const vars = (entries) => entries.filter(([, v]) => v != null && v !== '').map(([k, v]) => `--${k}:${v}`).join(';');

export const temaCss = () =>
  [
    `:root:root{${vars([...Object.entries(TEMA.cores), ['font', TEMA.fonte], ['radius', TEMA.raio]])}}`,
    // Category colors apply inside any element with data-categoria="{slug}"
    ...CATEGORIAS.map(
      (c) => `[data-categoria='${c.slug}']{${vars([['cat', c.cor], ['cat-ink', c.corTexto ?? c.cor], ['cat-on', c.corSobre]])}}`
    ),
  ].join('\n');
