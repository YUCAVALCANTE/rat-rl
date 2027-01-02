// Rat.rl: os números do caderno e os desenhos das bancadas: a mesa vista de cima, a curva de aprendizado com a faixa das sementes, as barras e o jogo da velha.
import { tx, L } from './i18n.js';
import { h, s } from './ui.js';
import { SETAS } from './rl.js';
let M = null, indo = null;
export async function comMedidas() { // só as bancadas com redes precisam do arquivo
  if (M) return M;
  indo ||= fetch('conteudo/medidas.json?v=1').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
  try { M = await indo; } catch (e) { indo = null; throw e; }
  return M;
}
export const br = (x, c = 1) => { const t = (Math.abs(x) < 0.5 * 10 ** -c ? 0 : x).toFixed(c); return t.replace('.', L(',', '.')).replace('-', '−'); };
const meio = x => `${br(x, Number.isInteger(x) ? 0 : 1)}%`, pct = x => `${br(x, x > 0 && x < 1 || x > 99 && x < 100 ? 1 : 0)}%`, int = x => Math.round(x).toLocaleString(L('pt-BR', 'en-GB'));
export const MEDIDAS = {
  media: [() => L('Pontos por ficha', 'Points per coin'), x => br(x, 2)], arrep: [() => L('Arrependimento', 'Regret'), x => br(x, 1)], certas: [() => L('Jogou na melhor', 'Played the best'), pct], desvio: [() => L('Balanço entre sementes', 'Spread across seeds'), x => br(x, 3)],
  valor: [() => L('Valor da partida', 'Value of the start'), x => br(x, 2)], voltas: [() => L('Varreduras', 'Sweeps'), int], passos: [() => L('Jogadas até o fim', 'Moves to the end'), x => br(x, 1)],
  saida: [() => L('Chegou à saída', 'Reached the exit'), pct], ralo: [() => L('Caiu no ralo', 'Fell in the drain'), pct], pontos: [() => L('Pontos por partida', 'Points per game'), x => br(x, 1)],
  durante: [() => L('Pontos no fim do treino', 'Points late in training'), x => br(x, 1)], final: [() => L('Pontos sem explorar', 'Points without exploring'), x => br(x, 1)], pior: [() => L('Pior semente', 'Worst seed'), x => br(x, 1)], total: [() => L('Jogadas de treino', 'Training moves'), int],
  nota: [() => L('Nota média no fim', 'Mean score at the end'), x => br(x, 1)], piorNota: [() => L('Pior semente', 'Worst seed'), x => br(x, 1)], balanco: [() => L('Balanço do gradiente', 'Gradient spread'), x => br(x, 0)],
  vitorias: [() => L('Vitórias', 'Wins'), meio], empates: [() => L('Empates', 'Draws'), meio], derrotas: [() => L('Derrotas', 'Losses'), meio], certo: [() => L('Achou o lance certo', 'Found the right move'), x => (x ? L('sim', 'yes') : L('não', 'no'))], fatia: [() => L('Simulações no lance favorito', 'Simulations on the favourite move'), pct],
  cobertura: [() => L('Ações que aparecem na gravação', 'Actions seen in the recording'), pct], sim: [() => L('Pontos no simulador', 'Points in the simulator'), x => br(x, 1)],
  erroV: [() => L('Erro médio no fim', 'Mean error at the end'), x => br(x, 2)], erroPior: [() => L('Pior semente', 'Worst seed'), x => br(x, 2)],
  redeMedia: [() => L('Média das 5 sementes', 'Mean of 5 seeds'), x => br(x, 0)], redePior: [() => L('Pior semente', 'Worst seed'), x => br(x, 0)], pontos200: [() => L('Pontos (máximo 200)', 'Points (maximum 200)'), x => br(x, 0)], quedas: [() => L('Partidas com queda', 'Games with a fall'), pct],
};

