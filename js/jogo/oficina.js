// Rat.rl: a oficina livre. Duas mesas, sem nota: montar uma mesa e treinar um agente nela, e rodar as bancadas das missões com a configuração que quiser.
// Tudo é calculado aqui no aparelho. Nada é enviado.
import { t, L, getLang } from './i18n.js';
import { h, limpar, rodape, anunciar } from './ui.js';
import { bancada } from './bancada.js';
import { editor, MESAS } from './montar.js';
import * as M from './rl.js';
import { lerRascunho, guardarRascunho } from './rascunho.js';
import * as E from './estado.js';

const op = (v, pt, en) => ({ v, t: { pt, en: en ?? pt } }), c = (id, pt, en, ops, ini, curto) => ({ id, rot: { pt, en }, ops, ini, curto }), nums = (...x) => x.map(n => op(n, String(n).replace('.', ',').replace('-', '−'), String(n).replace('-', '−')));
const EPS = { pt: 'Epsilon', en: 'Epsilon' };
const TREINO = { lab: 'aprender', colunas: ['final', 'saida', 'pior', 'durante', 'total'], campos: [
  c('alg', 'O método', 'The method', [op('q', 'Q-learning'), op('sarsa', 'SARSA'), op('esperado', 'Expected SARSA'), op('duplo', 'Double Q-learning'), op('mc', 'Monte Carlo'), op('dyna', 'Dyna-Q')], 'q'),
  c('eps', 'Quanto explora (epsilon)', 'How much it explores (epsilon)', [op(0, '0'), op(0.1, '10%'), op(0.3, '30%'), op(1, '100%')], 0.1, EPS), c('gama', 'Desconto (gama)', 'Discount (gamma)', nums(0.5, 0.9, 0.95, 1), 0.95, { pt: 'Gama', en: 'Gamma' }),
  c('episodios', 'Partidas de treino', 'Training games', nums(50, 300, 1000), 300, { pt: 'Partidas', en: 'Games' }), c('pB', 'Cada batida no bumper vale', 'Each bumper hit is worth', [op(0, '0'), op(1, '+1'), op(4, '+4')], 0, { pt: 'Bumper', en: 'Bumper' }), c('incl', 'A bola escorrega', 'The ball slips', [op(0, 'nunca', 'never'), op(0.1, '10%'), op(0.3, '30%')], 0, { pt: 'Escorrega', en: 'Slips' })] };
const PS = [.2, .35, .3, .55, .4];
const BANCADAS = [
  { id: 'bandit', nome: ['Cinco máquinas', 'Five machines'], colunas: ['media', 'arrep', 'certas'], fixos: { ps: PS, reps: 300 }, campos: [c('regra', 'A regra', 'The rule', [op('guloso', 'Gulosa', 'Greedy'), op('eps', 'Epsilon-greedy'), op('decai', 'Epsilon que diminui', 'Decaying epsilon'), op('ucb', 'UCB'), op('thompson', 'Thompson Sampling'), op('acaso', 'Ao acaso', 'Random')], 'eps'), c('eps', 'Epsilon (só nas duas regras com epsilon)', 'Epsilon (only for the two epsilon rules)', nums(0.01, 0.1, 0.3), 0.1, EPS), c('T', 'Fichas', 'Coins', nums(100, 500, 3000), 500)] },
  { id: 'gradiente', nome: ['Lançador', 'Plunger'], colunas: ['nota', 'piorNota', 'balanco'], campos: [c('passo', 'Tamanho do passo', 'Step size', nums(0.002, 0.01, 0.03), 0.002, { pt: 'Passo', en: 'Step' }), c('base', 'Linha de base', 'Baseline', [op(false, 'Sem', 'Without'), op(true, 'Com', 'With')], true, { pt: 'Base', en: 'Baseline' }), c('epocas', 'Quantas vezes reaproveita cada lote', 'How many times each batch is reused', nums(1, 10, 20), 1, { pt: 'Reuso', en: 'Reuse' }), c('clip', 'Corte do PPO', 'PPO clipping', [op(null, 'Sem', 'Without'), op(0.2, '0,2', '0.2')], 0.2, { pt: 'Corte', en: 'Clip' })] },
  { id: 'velha', nome: ['Jogo da velha', 'Tic-tac-toe'], colunas: ['vitorias', 'empates', 'derrotas'], campos: [c('sims', 'Simulações por jogada', 'Simulations per move', nums(0, 20, 100, 500), 100, { pt: 'Simulações', en: 'Simulations' }), c('contra', 'O adversário', 'The opponent', [op('acaso', 'Joga ao acaso', 'Plays at random'), op('perfeito', 'Não erra', 'Never errs')], 'perfeito'), c('c', 'Peso da dúvida', 'Weight of doubt', nums(0, 1.4, 5), 1.4, { pt: 'Dúvida', en: 'Doubt' })] },
  { id: 'redes', nome: ['DQN e PPO', 'DQN and PPO'], colunas: ['redeMedia', 'redePior'], campos: [c('rede', 'O agente', 'The agent', [op('dqn', 'DQN'), op('dqn-sem-replay', 'DQN sem memória de repetição', 'DQN without replay memory'), op('dqn-sem-alvo', 'DQN sem rede-alvo', 'DQN without target network'), op('ppo', 'PPO'), op('ppo-passo-grande', 'PPO com passo grande', 'PPO with a large step'), op('ppo-passo-grande-sem-corte', 'PPO com passo grande e sem corte', 'PPO with a large step and no clipping')], 'dqn')] },
];
const botao = (rot, cls, fn) => h('button', { type: 'button', class: `btn ${cls}`, onclick: fn }, rot);
function baixar(nome, blob) { const a = h('a', { href: URL.createObjectURL(blob), download: nome }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); E.ajustar('oficina', 1); }
const csv = b => new Blob(['\ufeff', b.csv()], { type: 'text/csv;charset=utf-8' });
const abas = (rot, lista, aoMudar, marca = true) => {
  const g = h('div', { class: 'of-abas', role: 'group', 'aria-label': rot }, lista.map((m, k) => h('button', { type: 'button', class: 'of-aba', 'aria-pressed': marca ? String(k === 0) : null, onclick: e => { if (marca) g.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); aoMudar(m.id); } }, L(...m.nome)))); return g;
};

