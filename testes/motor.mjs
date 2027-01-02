// Confere o motor de aprendizado por reforço (js/jogo/rl.js) em problemas de resposta conhecida.
// Uso: node testes/motor.mjs
import * as M from '../js/jogo/rl.js';
let falhas = 0, oks = 0; const ok = (c, m) => { if (c) oks++; else { falhas++; console.log('  FALHOU:', m); } }, perto = (a, b, t = 0.01) => Math.abs(a - b) <= t;
// bandits
const ps = [0.4, 0.6], b = c => M.banditMuitas({ ps, T: 500, ...c }, 2000);
const gul = b({ regra: 'guloso' }), eps = b({ regra: 'eps', eps: 0.1 });
ok(perto(gul.media, 0.4) && gul.N[1] === 0, `o guloso nunca joga a direita e fica em 0,40 (${gul.media})`);
ok(perto(eps.media, 0.57, 0.012), `epsilon 10% chega perto de 0,57 (${eps.media})`);
ok(perto(b({ regra: 'acaso' }).media, 0.5), 'o acaso fica em 0,50');
for (const regra of ['ucb', 'thompson']) { const a = M.banditMuitas({ ps, regra, T: 500 }, 400), c = M.banditMuitas({ ps, regra, T: 4000 }, 200); ok(c.arrep < a.arrep * 4, `${regra}: o arrependimento cresce menos que o tempo (${a.arrep.toFixed(1)} → ${c.arrep.toFixed(1)})`); }
{ const r = M.sorte(3), L = Array.from({ length: 20000 }, () => M.beta(r, 3, 7)); ok(perto(M.media(L), 0.3) && perto(M.desvio(L), Math.sqrt(21 / 1100), 0.005), 'beta(3, 7): média 0,3 e desvio 0,138'); }
// passeio de cinco casas: valores 1/6 … 5/6 (Sutton e Barto, exemplo 6.2)
const passeio = M.mesa({ mapa: ['R..S..E'], premio: { passo: 0, E: 1, R: 0 }, max: 1000 }), meio = (s, r) => (r() < 0.5 ? 1 : 3);
for (const alg of ['td', 'mc']) { const V = Array(7).fill(0); for (let s = 1; s <= 30; s++) M.estimar(passeio, meio, { alg, alfa: 0.02, episodios: 1500 }, s).V.forEach((v, i) => { V[i] += v / 30; }); ok([1, 2, 3, 4, 5].every(i => perto(V[i], i / 6, 0.025)), `${alg}: valores do passeio (${V.slice(1, 6).map(v => v.toFixed(2))})`); }
// valor e política: mesma resposta; conta à mão num corredor
const cor = M.mesa({ mapa: ['S..E'] }), vi = M.iterarValor(cor, 0.9); ok(perto(vi.V[2], 9) && perto(vi.V[1], 7.1) && perto(vi.V[0], 5.39), `corredor: 9, 7,1 e 5,39 (${vi.V.slice(0, 3).map(v => v.toFixed(2))})`);
const g1 = M.mesa({ mapa: ['...E', '.#.R', 'S...'], premio: { passo: -0.04, E: 1, R: -1 }, incl: 0.2 }), v1 = M.iterarValor(g1, 1);
// Russell e Norvig, mundo 4x3 (figura 17.3): a partida vale 0,705, mas com a saída valendo +1 sem custo no passo final; aqui o passo final também custa 0,04
ok(perto(M.iterarValor(M.mesa({ mapa: ['...E', '.#.R', 'S...'], premio: { passo: -0.04, E: 1.04, R: -0.96 }, incl: 0.2 }), 1).V[8], 0.705 - 0.04 + 0.04, 0.045), 'mundo 4x3 de Russell e Norvig perto de 0,705');
ok(M.iterarPolitica(g1, 0.99).V.every((v, s) => !g1.T[s] || perto(v, M.iterarValor(g1, 0.99).V[s], 1e-4)), 'iteração de política e de valor dão os mesmos valores');
// controle: todos chegam ao valor ótimo numa mesa sem sorte
const m2 = M.mesa({ mapa: ['S...', '.#.R', '...E'] }), otimo = M.avaliar(m2, M.iterarValor(m2, 0.95).pol).pontos;
for (const alg of ['q', 'sarsa', 'esperado', 'duplo', 'mc', 'dyna']) { const x = M.treinarMuitas(m2, { alg, alfa: alg === 'mc' ? 0.1 : 0.5, eps: 0.2, epsFim: 0.02, episodios: 400 }, 10); ok(x.final > otimo - 0.6, `${alg}: ${x.final.toFixed(2)} de ${otimo}`); }
// o penhasco: SARSA pontua mais enquanto explora; Q-learning acha o caminho mais curto
const pen = M.mesa({ mapa: ['........', '........', '........', 'SRRRRRRE'], premio: { passo: -1, E: 0, R: -50 }, max: 200 }), pc = alg => M.treinarMuitas(pen, { alg, alfa: 0.5, gama: 1, eps: 0.1, episodios: 500 }, 20), pq = pc('q'), psa = pc('sarsa');
ok(psa.durante > pq.durante && pq.passos < psa.passos, `penhasco: durante ${psa.durante.toFixed(1)} (SARSA) e ${pq.durante.toFixed(1)} (Q); passos ${psa.passos} e ${pq.passos}`);
// gradiente de política: a conta com base converge para o alvo
{ const a = M.reinforceMuitas({ bonus: 30 }), c = M.reinforceMuitas({ bonus: 30, base: false }), z = M.reinforceMuitas({}); ok(a.X.every(x => perto(x.mu, 0.7, 0.1)), 'com base, a força média vai ao alvo em todas as sementes'); ok(a.balanco * 2 < c.balanco && a.nota > c.nota, `a base diminui o balanço do gradiente (${a.balanco.toFixed(1)} e ${c.balanco.toFixed(1)})`); ok(perto(a.nota, z.nota, 0.3), 'somar um bônus fixo não muda o resultado de quem usa base'); }
// a conta do gradiente, contra a diferença finita da nota esperada
{ const esp = mu => { let t = 0; for (let i = 0; i < 4000; i++) { const z = -6 + i * 0.003; t += M.notaAlavanca(mu + 0.15 * z) * Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI) * 0.003; } return t; }, exato = (esp(0.501) - esp(0.499)) / 0.002, est = M.media(Array.from({ length: 400 }, (_, i) => M.reinforce({ mu: 0.5, lote: 100, lotes: 1 }, i + 1).grads[0])); ok(Math.abs(est - exato) < exato * 0.05, `gradiente estimado ${est.toFixed(2)}, exato ${exato.toFixed(2)}`); }
// jogo da velha
ok(M.perfeito(Array(9).fill(0), 1).v === 0, 'jogo perfeito empata');
ok(M.mcts([1, 1, 0, -1, -1, 0, 0, 0, 0], 1, { sims: 300 }).melhor === 2, 'MCTS fecha a linha quando pode ganhar'); ok(M.mcts([1, 1, 0, -1, 0, 0, 0, 0, 0], -1, { sims: 800 }).melhor === 2, 'MCTS bloqueia a linha do outro');
{ const t = M.torneio({ sims: 1000, n: 20 }); ok(t.derrotas <= 0.05, `com 1.000 simulações quase não perde do jogador perfeito (${t.derrotas})`); ok(M.torneio({ sims: 0, n: 200 }).derrotas > 0.5, 'o acaso perde do jogador perfeito'); }
// preferências: recupera a ordem dos pesos
{ const r = M.sorte(5), w = [2, -1, 0], X = Array.from({ length: 30 }, () => [r(), r(), r()]), nota = x => x.reduce((s, v, i) => s + v * w[i], 0), P = []; for (let k = 0; k < 400; k++) { const a = Math.floor(r() * 30), c = Math.floor(r() * 30); if (a !== c) P.push(r() < 1 / (1 + Math.exp(-3 * (nota(X[a]) - nota(X[c])))) ? [a, c] : [c, a]); } const q = M.ajustarPreferencias(X, P); ok(q[0] > 0.5 && q[1] < -0.2 && q[0] > Math.abs(q[2]) * 2, `preferências: pesos ${q.map(x => x.toFixed(2))}`); }
// a mesma semente dá o mesmo resultado
ok(JSON.stringify(M.treinar(m2, { alg: 'q' }, 9).curva) === JSON.stringify(M.treinar(m2, { alg: 'q' }, 9).curva), 'mesma semente, mesmo resultado');
console.log(`motor: ${oks} verificações certas, ${falhas} falhas`); process.exit(falhas ? 1 : 0);
