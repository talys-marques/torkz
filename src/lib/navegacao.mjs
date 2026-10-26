// Main navigation links shared by the header, footer and 404. Optional pages only appear
// when config/ has content for them.
import { url } from './url.mjs';
import { REVENDAS } from '../../config/site.mjs';
import { CATALOGOS } from '../../config/conteudo.mjs';

export const temCatalogos = CATALOGOS.length > 0;
export const temRevendas = REVENDAS.length > 0;

// Where "Onde encontrar" points: the home section, or customer service when there are no stores
export const ondeEncontrarUrl = temRevendas ? url('/#ondeencontrar') : url('/atendimento-ao-cliente/');

export const linksPrincipais = [
  temCatalogos && { href: url('/catalogos/'), label: 'Catálogos' },
  temRevendas && { href: url('/#ondeencontrar'), label: 'Onde encontrar' },
  { href: url('/atendimento-ao-cliente/'), label: 'Atendimento' },
].filter(Boolean);
