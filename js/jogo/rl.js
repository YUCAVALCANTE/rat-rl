// Rat.rl: o motor de aprendizado por reforço. Só contas, sem tela: roda igual no navegador e no Node.
// Tudo é sorteado a partir de uma semente, então a mesma configuração dá sempre o mesmo resultado.
// testes/motor.mjs confere cada método em problemas de resposta conhecida.

// ---------- sorte com semente ----------
export function sorte(semente) { // mulberry32
  let a = (semente * 2654435761) >>> 0 || 1;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function normal(r) { let u = 0; while (u < 1e-12) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); }
function gama(r, k) { // Marsaglia e Tsang, para k >= 1
  const d = k - 1 / 3, c = 1 / Math.sqrt(9 * d);
  for (;;) { const x = normal(r), v = (1 + c * x) ** 3; if (v > 0 && Math.log(r() || 1e-12) < 0.5 * x * x + d - d * v + d * Math.log(v)) return d * v; }
}
export const beta = (r, a, b) => { const x = gama(r, a), y = gama(r, b); return x / (x + y); };
export const media = L => L.reduce((s, x) => s + x, 0) / (L.length || 1);
export const desvio = L => { const m = media(L); return L.length > 1 ? Math.sqrt(L.reduce((s, x) => s + (x - m) ** 2, 0) / (L.length - 1)) : 0; };
const maximo = L => { let m = -Infinity; for (const x of L) if (x > m) m = x; return m; };
/** Índice do maior valor. Sem r, o empate fica com o primeiro; com r, é sorteado. */
export function argmax(L, r) {
  const m = maximo(L); if (!r) return L.indexOf(m);
  const e = []; L.forEach((x, i) => { if (x >= m - 1e-12) e.push(i); }); return e[Math.floor(r() * e.length)];
}

// ---------- máquinas de ficha única: o problema de bandit ----------
/** Uma rodada de T jogadas. regra: acaso, guloso, eps, decai, ucb, thompson. alfa: passo fixo (sem ele, média simples).
 *  troca: { t, ps } muda as chances no meio. q0: valor inicial. */
export function rodarBandit({ ps, regra = 'guloso', eps = 0.1, c = 2, alfa = null, T = 500, q0 = 0, troca = null }, semente = 1) {
  const r = sorte(semente), n = ps.length, Q = Array(n).fill(q0), N = Array(n).fill(0), A = Array(n).fill(1), B = Array(n).fill(1), pontos = [], escolhas = []; let arrep = 0, certas = 0;
  for (let t = 1; t <= T; t++) {
    const P = troca && t > troca.t ? troca.ps : ps; let a;
    if (regra === 'acaso') a = Math.floor(r() * n);
    else if (regra === 'eps' || regra === 'decai') { const e = regra === 'eps' ? eps : Math.min(1, (eps * 100) / t); a = r() < e ? Math.floor(r() * n) : argmax(Q); }
    else if (regra === 'ucb') { a = N.indexOf(0); if (a < 0) a = argmax(Q.map((q, i) => q + Math.sqrt(c * Math.log(t) / N[i]))); }
    else if (regra === 'thompson') a = argmax(A.map((x, i) => beta(r, x, B[i])));
    else a = argmax(Q);
    const x = r() < P[a] ? 1 : 0, m = maximo(P);
    N[a]++; Q[a] += (alfa ?? 1 / N[a]) * (x - Q[a]); if (x) A[a]++; else B[a]++;
    pontos.push(x); escolhas.push(a); arrep += m - P[a]; if (P[a] === m) certas++;
  }
  return { pontos, escolhas, Q, N, arrep, certas: certas / T, media: media(pontos) };
}
/** Repete o bandit em muitas sementes e devolve médias, a curva por blocos e a faixa entre sementes. */
export function banditMuitas(cfg, reps = 200, blocos = 20) {
  const T = cfg.T || 500, tam = T / blocos, soma = Array(blocos).fill(0), M = [], R = [], C = [], N = Array(cfg.ps.length).fill(0);
  for (let s = 1; s <= reps; s++) { const x = rodarBandit(cfg, s * 101 + 7); M.push(x.media); R.push(x.arrep); C.push(x.certas); x.N.forEach((v, i) => { N[i] += v / reps; }); x.pontos.forEach((p, t) => { soma[Math.min(blocos - 1, Math.floor(t / tam))] += p; }); }
  return { media: media(M), desvio: desvio(M), arrep: media(R), certas: media(C), N, curva: soma.map(v => v / (reps * tam)), medias: M };
}
/** Máquina contextual: ps[contexto][máquina]. ve = o agente olha o contexto? */
export function contextual({ ps, ve = true, eps = 0.1, T = 1000 }, semente = 1) {
  const r = sorte(semente), nC = ps.length, n = ps[0].length, Q = ps.map(() => Array(n).fill(0)), N = ps.map(() => Array(n).fill(0)); let s = 0;
  for (let t = 0; t < T; t++) { const k = Math.floor(r() * nC), g = ve ? k : 0, a = r() < eps ? Math.floor(r() * n) : argmax(Q[g]), x = r() < ps[k][a] ? 1 : 0; N[g][a]++; Q[g][a] += (x - Q[g][a]) / N[g][a]; s += x; }
  return { media: s / T, Q, N };
}

