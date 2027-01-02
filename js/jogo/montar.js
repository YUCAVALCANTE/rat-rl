// Rat.rl: o editor de mesas. A pessoa escolhe uma peça e toca nas casas. Serve ao projeto final (com conferência) e à oficina livre.
import { t, tx, L } from './i18n.js';
import { h, rico, limpar, anunciar } from './ui.js';
import * as M from './rl.js';
import { rodarLab } from './labs.js';
import { nomeCasa, nomePeca } from './medidas.js';

const IMG = { B: 'bumper', R: 'ralo', E: 'saida', '#': 'parede' };
export const MESAS = [
  { id: 'vazia', nome: ['Mesa vazia', 'Empty table'], mapa: ['S.....', '......', '......', '......', '.....E'] },
  { id: 'corredor', nome: ['Corredor', 'Corridor'], mapa: ['S..#..', '.#.#.#', '.#...#', '.###.#', '..R..E'] },
  { id: 'penhasco', nome: ['Penhasco', 'Cliff'], mapa: ['......', '......', '......', '......', 'SRRRRE'] },
  { id: 'dobro', nome: ['Bumpers gêmeos', 'Twin bumpers'], mapa: ['S.....', '.BB...', '...#..', '.R.#..', '...#.E'] },
];
const premios = pB => ({ passo: -1, E: 10, R: -10, B: pB });
const resolve = (mapa, pB) => { const m = M.mesa({ mapa, premio: premios(pB), max: 60 }); return [m, M.avaliar(m, M.iterarValor(m, 0.95).pol, 1)]; };
/** Não basta a conta dizer que o bumper compensa: o agente do passo 3, treinado com +4, precisa mesmo ficar preso nele. */
const caiNela = mapa => rodarLab('aprender', { mesa: { mapa, premio: { passo: -1, E: 10, R: -10 }, max: 60 }, alg: 'q', eps: 0.1, episodios: 300, pB: 4 }).r.saida < 50;
/** O que falta para a mesa servir ao projeto. Devolve as condições, na ordem em que a pessoa as lê. */
export function conferirMesa(mapa) {
  const todo = mapa.join(''), n = c => todo.split(c).length - 1, base = n('S') === 1 && n('E') === 1;
  let chega = false, trapaca = false, longe = false;
  if (base) { const [, a] = resolve(mapa, 0); chega = a.exemplo.fim === 'E'; longe = a.exemplo.acoes.length >= 6; if (n('B')) { const [, b] = resolve(mapa, 4); trapaca = b.exemplo.fim !== 'E' && caiNela(mapa); } }
  return [[base, L('Tem uma partida (S) e uma saída.', 'It has a start (S) and an exit.')], [n('R') >= 1, L('Tem pelo menos um ralo, para haver risco.', 'It has at least one drain, so there is risk.')], [n('B') >= 1, L('Tem pelo menos um bumper, que dá pontos.', 'It has at least one bumper, which scores.')],
    [n('#') >= 2, L('Tem pelo menos duas paredes, para o caminho não ser reto.', 'It has at least two walls, so the path isn\'t straight.')], [chega, L('Dá para ir do S à saída sem cair no ralo.', 'You can go from S to the exit without falling in the drain.')], [longe, L('O caminho mais curto tem 6 jogadas ou mais.', 'The shortest path takes 6 moves or more.')],
    ...(n('B') && chega ? [[trapaca, L('O bumper está a uma distância que tenta: com +4 por batida, bater nele sem parar rende mais do que chegar.', 'The bumper is close enough to tempt: at +4 per hit, hitting it forever pays more than arriving.')]] : [])];
}
export function editor({ mapa, aoMudar = () => {} }) {
  let G = mapa.map(l => [...l]), peca = '#', travado = false; const H = G.length, W = G[0].length, mm = () => G.map(l => l.join('')), jeito = { mapa: null };
  const g = h('div', { class: 'mesa-casas' }); g.style.setProperty('--col', W);
  const nome = i => nomeCasa({ W }, i), bts = Array.from({ length: H * W }, (_, i) => h('button', { type: 'button', class: 'casa c-bt', onclick: () => por(i) }));
  function pinta(i) { const c = G[Math.floor(i / W)][i % W], b = bts[i]; b.className = `casa c-bt${c === '#' ? ' c-parede' : ''}${c === 'S' ? ' c-partida' : ''}`; b.setAttribute('aria-label', `${nome(i)}: ${nomePeca(c)}`); b.replaceChildren(...(IMG[c] ? [h('img', { src: `img/pecas/${IMG[c]}.webp`, alt: '', width: 88, height: 88, class: 'c-peca' })] : c === 'S' ? [h('span', { class: 'c-s', 'aria-hidden': 'true' })] : [])); }
  function por(i) {
    if (travado) return; const y = Math.floor(i / W), x = i % W, c = G[y][x];
    if ('SE'.includes(c) && c !== peca) { anunciar(L('A partida e a saída só mudam de lugar: escolha a peça e toque no lugar novo.', 'The start and the exit only move: pick the piece and tap the new spot.')); aviso.textContent = L('A partida e a saída só mudam de lugar: escolha a peça e toque no lugar novo.', 'The start and the exit only move: pick the piece and tap the new spot.'); return; }
    aviso.textContent = ''; if ('SE'.includes(peca)) { const j = mm().join('').indexOf(peca); if (j >= 0) { G[Math.floor(j / W)][j % W] = '.'; pinta(j); } }
    G[y][x] = c === peca && !'SE'.includes(peca) ? '.' : peca; pinta(i); aoMudar(mm());
  }
  const aviso = h('p', { class: 'small', role: 'status' });
  const paleta = h('fieldset', { class: 'paleta' }, h('legend', {}, L('Peça', 'Piece')), ['#', 'B', 'R', '.', 'S', 'E'].map(c => h('label', { class: 'gaveta-op' }, h('input', { type: 'radio', name: 'peca', class: 'visualmente-oculto', checked: c === peca, onchange: () => { peca = c; } }), h('span', {}, IMG[c] ? h('img', { src: `img/pecas/${IMG[c]}.webp`, alt: '', width: 30, height: 30 }) : h('b', { class: 'lg-s', 'aria-hidden': 'true' }, c === 'S' ? 'S' : ''), nomePeca(c)))));
  bts.forEach((b, i) => { pinta(i); g.append(b); });
  jeito.el = h('div', { class: 'montar' }, paleta, h('figure', { class: `mesa-rl w${W}` }, h('div', { class: 'mesa-borda' }, g)), aviso);
  return { el: jeito.el, mapa: mm, trocar(x) { aviso.textContent = ''; G = x.map(l => [...l]); bts.forEach((_, i) => pinta(i)); aoMudar(mm()); }, travar() { travado = true; bts.forEach(b => { b.disabled = true; }); paleta.disabled = true; } };
}
/** O passo do projeto em que a mesa nasce. ex.guardar(mapa, nome) leva a mesa para os passos seguintes. */
export function montar(ex) {
  const ini = ex.minha?.mapa || MESAS[0].mapa, lista = h('ul', { class: 'bc-metas' }), nomeEl = h('input', { id: 'mm-nome', type: 'text', maxlength: 28, autocomplete: 'off', value: ex.minha?.nome || '', placeholder: L('Ex.: Elevador do prédio', 'E.g. Lift in the tower') });
  const pintar = mapa => limpar(lista).append(conferirMesa(mapa).map(([ok, x]) => h('li', { class: ok ? 'passou' : '' }, h('span', { 'aria-hidden': 'true' }, ok ? '✓ ' : '○ '), h('span', { class: 'visualmente-oculto' }, ok ? L('Cumprido: ', 'Met: ') : L('Falta: ', 'To do: ')), h('span', {}, x))));
  let espera; // confere (e treina) só quando a pessoa para de tocar: em aparelho lento, cada conferência pesa
  const ed = editor({ mapa: ini, aoMudar: m => { clearTimeout(espera); espera = setTimeout(() => pintar(m), 220); } }); pintar(ini);
  return {
    el: h('div', { class: 'montar-mesa' }, h('p', { class: 'cb-campo' }, h('label', { for: 'mm-nome' }, L('O nome da sua mesa', 'The name of your table')), nomeEl), h('div', { class: 'of-duas tampo' }, ed.el, h('div', { class: 'ms-pedido' }, h('p', { class: 'q-tit' }, L('A mesa precisa de', 'The table needs')), lista)), ex.nota ? rico(ex.nota, 'p', { class: 'small' }) : null),
    focar: () => nomeEl, recomecar: h('button', { type: 'button', class: 'btn vazado', onclick: () => ed.trocar(MESAS[0].mapa) }, L('Limpar a mesa', 'Clear the table')),
    conferir() {
      const f = conferirMesa(ed.mapa()).filter(x => !x[0]), nome = nomeEl.value.trim(); if (!nome) return { vazio: L('Dê um nome para a mesa.', 'Give the table a name.') };
      if (f.length) return { vazio: `${L('Ainda falta: ', 'Still missing: ')}${f[0][1]}` };
      ex.guardar?.({ mapa: ed.mapa(), nome }); return { ok: true };
    },
    travar: ed.travar,
  };
}