// ---------- mesa 1: montar e treinar ----------
/** O desenho da mesa em PNG: as mesmas peças da tela, com a política por cima. */
async function foto(mapa, pol) {
  await document.fonts.load("40px 'Shrikhand'"); const C = 130, W = mapa[0].length, H = mapa.length, cv = h('canvas', { width: W * C + 120, height: H * C + 230 }), g = cv.getContext('2d'), im = {};
  await Promise.all(Object.entries({ B: 'bumper', R: 'ralo', E: 'saida', '#': 'parede' }).map(async ([k, n]) => { im[k] = new Image(); im[k].src = `img/pecas/${n}.webp`; await im[k].decode(); }));
  g.fillStyle = '#4a0f1d'; g.fillRect(0, 0, cv.width, cv.height); g.fillStyle = '#f7c43a'; g.font = "62px 'Shrikhand'"; g.textAlign = 'center'; g.fillText('Rat.rl', cv.width / 2, 88);
  g.fillStyle = '#d9dde0'; g.fillRect(44, 124, W * C + 32, H * C + 32);
  mapa.forEach((l, y) => [...l].forEach((ch, x) => { const X = 60 + x * C, Y = 140 + y * C, s = y * W + x; g.fillStyle = (x + y) % 2 ? '#fbeed0' : '#f5e2b6'; g.fillRect(X, Y, C, C); if (im[ch]) g.drawImage(im[ch], X + 8, Y + 8, C - 16, C - 16); if (ch === 'S') { g.fillStyle = '#7a1a2e'; g.font = "54px 'Shrikhand'"; g.fillText('S', X + 30, Y + 56); }
    if (pol?.[s] != null) { g.save(); g.translate(X + C / 2, Y + C / 2); g.rotate(pol[s] * Math.PI / 2); g.fillStyle = '#0f6a70'; g.beginPath(); [[0, -34], [30, 0], [12, 0], [12, 34], [-12, 34], [-12, 0], [-30, 0]].forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.fill(); g.restore(); } }));
  g.fillStyle = '#fbeed0'; g.font = "500 26px 'Rubik'"; g.fillText('yucavalcante.com/rat-rl', cv.width / 2, cv.height - 26); return new Promise(ok => cv.toBlob(ok, 'image/png'));
}
function mesaMinha() {
  let ult = null; const g = lerRascunho('oficina'), ini = Array.isArray(g) && g.length === 5 && g.every(l => /^[.#BRSE]{6}$/.test(l)) && /S/.test(g.join('')) && /E/.test(g.join('')) ? g : MESAS[1].mapa, aviso = h('p', { class: 'small', role: 'status' });
  const avisar = mapa => { const m = M.mesa({ mapa, premio: { passo: -1, E: 10, R: -10, B: 0 } }), p = M.avaliar(m, M.iterarValor(m, 0.99).pol, 1).exemplo; aviso.textContent = p.fim === 'E' ? L(`Caminho mais curto até a saída: ${p.acoes.length} jogadas.`, `Shortest path to the exit: ${p.acoes.length} moves.`) : L('Não há caminho até a saída. Dá para treinar assim mesmo, e ver o que o agente faz.', 'There is no path to the exit. You can still train, and see what the agent does.'); };
  const ed = editor({ mapa: ini, aoMudar: mapa => { guardarRascunho('oficina', mapa); b.mudou(); avisar(mapa); } });
  const b = bancada({ livre: true, ...TREINO, daMesa: () => ({ mesa: { mapa: ed.mapa(), premio: { passo: -1, E: 10, R: -10 }, max: 60 } }), aoRodar: (_, x) => { ult = x; bx.disabled = bp.disabled = false; } });
  const bx = botao(L('Baixar o caderno (CSV)', 'Download the notebook (CSV)'), 'vazado mini', () => { baixar('rat-rl-treino.csv', csv(b)); anunciar(L('Caderno baixado.', 'Notebook downloaded.')); });
  const bp = botao(L('Baixar a mesa (PNG)', 'Download the table (PNG)'), 'vazado mini', async () => { baixar('rat-rl-mesa.png', await foto(ed.mapa(), ult?.q.mesa.m.mapa.join() === ed.mapa().join() ? ult.q.mesa.pol : null)); anunciar(L('Imagem baixada.', 'Picture downloaded.')); });
  bx.disabled = bp.disabled = true; b.recomecar.addEventListener('click', () => { bx.disabled = bp.disabled = true; }); avisar(ini);
  return h('section', { class: 'of-mesa', 'aria-labelledby': 'of-1' }, h('h2', { id: 'of-1' }, L('A sua mesa', 'Your table')), h('p', {}, L('Escolha uma peça, toque nas casas e treine um agente nela. Cada jogada custa 1 ponto, a saída vale 10 e o ralo tira 10.', 'Pick a piece, tap the squares and train an agent on it. Each move costs 1 point, the exit is worth 10 and the drain takes 10.')),
    abas(L('Começar de', 'Start from'), MESAS, id => ed.trocar(MESAS.find(m => m.id === id).mapa), false), ed.el, aviso, b.el, h('p', { class: 'acoes' }, bp, bx, b.recomecar));
}

// ---------- mesa 2: as bancadas soltas ----------
function mesaBancadas() {
  const lugar = h('div', {});
  function montar(id) {
    const m = BANCADAS.find(x => x.id === id), bx = botao(L('Baixar o caderno (CSV)', 'Download the notebook (CSV)'), 'vazado mini', () => { baixar(`rat-rl-${m.id}.csv`, csv(b)); anunciar(L('Caderno baixado.', 'Notebook downloaded.')); }); bx.disabled = true;
    const b = bancada({ livre: true, lab: m.id, fixos: m.fixos, campos: m.campos, colunas: m.colunas, aoRodar: () => { bx.disabled = false; } }); b.recomecar.addEventListener('click', () => { bx.disabled = true; });
    limpar(lugar).append(m.id === 'bandit' ? h('p', { class: 'small' }, L(`As chances de verdade: ${PS.map(p => `${Math.round(p * 100)}%`).join(', ')}.`, `The true chances: ${PS.map(p => `${Math.round(p * 100)}%`).join(', ')}.`)) : null, b.el, h('p', { class: 'acoes' }, bx, b.recomecar));
  }
  montar(BANCADAS[0].id);
  return h('section', { class: 'of-mesa', 'aria-labelledby': 'of-2' }, h('h2', { id: 'of-2' }, L('As bancadas, sem pedido', 'The benches, with no goal')), h('p', {}, L('As mesmas bancadas das missões. Mude uma coisa por vez, e o caderno guarda cada rodada.', 'The same benches as in the missions. Change one thing at a time, and the notebook keeps every run.')), abas(L('Bancada', 'Bench'), BANCADAS, montar), lugar);
}
export function telaOficina(raiz) {
  limpar(raiz).append(h('div', { class: 'pagina larga' }, h('a', { class: 'voltar', href: '#/' }, '‹ ', t('voltarEstante')), h('article', { class: 'papel oficina', lang: getLang() === 'en' ? 'en' : 'pt-BR' }, h('h1', { tabindex: '-1' }, t('oficina')),
    h('p', { class: 'lead' }, L('A bancada da Dona Mola, sem missão e sem nota. Mexa, erre e leve o resultado com você.', 'Mrs. Spring\'s bench, with no mission and no score. Play, get it wrong and take the results with you.')), mesaMinha(), mesaBancadas()), rodape()));
  raiz.querySelector('h1').focus();
}