// ---------- a mesa: um processo de decisão de Markov pequeno, desenhado com letras ----------
// S partida · E saída (acaba) · P prêmio pequeno (acaba) · R ralo (acaba) · B bumper (dá pontos toda vez) · # parede · . casa livre
export const ACOES = [[-1, 0], [0, 1], [1, 0], [0, -1]]; // cima, direita, baixo, esquerda
export const SETAS = ['↑', '→', '↓', '←'];
export function mesa({ mapa, premio = {}, incl = 0, max = 60 }) {
  const P = { passo: -1, E: 10, R: -10, B: 0, P: 3, ...premio }, H = mapa.length, W = mapa[0].length, ch = (y, x) => (y < 0 || x < 0 || y >= H || x >= W ? '#' : mapa[y][x]), id = (y, x) => y * W + x, n = H * W;
  const fim = s => 'ERP'.includes(ch(Math.floor(s / W), s % W)), parede = s => ch(Math.floor(s / W), s % W) === '#';
  const ir = (s, a) => { const y = Math.floor(s / W) + ACOES[a][0], x = s % W + ACOES[a][1], c = ch(y, x), s2 = c === '#' ? s : id(y, x), c2 = c === '#' ? '.' : c; return [s2, P.passo + (P[c2] || 0), 'ERP'.includes(c2)]; }; // bater na parede gasta a jogada e não repete o bumper
  const T = Array.from({ length: n }, (_, s) => (fim(s) || parede(s) ? null : [0, 1, 2, 3].map(a => (incl ? [[1 - incl, a], [incl / 2, (a + 1) % 4], [incl / 2, (a + 3) % 4]] : [[1, a]]).map(([p, b]) => { const [s2, r, f] = ir(s, b); return [p, s2, r, f]; }))));
  const inicio = mapa.join('').indexOf('S'), estados = T.map((t, s) => (t ? s : -1)).filter(s => s >= 0);
  return { H, W, n, T, inicio, estados, max, fim, parede, letra: s => ch(Math.floor(s / W), s % W), premio: P, mapa, incl };
}
export function passo(m, s, a, r) { const L = m.T[s][a]; let u = r(); for (const t of L) { u -= t[0]; if (u < 0) return t; } return L[L.length - 1]; }
const valorQ = (m, V, s, a, g) => m.T[s][a].reduce((t, [p, s2, r, f]) => t + p * (r + (f ? 0 : g * V[s2])), 0);
/** Iteração de valor. voltas limita as varreduras; sem ela, vai até mudar menos que 1e-9. Cada volta usa os valores da volta anterior. */
export function iterarValor(m, g = 0.9, voltas = 5000) {
  let V = Array(m.n).fill(0), k = 0; const hist = [V];
  for (; k < voltas; k++) { const N = V.slice(); let d = 0; for (const s of m.estados) { N[s] = maximo([0, 1, 2, 3].map(a => valorQ(m, V, s, a, g))); d = Math.max(d, Math.abs(N[s] - V[s])); } V = N; if (hist.length < 60) hist.push(V); if (d < 1e-9) { k++; break; } }
  const Q = m.T.map((t, s) => (t ? [0, 1, 2, 3].map(a => valorQ(m, V, s, a, g)) : null));
  return { V, Q, pol: politicaDe(Q), voltas: k, hist };
}
export const politicaDe = Q => Q.map(q => (q ? argmax(q.map(x => Math.round(x * 1e9) / 1e9)) : null));
export function avaliarPolitica(m, pol, g = 0.9) {
  let V = Array(m.n).fill(0); for (let k = 0; k < 5000; k++) { let d = 0; for (const s of m.estados) { const v = valorQ(m, V, s, pol[s], g); d = Math.max(d, Math.abs(v - V[s])); V[s] = v; } if (d < 1e-9) break; } return V;
}
export function iterarPolitica(m, g = 0.9) { // começa com tudo para cima
  let pol = m.T.map(t => (t ? 0 : null)), k = 0;
  for (; k < 50; k++) { const V = avaliarPolitica(m, pol, g), nova = politicaDe(m.T.map((t, s) => (t ? [0, 1, 2, 3].map(a => valorQ(m, V, s, a, g)) : null))); if (nova.every((a, i) => a === pol[i])) return { pol, V, trocas: k }; pol = nova; }
  return { pol, V: avaliarPolitica(m, pol, g), trocas: k };
}
/** Uma partida com a política dada (lista de ações, ou função). Devolve caminho, recompensas e como acabou. */
export function partida(m, pol, r) {
  const f = typeof pol === 'function' ? pol : s => pol[s]; let s = m.inicio; const cam = [s], acoes = [], rs = []; let fim = null;
  for (let t = 0; t < m.max && !fim; t++) { const a = f(s, r), [, s2, x, z] = passo(m, s, a, r); acoes.push(a); rs.push(x); cam.push(s2); s = s2; if (z) fim = m.letra(s2); }
  return { cam, acoes, rs, total: rs.reduce((a, b) => a + b, 0), fim: fim || 'T' }; // T: acabou o limite de jogadas (truncada)
}
export function avaliar(m, pol, n = 200, semente = 99) {
  const r = sorte(semente), X = Array.from({ length: n }, () => partida(m, pol, r));
  return { pontos: media(X.map(x => x.total)), saida: media(X.map(x => +(x.fim === 'E'))), ralo: media(X.map(x => +(x.fim === 'R'))), presa: media(X.map(x => +(x.fim === 'T'))), passos: media(X.map(x => x.acoes.length)), exemplo: X[0] };
}
/** A regra simples da oficina: vai para o lado que deixa mais perto da saída, sem entrar no ralo nem bater na parede. Não aprende nada, e às vezes fica presa num canto. */
export function regraReta(m) {
  const alvo = m.mapa.join('').indexOf('E'), dist = s => Math.abs(Math.floor(s / m.W) - Math.floor(alvo / m.W)) + Math.abs(s % m.W - alvo % m.W);
  return m.T.map((t, s) => (t ? argmax([0, 1, 2, 3].map(a => { const [dy, dx] = ACOES[a], y = Math.floor(s / m.W) + dy, x = s % m.W + dx; if (y < 0 || x < 0 || y >= m.H || x >= m.W) return -999; const s2 = y * m.W + x, c = m.letra(s2); return c === '#' || c === 'R' ? -999 : -dist(s2); })) : null));
}
export const aoAcaso = (s, r) => Math.floor(r() * 4);

