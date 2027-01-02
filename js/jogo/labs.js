// Rat.rl: os ensaios das bancadas. Cada um recebe a configuração escolhida, chama o motor (js/jogo/rl.js) e devolve
// r (os números do caderno) e q (o que desenhar). As redes (dqn, ppo) não cabem aqui: vêm de conteudo/medidas.json, treinadas antes.
import * as M from './rl.js';

const SEM = 10;
/** Monta a mesa com os ajustes da pessoa: pB, pE, pR e pPasso mudam os prêmios; incl, a sorte; max, o limite de jogadas. */
export const montarMesa = v => { const b = v.mesa, pr = { ...(b.premio || {}) }; for (const [k, c] of [['pB', 'B'], ['pE', 'E'], ['pR', 'R'], ['pPasso', 'passo']]) if (v[k] != null) pr[c] = v[k]; return M.mesa({ ...b, mapa: v.mapa || b.mapa, premio: pr, incl: v.incl ?? b.incl ?? 0, max: v.max ?? b.max ?? 60 }); };
const vDe = (m, Q) => m.T.map((t, s) => (t ? Math.max(...Q[s]) : null));
const cfg = v => ({ alg: v.alg || 'q', alfa: v.alfa ?? 0.5, gama: v.gama ?? 0.95, eps: v.eps ?? 0.1, epsFim: v.epsFim ?? null, episodios: v.episodios || 300, planos: v.planos ?? 10, q0: v.q0 || 0, erroFim: !!v.erroFim });
const faixa = (X, k) => ({ y: X[0][k].map((_, i) => M.media(X.map(x => x[k][i]))), min: X[0][k].map((_, i) => Math.min(...X.map(x => x[k][i]))), max: X[0][k].map((_, i) => Math.max(...X.map(x => x[k][i]))) });