// ---------- a mesa vista de cima ----------
const PECA = { B: 'bumper', R: 'ralo', E: 'saida', P: 'ficha', '#': 'parede' };
export const nomeCasa = (m, s) => L(`linha ${Math.floor(s / m.W) + 1}, coluna ${s % m.W + 1}`, `row ${Math.floor(s / m.W) + 1}, column ${s % m.W + 1}`);
export const nomePeca = c => ({ B: L('bumper', 'bumper'), R: L('ralo', 'drain'), E: L('saída', 'exit'), P: L('prêmio pequeno', 'small prize'), '#': L('parede', 'wall'), S: L('partida', 'start') }[c] || L('livre', 'free'));
export const SETA_NOME = () => [L('para cima', 'up'), L('para a direita', 'right'), L('para baixo', 'down'), L('para a esquerda', 'left')];
/** Uma casa da mesa. miolo: o que vai dentro (seta, valor, campo). */
export function casa(m, i, { V, pol, N, rastro } = {}, miolo = null, tag = 'div', at = {}) {
  const c = m.letra(i), v = V?.[i]; const el = h(tag, { class: `casa${c === '#' ? ' c-parede' : ''}${c === 'S' ? ' c-partida' : ''}${rastro?.has(i) ? ' c-rastro' : ''}${v != null ? (v >= 0 ? ' c-mais' : ' c-menos') : ''}`, ...at },
    PECA[c] ? h('img', { src: `img/pecas/${PECA[c]}.webp`, alt: '', width: 88, height: 88, class: 'c-peca' }) : null, c === 'S' ? h('span', { class: 'c-s', 'aria-hidden': 'true' }) : null,
    pol && pol[i] != null ? h('span', { class: 'c-seta', 'aria-hidden': 'true' }, seta(pol[i])) : null, v != null ? h('span', { class: 'c-valor' }, br(v, Math.abs(v) >= 100 ? 0 : 1)) : null, N && N[i] != null ? h('span', { class: 'c-valor' }, String(N[i])) : null, miolo);
  return el;
}
export const seta = a => s('svg', { viewBox: '0 0 24 24', class: 'sv-seta', 'aria-hidden': 'true' }, s('path', { d: 'M12 2.500 L21 12.500 H15.500 V21.500 H8.500 V12.500 H3 Z', transform: `rotate(${a * 90} 12 12)` }));
const resumo = (m, { pol, V }) => m.T.map((t, i) => (m.letra(i) === '#' ? null : `${nomeCasa(m, i)}: ${[m.letra(i) === '.' ? null : nomePeca(m.letra(i)), pol?.[i] != null ? SETA_NOME()[pol[i]] : null, V?.[i] != null ? br(V[i], 1) : null].filter(Boolean).join(', ') || nomePeca('.')}`)).filter(Boolean).join('; ');
export function desenharMesa(m, op = {}, legenda) {
  const R = op.rastro ? new Set(op.rastro) : null, g = h('div', { class: 'mesa-casas', role: 'img', 'aria-label': `${L('Mesa vista de cima.', 'Table seen from above.')} ${resumo(m, op)}` }, m.T.map((_, i) => casa(m, i, { ...op, rastro: R })));
  g.style.setProperty('--col', m.W); return h('figure', { class: `mesa-rl w${m.W}` }, h('div', { class: 'mesa-borda' }, g), legenda ? h('figcaption', { class: 'small' }, tx(legenda)) : null);
}
/** A legenda das peças que esta mesa tem, com os pontos de cada uma. */
export function legendaMesa(m) {
  const tem = new Set(m.mapa.join('')), P = m.premio, p = x => (x > 0 ? `+${x}` : String(x).replace('-', '−')), li = (img, n, v) => h('li', {}, img ? h('img', { src: `img/pecas/${img}.webp`, alt: '', width: 30, height: 30 }) : h('b', { class: 'lg-s', 'aria-hidden': 'true' }, 'S'), h('span', {}, n, v != null ? h('b', {}, ` ${v}`) : null));
  return h('ul', { class: 'mesa-legenda' }, li(null, L('partida', 'start')), tem.has('E') ? li('saida', L('saída', 'exit'), p(P.E)) : null, tem.has('P') ? li('ficha', L('prêmio pequeno', 'small prize'), p(P.P)) : null, tem.has('R') ? li('ralo', L('ralo', 'drain'), p(P.R)) : null, tem.has('B') ? li('bumper', 'bumper', p(P.B)) : null, tem.has('#') ? li('parede', L('parede', 'wall')) : null, h('li', { class: 'lg-passo' }, L('cada jogada', 'each move'), h('b', {}, ` ${p(P.passo)}`)), m.incl ? h('li', { class: 'lg-passo' }, L('a bola escorrega em', 'the ball slips on'), h('b', {}, ` ${Math.round(m.incl * 100)}%`), L(' das jogadas', ' of moves')) : null);
}