/** Agentes que aprendem jogando. alg: mc, sarsa, q, esperado, duplo, dyna. truncar: trata o limite de jogadas como se fosse um fim de verdade (um erro comum). */
export function treinar(m, { alg = 'q', alfa = 0.5, gama: g = 0.95, eps = 0.1, epsFim = null, episodios = 300, planos = 10, q0 = 0, muda = null, erroFim = false, sorteadas = null }, semente = 1) {
  const r = sorte(semente), nova = () => m.T.map((t, s) => (t || muda?.m.T[s] ? [q0, q0, q0, q0] : null)), Q = nova(), Q2 = alg === 'duplo' ? nova() : null, visto = new Map(), curva = [], saidas = []; let passos = 0, mm = m; const primeiros = [];
  const junta = s => (Q2 ? Q[s].map((x, a) => x + Q2[s][a]) : Q[s]);
  for (let e = 0; e < episodios; e++) {
    if (muda && e === muda.ep) mm = muda.m;
    if (sorteadas) mm = sorteadas[Math.floor(r() * sorteadas.length)]; // aleatorização de domínio: uma mesa por partida
    const ep = epsFim == null ? eps : eps + (epsFim - eps) * Math.min(1, e / (episodios * 0.8)), agir = s => (r() < ep ? Math.floor(r() * 4) : argmax(junta(s), r));
    let s = mm.inicio, a = agir(s), tot = 0, fim = false; const traj = []; let t = 0, saiu = 0;
    for (; t < mm.max && !fim; t++) {
      if (alg !== 'sarsa') a = agir(s);
      const [, s2, x, z] = passo(mm, s, a, r); tot += x; fim = z; passos++; if (z && mm.letra(s2) === 'E') saiu = 1;
      const a2 = z ? 0 : agir(s2), corta = z && !erroFim;
      if (alg === 'mc') traj.push([s, a, x]);
      else if (Q2) { const [X, Y] = r() < 0.5 ? [Q, Q2] : [Q2, Q]; X[s][a] += alfa * (x + (corta ? 0 : g * Y[s2][argmax(X[s2], r)]) - X[s][a]); }
      else {
        const q2 = corta ? 0 : z ? 5 : alg === 'sarsa' ? Q[s2][a2] : alg === 'esperado' ? ep * media(Q[s2]) + (1 - ep) * maximo(Q[s2]) : maximo(Q[s2]);
        Q[s][a] += alfa * (x + g * q2 - Q[s][a]);
      }
      if (alg === 'dyna') { // guarda o que viu no modelo e joga partidas imaginadas
        visto.set(s * 4 + a, [s, a, x, s2, z]); const L = [...visto.values()];
        for (let k = 0; k < planos; k++) { const [u, b, y, u2, w] = L[Math.floor(r() * L.length)]; Q[u][b] += alfa * (y + (w ? 0 : g * maximo(Q[u2])) - Q[u][b]); }
      }
      s = s2; a = a2;
    }
    if (alg === 'mc') { let G = 0; const ult = new Map(); for (let i = traj.length - 1; i >= 0; i--) { const [u, b, x] = traj[i]; G = x + g * G; ult.set(u * 4 + b, G); } for (const [k, v] of ult) { const u = Math.floor(k / 4), b = k % 4; Q[u][b] += alfa * (v - Q[u][b]); } } // primeira visita
    curva.push(tot); saidas.push(saiu); primeiros.push(t);
  }
  const Qf = Q2 ? Q.map((q, s) => q && q.map((x, a) => (x + Q2[s][a]) / 2)) : Q;
  return { Q: Qf, pol: politicaDe(Qf), curva, saidas, passos, duracao: primeiros };
}
/** Várias sementes: curva média em blocos, com a pior e a melhor semente, e a política final avaliada sem exploração. */
export function treinarMuitas(m, cfg, sementes = 10, blocos = 20) {
  const X = Array.from({ length: sementes }, (_, i) => treinar(m, cfg, i * 37 + 5)), E = cfg.episodios || 300, tam = E / blocos, real = cfg.muda?.m || m;
  const cv = X.map(x => Array.from({ length: blocos }, (_, b) => media(x.curva.slice(Math.round(b * tam), Math.round((b + 1) * tam)))));
  const col = b => cv.map(c => c[b]), finais = X.map(x => avaliar(real, x.pol, 100));
  return { X, curva: cv[0].map((_, b) => media(col(b))), min: cv[0].map((_, b) => Math.min(...col(b))), max: cv[0].map((_, b) => maximo(col(b))), durante: media(X.flatMap(x => x.curva.slice(-E / 5))), final: media(finais.map(f => f.pontos)), finais: finais.map(f => f.pontos), saida: media(finais.map(f => f.saida)), saidas: finais.map(f => f.saida), passos: media(finais.map(f => f.passos)), total: media(X.map(x => x.passos)) };
}
/** Estimar o valor de uma política fixa, com Monte Carlo ou TD(0). */
export function estimar(m, pol, { alg = 'td', alfa = 0.1, gama: g = 1, episodios = 100, v0 = 0 }, semente = 1) {
  const r = sorte(semente), V = Array(m.n).fill(v0), hist = [];
  for (let e = 0; e < episodios; e++) {
    const p = partida(m, pol, r), n = p.acoes.length;
    if (alg === 'td') for (let i = 0; i < n; i++) { const f = i === n - 1 && p.fim !== 'T'; V[p.cam[i]] += alfa * (p.rs[i] + (f ? 0 : g * V[p.cam[i + 1]]) - V[p.cam[i]]); }
    else { let G = 0; for (let i = n - 1; i >= 0; i--) { G = p.rs[i] + g * G; V[p.cam[i]] += alfa * (G - V[p.cam[i]]); } }
    hist.push(V.slice());
  }
  return { V, hist };
}