export const LABS = {
  bandit(v) {
    const c = { ps: v.ps, regra: v.regra, eps: v.eps ?? 0.1, c: v.c ?? 2, alfa: v.alfa || null, T: v.T || 500, q0: v.q0 || 0, troca: v.troca || null }, x = M.banditMuitas(c, v.reps || 400);
    return { r: { media: x.media, arrep: x.arrep, certas: x.certas * 100, desvio: x.desvio }, q: { curva: { y: x.curva, teto: v.troca ? null : Math.max(...v.ps), eixo: 'jogadas', fim: c.T, piso: 0 }, maquinas: x.N.map(n => n / c.T * 100) } };
  },
  contexto(v) { const X = Array.from({ length: 60 }, (_, i) => M.contextual({ ps: v.ps, ve: v.ve, eps: v.eps ?? 0.1, T: 1000 }, i + 1)); return { r: { media: M.media(X.map(x => x.media)) }, q: { contexto: { Q: X[0].Q, ve: v.ve } } }; },
  planejar(v) {
    const m = montarMesa(v), x = M.iterarValor(m, v.gama ?? 0.9, v.voltas ?? 5000), a = M.avaliar(m, x.pol, m.incl ? 400 : 1);
    return { r: { valor: x.V[m.inicio], voltas: x.voltas, passos: a.passos, saida: a.saida * 100, ralo: a.ralo * 100, pontos: a.pontos }, q: { mesa: { m, V: x.V.map((y, s) => (m.T[s] ? y : null)), pol: v.semSetas ? null : x.pol } } };
  },
  aprender(v) {
    const m = montarMesa(v), c = cfg(v); if (v.mudaMapa) c.muda = { ep: c.episodios / 2, m: montarMesa({ ...v, mapa: v.mudaMapa }) };
    const X = M.treinarMuitas(m, c, v.sementes || SEM), fim = c.muda?.m || m, a = M.avaliar(fim, X.X[0].pol, 1);
    return { r: { durante: X.durante, final: X.final, saida: X.saida * 100, passos: X.passos, pior: Math.min(...X.finais), total: X.total }, q: { curva: { y: X.curva, min: X.min, max: X.max, eixo: 'partidas', fim: c.episodios }, mesa: { m: fim, V: vDe(fim, X.X[0].Q), pol: X.X[0].pol.map((a, k) => (fim.T[k] ? a : null)), rastro: a.exemplo.cam } } };
  },
  gradiente(v) { const x = M.reinforceMuitas({ passo: v.passo ?? 0.002, base: v.base ?? true, bonus: v.bonus || 0, epocas: v.epocas || 1, clip: v.clip ?? null, sigma: v.sigma || 0.15 }, 20); return { r: { nota: x.nota, piorNota: x.pior, balanco: x.balanco }, q: { curva: { y: x.curva, min: x.min, max: x.max, eixo: 'lotes', fim: x.curva.length, piso: 0, topo: 10 } } }; },
  velha(v) { const x = M.torneio({ sims: v.sims, c: v.c ?? 1.4, contra: v.contra || 'perfeito', n: v.n || 40 }, 3); return { r: { vitorias: x.vitorias * 100, empates: x.empates * 100, derrotas: x.derrotas * 100 }, q: { barras: [['vitorias', x.vitorias * 100], ['empates', x.empates * 100], ['derrotas', x.derrotas * 100]] } }; },
  lance(v) { const x = M.mcts(v.tab, 1, { sims: v.sims, c: v.c ?? 1.4 }, M.sorte(v.semente || 2)); return { r: { certo: x.melhor === v.certo ? 1 : 0, fatia: 100 * Math.max(...x.lances.map(l => l.n)) / v.sims }, q: { velha: { tab: v.tab, lances: x.lances, melhor: x.melhor } } }; },
  dados(v) {
    const m = montarMesa(v), otima = M.iterarValor(m, 0.95).pol, X = Array.from({ length: SEM }, (_, i) => { const x = M.aprenderGravado(m, otima, { acaso: v.acaso, n: v.n || 100, cautela: v.cautela || 0, otimismo: v.otimismo || 0 }, i * 13 + 1); return { ...x, a: M.avaliar(m, x.pol, 60) }; });
    return { r: { final: M.media(X.map(x => x.a.pontos)), saida: 100 * M.media(X.map(x => x.a.saida)), cobertura: 100 * M.media(X.map(x => x.cobertura)) }, q: { mesa: { m, pol: X[0].pol, N: X[0].N.map(n => n && n.reduce((a, b) => a + b, 0)) } } };
  },
  real(v) {
    const g = v.gama ?? 0.95, real = montarMesa({ ...v, incl: v.inclReal }), sim = v.treino === 'mistura' ? [0, 0.1, 0.2, 0.3, 0.4].map(i => montarMesa({ ...v, incl: i })) : [montarMesa({ ...v, incl: v.treino })];
    const ms = Array.from({ length: SEM }, (_, i) => { // treina no simulador, com a mesa sorteada a cada partida quando há mistura
      const r = M.sorte(i * 7 + 1), T0 = sim[0], mm = { ...T0, T: T0.T }; let Q = null; if (sim.length === 1) Q = M.treinar(mm, { alg: 'q', alfa: 0.1, gama: g, eps: 0.2, episodios: 2500 }, i + 1);
      else { const m2 = { ...T0, T: T0.T.map((t, s) => t && t.map((_, a) => { const J = sim.flatMap(z => z.T[s][a].map(([p, ...k]) => [p / sim.length, ...k])); return J; })) }; Q = M.treinar(m2, { alg: 'q', alfa: 0.1, gama: g, eps: 0.2, episodios: 2500 }, i + 1); }
      return { pol: Q.pol, s: M.media(sim.map(z => M.avaliar(z, Q.pol, 60, 5 + Math.floor(r() * 99)).pontos)), x: M.avaliar(real, Q.pol, 200) };
    });
    return { r: { sim: M.media(ms.map(x => x.s)), pontos: M.media(ms.map(x => x.x.pontos)), ralo: 100 * M.media(ms.map(x => x.x.ralo)), saida: 100 * M.media(ms.map(x => x.x.saida)) }, q: { mesa: { m: real, pol: ms[0].pol } } };
  },
  estimar(v) { // o passeio ao acaso: da casa do meio, a bola vai para um lado ou para o outro. Conhecemos o valor exato de cada casa, então dá para medir o erro
    const m = montarMesa(v), n = m.estados.length, certo = m.estados.map((_, i) => (i + 1) / (n + 1)), N = v.episodios || 100, andar = (s, r) => (r() < 0.5 ? 1 : 3);
    const X = Array.from({ length: 40 }, (_, i) => M.estimar(m, andar, { alg: v.alg, alfa: v.alfa ?? 0.1, gama: 1, episodios: N, v0: 0.5 }, i * 11 + 3).hist.map(V => Math.sqrt(M.media(m.estados.map((s, j) => (V[s] - certo[j]) ** 2)))));
    const k = Array.from({ length: 20 }, (_, i) => Math.round(i * (N - 1) / 19)), q = faixa(X.map(h => ({ h: k.map(j => h[j]) })), 'h');
    return { r: { erroV: q.y[19], erroPior: q.max[19] }, q: { curva: { ...q, eixo: 'partidas', fim: N, piso: 0 } } };
  },
  modelo(v) { // no meio do treino, uma passagem fecha. quem: 'parado' planejou com a mesa antiga e não atualiza; 'q' e 'dyna' seguem aprendendo
    const velha = montarMesa(v), nova = montarMesa({ ...v, mapa: v.mudaMapa });
    if (v.quem !== 'parado') { const x = LABS.aprender({ ...v, alg: v.quem }); return { r: { final: x.r.final, saida: x.r.saida, total: x.r.total }, q: { mesa: x.q.mesa } }; }
    const pol = M.iterarValor(velha, 0.95).pol.map((a, s) => a ?? 0), a = M.avaliar(nova, pol, 1); return { r: { final: a.pontos, saida: a.saida * 100, total: 0 }, q: { mesa: { m: nova, pol: pol.map((x, s) => (nova.T[s] ? x : null)), rastro: a.exemplo.cam } } };
  },
  comparar(v) { // quem joga: o acaso, a regra simples, o agente treinado ou o plano feito com as regras da mesa à vista
    const m = montarMesa(v), pols = v.quem === 'acaso' ? [M.aoAcaso] : v.quem === 'regra' ? [M.regraReta(m)] : v.quem === 'plano' ? [M.iterarValor(m, 0.95).pol] : M.treinarMuitas(m, cfg(v), v.sementes || SEM).X.map(x => x.pol), A = pols.map((p, i) => M.avaliar(m, p, v.quem === 'agente' && !m.incl ? 1 : 300, 99 + i));
    return { r: { pontos: M.media(A.map(a => a.pontos)), saida: 100 * M.media(A.map(a => a.saida)), pior: Math.min(...A.map(a => a.pontos)) }, q: { mesa: { m, pol: v.quem === 'acaso' ? null : pols[0], rastro: A[0].exemplo.cam } } };
  },
  regra(v) { const x = M.bandeja(v.regra, 60, 3); return { r: { pontos200: x.pontos, quedas: x.quedas * 100 }, q: { curva: { y: x.exemplo, eixo: 'instantes', fim: 200, piso: -1, topo: 1, zona: [-0.2, 0.2] } } }; },
};
/** As redes: curvas guardadas. medidas = conteudo/medidas.json */
export function redes(v, medidas) {
  const d = medidas.redes[v.rede], C = d.curvas.map(c => [c]), f = faixa(C.map(([c]) => ({ c })), 'c');
  return { r: { redeMedia: M.media(d.final), redePior: Math.min(...d.final) }, q: { curva: { ...f, eixo: 'passos', ini: medidas.cada, fim: medidas.passos, piso: 0, topo: 200, teto: medidas.simples, tetoNome: 'simples' } } };
}
export const rodarLab = (lab, v, medidas) => (lab === 'redes' ? redes(v, medidas) : LABS[lab](v));