// ---------- a curva, com a faixa entre a pior e a melhor semente ----------
const EIXO = { jogadas: () => L('fichas', 'coins'), partidas: () => L('partidas de treino', 'training games'), lotes: () => L('lotes de treino', 'training batches'), passos: () => L('jogadas de treino', 'training moves'), instantes: () => L('instantes', 'time steps') };
export function curva(c, W = innerWidth < 720 ? 350 : 480, H = 230) {
  const E = 52, B = 34, T = c.teto != null ? 32 : 14, D = 12, todos = [...c.y, ...(c.min || []), ...(c.max || []), c.teto, c.piso, c.topo].filter(x => x != null && isFinite(x)); let lo = Math.min(...todos), hi = Math.max(...todos);
  if (c.piso == null && c.min) { const k = [...c.min].sort((a, b) => a - b); lo = Math.max(lo, k[Math.floor(k.length * 0.1)] * (k[0] < 0 ? 1.15 : 1)); } // um começo desastroso não achata o resto
  if (hi - lo < 1e-6) { hi += 1; lo -= 1; } const fol = (hi - lo) * 0.05, a = c.piso ?? lo - fol, b = (c.topo ?? hi) + fol, n = c.y.length, X = i => E + (W - E - D) * (n > 1 ? i / (n - 1) : 0), Y = v => T + (H - T - B) * (1 - (Math.max(a, Math.min(b, v)) - a) / (b - a)), pt = L_ => L_.map((v, i) => `${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join('L');
  const marcas = [0, 1, 2, 3].map(k => a + (b - a) * k / 3), cas = b - a < 2 ? 2 : b - a < 20 ? 1 : 0, teto = { simples: () => L('regra simples', 'simple rule') }[c.tetoNome]?.() || L('máximo possível', 'best possible');
  const desc = L(`Curva: começa em ${br(c.y[0], cas)} e termina em ${br(c.y[n - 1], cas)}.`, `Curve: starts at ${br(c.y[0], cas)} and ends at ${br(c.y[n - 1], cas)}.`);
  return h('figure', { class: 'curva' }, s('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': desc }, c.zona ? s('rect', { x: E, width: W - E - D, y: Y(c.zona[1]), height: Y(c.zona[0]) - Y(c.zona[1]), class: 'cv-zona' }) : null, marcas.map(v => [s('path', { d: `M${E} ${Y(v)}H${W - D}`, class: 'cv-grade' }), s('text', { x: E - 7, y: Y(v) + 5, class: 'cv-num', 'text-anchor': 'end' }, br(v, cas))]),
    c.min ? s('path', { d: `M${pt(c.max)}L${c.min.map((v, i) => [X(i), Y(v)]).reverse().map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`, class: 'cv-faixa' }) : null, c.teto != null ? [s('path', { d: `M${E} ${Y(c.teto)}H${W - D}`, class: 'cv-teto' }), s('text', { x: W - D - 4, y: Y(c.teto) - 7, class: 'cv-num cv-tn', 'text-anchor': 'end' }, teto)] : null,
    s('path', { d: `M${pt(c.y)}`, class: 'cv-linha' }), s('text', { x: E, y: H - 8, class: 'cv-num' }, c.ini ? int(c.ini) : '0'), s('text', { x: W - D, y: H - 8, class: 'cv-num', 'text-anchor': 'end' }, `${int(c.fim)} ${EIXO[c.eixo]()}`)),
    c.min ? h('figcaption', { class: 'small' }, L('Linha: média das sementes. Faixa: da pior à melhor.', 'Line: mean across seeds. Band: from worst to best.')) : null);
}
/** barras deitadas: nome, trilho e valor escrito. */
export function barras(bs, { max = null, fmt = meio, legenda = null } = {}) {
  const m = max ?? (Math.max(...bs.map(b => Math.abs(b[1]))) || 1);
  const neg = bs.some(b => b[1] < -1e-9), larg = v => Math.max(1, Math.abs(v) / m * (neg ? 50 : 100)); // com valor negativo, o zero fica no meio do trilho
  return h('figure', { class: `barras${neg ? ' com-zero' : ''}` }, h('ol', {}, bs.map(([w, v]) => { const i = h('i', { class: v < 0 ? 'neg' : null }); i.style.width = `${larg(v)}%`; if (neg) i.style.marginLeft = `${v < 0 ? 50 - larg(v) : 50}%`; return h('li', {}, h('span', { class: 'bar-w' }, MEDIDAS[w]?.[0]() || w), h('span', { class: 'bar-t', 'aria-hidden': 'true' }, i), h('span', { class: 'bar-v' }, fmt(v))); })), legenda ? h('figcaption', { class: 'small' }, tx(legenda)) : null);
}
export const nomeMaquina = i => L(`Máquina ${'ABCDE'[i]}`, `Machine ${'ABCDE'[i]}`);
export function contextoQ({ Q, ve }, nomes) { // o que o agente aprendeu em cada situação
  return h('div', { class: 'tab-rolagem', tabindex: '0', role: 'region', 'aria-label': L('O que o agente aprendeu', 'What the agent learned') }, h('table', { class: 'tab-papel' }, h('caption', {}, ve ? L('Média que ele guardou, por situação', 'The average it kept, per situation') : L('Ele guarda uma média só, misturando as situações', 'It keeps a single average, mixing the situations')), h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, L('Situação', 'Situation')), Q[0].map((_, i) => h('th', { scope: 'col', class: 'num' }, nomeMaquina(i))))), h('tbody', {}, (ve ? Q : Q.slice(0, 1)).map((q, k) => h('tr', {}, h('th', { scope: 'row' }, ve ? tx(nomes?.[k]) || String(k + 1) : L('todas juntas', 'all together')), q.map(x => h('td', { class: 'num' }, br(x, 2))))))));
}
export function velha({ tab, lances, melhor }) {
  const por = Object.fromEntries(lances.map(l => [l.i, l])), tot = lances.reduce((a, l) => a + l.n, 0);
  return h('figure', { class: 'velha' }, h('div', { class: 'velha-tab', role: 'img', 'aria-label': tab.map((x, i) => `${L('casa', 'square')} ${i + 1}: ${x ? (x > 0 ? 'X' : 'O') : L(`${por[i].n} simulações, ${br(por[i].v * 100, 0)}% de sucesso`, `${por[i].n} simulations, ${br(por[i].v * 100, 0)}% success`)}`).join('; ') }, tab.map((x, i) => h('div', { class: `vc${i === melhor ? ' vc-melhor' : ''}` }, x ? h('b', { class: x > 0 ? 'vx' : 'vo' }, x > 0 ? 'X' : 'O') : [h('b', {}, int(por[i].n)), h('small', {}, `${br(por[i].v * 100, 0)}%`)]))), h('figcaption', { class: 'small' }, L(`Joga o X. Em cada casa livre: quantas das ${int(tot)} simulações passaram por ela e a taxa de sucesso. Com borda grossa, o lance escolhido.`, `X to play. In each free square: how many of the ${int(tot)} simulations went through it and the success rate. Thick border: the chosen move.`)));
}
export { SETAS, pct, int };
