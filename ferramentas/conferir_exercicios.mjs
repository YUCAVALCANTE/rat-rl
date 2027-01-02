// Confere as bancadas e os exercícios da mesa fora do navegador: a solução escrita cumpre o que se pede, começar já resolvido não pode,
// e os números usados nas contas saem do mesmo motor que o jogo usa.
// Uso: node --experimental-default-type=module ferramentas/conferir_exercicios.mjs [--ver] [m02]
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
globalThis.localStorage ||= { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.document ||= { documentElement: {}, addEventListener() {}, querySelector: () => null, getElementById: () => null };
const { rodarLab, montarMesa } = await import('../js/jogo/labs.js'), { sorteadas, julgar, respostasValores, aprenderGosto, gostoCerto } = await import('../js/jogo/mesas.js'), Mo = await import('../js/jogo/rl.js'), { MEDIDAS } = await import('../js/jogo/medidas.js');
const R = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), ler = f => JSON.parse(fs.readFileSync(path.join(R, 'conteudo', f), 'utf8')), C = ler('jogo.json'), MED = ler('medidas.json');
const falhas = [], n = {}, ver = process.argv.includes('--ver'), so = process.argv.slice(2).find(a => /^(m\d|projeto)/.test(a)), soma = L => L.reduce((a, b) => a + b, 0);
const op = (r, m) => (m.op === '>=' ? r >= m.x - 1e-9 : m.op === '>' ? r > m.x : r <= m.x + 1e-9), br = r => Object.entries(r).map(([k, v]) => `${k} ${(+v).toFixed(3)}`).join('  ');
const MINHA = ['S.#...', '..#.B.', '....#.', '.R..#.', '.....E']; // uma mesa possível no projeto final
const CONF = {
  bancada(o, ex) {
    const ids = ex.campos.map(c => c.id), visto = {}, extra = ex.minhaMesa ? { mesa: { ...(ex.fixos.mesa || {}), mapa: MINHA }, mapa: MINHA } : {}, ini = Object.fromEntries(ex.campos.map(c => [c.id, c.ini])), roda = v => rodarLab(ex.lab, { ...ex.fixos, ...v, ...extra }, MED), t0 = Date.now(); let u, v;
    for (const k of ex.colunas) if (!MEDIDAS[k]) falhas.push(`${o}: coluna ${k} não existe`);
    for (const c of ex.campos) { if (c.ini != null && !c.ops.some(x => x.v === c.ini)) falhas.push(`${o}: ${c.id} começa fora das opções`); if (c.ops.some(x => x.v == null)) falhas.push(`${o}: opção vazia em ${c.id}`); }
    for (const v0 of ex.solucao) {
      for (const [k, x] of Object.entries(v0)) { const c = ex.campos.find(y => y.id === k); if (!c || !c.ops.some(y => y.v === x)) falhas.push(`${o}: a solução usa ${k}=${x}, que não aparece`); }
      v = { ...ini, ...v0 }; ids.forEach(k => (visto[k] ||= new Set()).add(v[k])); u = roda(v); if (ver) console.log(o, JSON.stringify(v), br(u.r));
      for (const k of ex.colunas) if (!Number.isFinite(u.r[k])) falhas.push(`${o}: coluna ${k} sem número`);
    }
    for (const m of ex.metas) if (!op(u.r[m.m], m) || Object.entries(m.com || {}).some(([k, vs]) => !vs.includes(v[k]))) falhas.push(`${o}: a solução não cumpre ${m.m} ${m.op} ${m.x} (deu ${u.r[m.m]})`);
    if (ex.metas.length && !ex.cobrir && ex.campos.every(c => c.ini != null)) { const i = roda(ini); if (ex.metas.every(m => op(i.r[m.m], m) && Object.entries(m.com || {}).every(([k, vs]) => vs.includes(ini[k])))) falhas.push(`${o}: já começa resolvida`); }
    for (const [k, vs] of Object.entries(ex.cobrir || {})) for (const x of vs) if (!visto[k]?.has(x)) falhas.push(`${o}: a solução não passa por ${k}=${x}`);
    if (ver && ex.campos.reduce((a, c) => a * c.ops.length, 1) <= 12) for (const w of ex.campos.reduce((a, c) => a.flatMap(y => c.ops.map(x => ({ ...y, [c.id]: x.v }))), [{}])) console.log('     ', JSON.stringify(w), br(roda(w).r));
    const ms = (Date.now() - t0) / (ex.solucao.length + 1); if (ms > 2500) falhas.push(`${o}: ${Math.round(ms)} ms por rodada é demais`);
    if (ex.solucao.length > 9) falhas.push(`${o}: mais rodadas do que o caderno guarda`); if (ex.prever && !ex.prever.ops[ex.prever.certa]) falhas.push(`${o}: previsão sem certa`);
  },
  maquinas(o, ex) { const S = sorteadas(ex), k = Math.floor(ex.fichas / ex.ps.length), med = S.map(s => soma(s.slice(0, k)) / k), c = Mo.argmax(ex.ps); if (ver) console.log(o, med); if (Mo.argmax(med) !== c || med.filter(x => x === med[c]).length > 1) falhas.push(`${o}: dividindo por igual, a melhor máquina não aparece como melhor`); if (ex.minimo > k) falhas.push(`${o}: o mínimo não cabe`); },
  jogar(o, ex) {
    const m = montarMesa({ mesa: ex.mesa }), g = ex.meta; if (m.incl) return falhas.push(`${o}: jogar com sorte não dá para conferir`);
    let F = [[m.inicio, 0]], ok = false, melhor = -1e9; for (let t = 1; t <= m.max && !ok; t++) { const N = new Map(); for (const [s, p] of F) for (const [[, s2, r, z]] of m.T[s]) { const q = p + r, f = z ? m.letra(s2) : t === m.max ? 'T' : null; if (g.semFim ? q >= g.pontos : f && (!g.fim || f === g.fim) && (g.pontos == null || q >= g.pontos) && (g.passos == null || t <= g.passos)) { ok = true; if (ver) console.log(o, 'em', t, 'jogadas, com', q); } if (f === g.fim) melhor = Math.max(melhor, q); if (!z && (!N.has(s2) || N.get(s2) < q)) N.set(s2, q); } F = [...N]; }
    if (!ok) falhas.push(`${o}: a meta não dá para cumprir`);
  },
  politica(o, ex) {
    const m = montarMesa({ mesa: ex.mesa }), x = Mo.iterarValor(m, ex.gama ?? 0.95), pol = x.pol.slice(); for (const s of ex.fixas || []) if (ex.inicial[s] !== undefined) pol[s] = ex.inicial[s]; if (!julgar(ex, pol).ok) falhas.push(`${o}: a política ótima não passa`);
    if (ex.inicial && m.estados.every(s => ex.inicial[s] != null) && julgar(ex, ex.inicial).ok) falhas.push(`${o}: já começa resolvida`); if (ver) console.log(o, pol.map(a => (a == null ? '#' : Mo.SETAS[a])).join(''));
  },
  valores(o, ex) { const { m, V } = respostasValores(ex); if (ver) console.log(o, ex.casas.map(s => `${s}: ${V[s].toFixed(3)}`).join('  ')); for (const s of ex.casas) if (!m.T[s]) falhas.push(`${o}: casa ${s} não tem valor`); },
  contas(o, ex) { ex.linhas.forEach(l => { if (!Number.isFinite(l.v)) falhas.push(`${o}: linha sem número`); }); },
  preferir(o, ex) { const certo = ex.pares.map(([a, b]) => (a === ex.topo ? 0 : b === ex.topo ? 1 : null)); let ok = false, tudo = true; for (let k = 0; k < 2 ** ex.pares.length; k++) { const e = ex.pares.map((_, i) => (k >> i) & 1), t = gostoCerto(ex, aprenderGosto(ex, e)); if (t && e.every((x, i) => certo[i] == null || x === certo[i])) ok = true; if (!t) tudo = false; } if (!ok) falhas.push(`${o}: nenhuma escolha leva ao topo pedido`); if (tudo) falhas.push(`${o}: qualquer escolha serve`); },
};
const passar = (o, ex) => { if (so && !o.startsWith(so)) return; if (CONF[ex.tipo]) { n[ex.tipo] = (n[ex.tipo] || 0) + 1; CONF[ex.tipo](o, ex); } for (const c of ex.contexto || []) if (c.tipo === 'mesa') montarMesa({ mesa: c.mesa }); };
for (const m of Object.values(C.missoes)) [...m.etapas, m.transf, ...m.revisao].forEach((e, i) => passar(`${m.id}.${i + 1}`, e));
(C.projeto?.decisoes || []).forEach((d, i) => d.lab && d.lab.tipo !== 'montar' && passar(`projeto.${i + 1}`, d.lab));
console.log(Object.entries(n).map(([k, v]) => `${v} ${k}`).join(', '));
if (falhas.length) { console.log('FALHOU:\n  ' + falhas.join('\n  ')); process.exit(1); }
console.log('ok: todos têm solução e nenhum começa resolvido');