// ---------- a alavanca: gradiente de política com ação contínua ----------
/** A força é sorteada de uma normal (mu, sigma). O alvo fica em 0.7; a nota cai com a distância. bonus: pontos dados a qualquer jogada.
 *  base: desconta a média recente. epocas: quantas vezes o mesmo lote é reaproveitado. clip: o corte do PPO na razão de probabilidades (null = sem corte). */
export const notaAlavanca = (f, alvo = 0.7) => 10 * Math.exp(-(((f - alvo) / 0.18) ** 2));
export function reinforce({ passo: lr = 0.002, base = true, bonus = 0, lote = 10, lotes = 100, sigma = 0.15, mu = 0.35, epocas = 1, clip = null }, semente = 1) {
  const r = sorte(semente), s2 = sigma ** 2; let m = mu, b = 0, visto = 0; const curva = [], mus = [], grads = [], lp = (f, k) => -((f - k) ** 2) / (2 * s2);
  for (let k = 0; k < lotes; k++) {
    const F = Array.from({ length: lote }, () => { const f = m + sigma * normal(r); return [f, notaAlavanca(f) + bonus]; }), me = media(F.map(x => x[1])), velha = m, desc = base ? (visto ? b : me) : 0;
    for (let e = 0; e < epocas; e++) {
      let g = 0; for (const [f, R] of F) { const ad = R - desc, ra = Math.exp(Math.min(20, lp(f, m) - lp(f, velha))); if (clip != null && ((ad > 0 && ra > 1 + clip) || (ad < 0 && ra < 1 - clip))) continue; g += ra * ad * (f - m) / s2 / lote; }
      if (!e) grads.push(g); m = Math.max(-1, Math.min(2, m + lr * g));
    }
    visto++; b += (me - b) / Math.min(visto, 10); curva.push(me - bonus); mus.push(m);
  }
  return { curva, mus, grads, mu: m, nota: media(Array.from({ length: 400 }, () => notaAlavanca(m + sigma * normal(r)))) };
}
export function reinforceMuitas(cfg, sementes = 20) {
  const X = Array.from({ length: sementes }, (_, i) => reinforce(cfg, i + 1)), n = X[0].curva.length, col = k => X.map(x => x.curva[k]);
  return { X, curva: Array.from({ length: n }, (_, k) => media(col(k))), min: Array.from({ length: n }, (_, k) => Math.min(...col(k))), max: Array.from({ length: n }, (_, k) => maximo(col(k))), nota: media(X.map(x => x.nota)), pior: Math.min(...X.map(x => x.nota)), balanco: media(X.map(x => desvio(x.grads.slice(20)))) };
}

// ---------- jogo da velha: busca em árvore (MCTS) ----------
const LIN = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
export const ganhou = t => { for (const [a, b, c] of LIN) if (t[a] && t[a] === t[b] && t[a] === t[c]) return t[a]; return 0; };
export const livres = t => t.map((x, i) => (x ? -1 : i)).filter(i => i >= 0);
const acabou = t => ganhou(t) || !livres(t).length;
const por = (t, i, j) => { const n = t.slice(); n[i] = j; return n; };
/** t: 9 casas com 0, 1 ou -1; j: quem joga. Devolve visitas e valor de cada lance. */
export function mcts(t, j, { sims = 200, c = 1.4 } = {}, r = sorte(1)) {
  const no = (b, q) => ({ b, q, n: 0, w: 0, f: null }), raiz = no(t, j);
  const abre = x => { x.f = acabou(x.b) ? [] : livres(x.b).map(i => ({ i, x: no(por(x.b, i, x.q), -x.q) })); };
  abre(raiz);
  for (let k = 0; k < sims; k++) {
    let x = raiz; const cam = [x];
    while (x.f?.length) { const sem = x.f.filter(f => !f.x.n); const e = sem.length ? sem[Math.floor(r() * sem.length)] : x.f[argmax(x.f.map(f => f.x.w / f.x.n + c * Math.sqrt(Math.log(x.n) / f.x.n)))]; x = e.x; cam.push(x); if (!x.n) break; if (!x.f) abre(x); }
    let b = x.b, q = x.q; while (!acabou(b)) { const L = livres(b); b = por(b, L[Math.floor(r() * L.length)], q); q = -q; } // termina a partida no acaso
    const g = ganhou(b); for (const y of cam) { y.n++; y.w += g === 0 ? 0.5 : g === -y.q ? 1 : 0; } // w conta do ponto de vista de quem acabou de jogar
  }
  const L = raiz.f.map(f => ({ i: f.i, n: f.x.n, v: f.x.n ? f.x.w / f.x.n : 0 }));
  return { lances: L, melhor: L[argmax(L.map(l => l.n))].i };
}
const memo = new Map();
export function perfeito(t, j) { // minimax: 1 vitória de j, 0 empate, -1 derrota
  const g = ganhou(t); if (g) return { v: g * j, i: null }; const L = livres(t); if (!L.length) return { v: 0, i: null };
  const k = t.join() + j; if (memo.has(k)) return memo.get(k);
  let m = { v: -2, i: null }; for (const i of L) { const v = -perfeito(por(t, i, j), -j).v; if (v > m.v) m = { v, i }; } memo.set(k, m); return m;
}
/** n partidas de MCTS contra um adversário (acaso ou perfeito), alternando quem começa. */
export function torneio({ sims = 50, c = 1.4, contra = 'perfeito', n = 40 }, semente = 1) {
  const r = sorte(semente), R = { v: 0, e: 0, d: 0 };
  for (let k = 0; k < n; k++) { let t = Array(9).fill(0), j = 1; const eu = k % 2 ? -1 : 1; while (!acabou(t)) { const L = livres(t); const i = j === eu ? (sims ? mcts(t, j, { sims, c }, r).melhor : L[Math.floor(r() * L.length)]) : contra === 'acaso' ? L[Math.floor(r() * L.length)] : perfeito(t, j).i; t = por(t, i, j); j = -j; } const g = ganhou(t); if (g === eu) R.v++; else if (!g) R.e++; else R.d++; }
  return { vitorias: R.v / n, empates: R.e / n, derrotas: R.d / n };
}

// ---------- só com partidas gravadas ----------
/** Junta n partidas de uma política com um tanto de acaso e aprende só com elas. cautela: nunca escolhe ação com menos de `cautela` registros. */
export function aprenderGravado(m, polGravada, { acaso = 0.1, n = 200, gama: g = 0.95, cautela = 0, otimismo = 0 }, semente = 1) {
  const r = sorte(semente), D = [], N = m.T.map(t => (t ? [0, 0, 0, 0] : null));
  for (let k = 0; k < n; k++) { const p = partida(m, (s, q) => (q() < acaso ? Math.floor(q() * 4) : polGravada[s]), r); p.acoes.forEach((a, i) => { D.push([p.cam[i], a, p.rs[i], p.cam[i + 1], i === p.acoes.length - 1 && p.fim !== 'T']); N[p.cam[i]][a]++; }); }
  const Q = m.T.map(t => (t ? [otimismo, otimismo, otimismo, otimismo] : null)), pode = (s, a) => N[s][a] >= cautela, topo = s => { const L = Q[s].filter((_, a) => pode(s, a)); return L.length ? maximo(L) : -20; };
  for (let k = 0; k < 60; k++) { const S = m.T.map(t => (t ? [0, 0, 0, 0] : null)); for (const [s, a, x, s2, z] of D) S[s][a] += x + (z ? 0 : g * topo(s2)); for (const s of m.estados) for (let a = 0; a < 4; a++) if (N[s][a]) Q[s][a] = S[s][a] / N[s][a]; }
  const pol = m.T.map((t, s) => (t ? argmax(Q[s].map((x, a) => (pode(s, a) ? x : -1e9))) : null));
  return { Q, pol, N, registros: D.length, cobertura: media(m.estados.flatMap(s => N[s].map(x => +(x > 0)))) };
}

// ---------- preferências: dar nota a partir de comparações (Bradley-Terry) ----------
/** X: características de cada jogada; pares: [vencedora, perdedora]. Devolve o peso de cada característica. */
export function ajustarPreferencias(X, pares, { voltas = 400, passo: lr = 0.3, freio = 0.02 } = {}) {
  const w = Array(X[0].length).fill(0);
  for (let k = 0; k < voltas; k++) { const g = w.map(v => -freio * v); for (const [a, b] of pares) { const d = X[a].map((x, i) => x - X[b][i]), p = 1 / (1 + Math.exp(-d.reduce((s, x, i) => s + x * w[i], 0))); d.forEach((x, i) => { g[i] += (1 - p) * x / pares.length; }); } g.forEach((x, i) => { w[i] += lr * x; }); }
  return w;
}

// ---------- a bandeja: estado contínuo, em que a tabela não cabe (igual a ferramentas/bandeja.py) ----------
export const BANDEJA = { dt: 0.1, forca: 1.2, atrito: 0.05, vento: 0.25, centro: 0.2, max: 200 };
export function bandejaPasso([x, v], a, ruido) { const B = BANDEJA; let v2 = v + B.dt * (B.forca * (a - 1) + 0.6 * x - B.atrito * v) + B.dt * B.vento * ruido; const x2 = x + B.dt * v2; return { s: [x2, v2], r: Math.abs(x2) < B.centro ? 1 : 0, caiu: Math.abs(x2) > 1 }; }
export const REGRAS_BANDEJA = {
  parada: () => 1, acaso: (s, r) => Math.floor(r() * 3), lado: ([x]) => (x > 0 ? 0 : 2), ladoVel: ([x, v]) => { const u = x + 0.8 * v; return u > 0.05 ? 0 : u < -0.05 ? 2 : 1; },
};
export function bandeja(regra, n = 20, semente = 1) {
  const f = typeof regra === 'function' ? regra : REGRAS_BANDEJA[regra], r = sorte(semente), P = []; let ex = null;
  for (let k = 0; k < n; k++) { let s = [(r() - 0.5) * 0.8, 0], t = 0, tot = 0, caiu = false; const cam = [s[0]]; while (t < BANDEJA.max && !caiu) { const p = bandejaPasso(s, f(s, r), normal(r)); s = p.s; tot += p.r; caiu = p.caiu; t++; cam.push(s[0]); } P.push([tot, t, caiu]); ex ||= cam; }
  return { pontos: media(P.map(p => p[0])), duracao: media(P.map(p => p[1])), quedas: media(P.map(p => +p[2])), exemplo: ex };
}
