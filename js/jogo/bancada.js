// Rat.rl: a bancada. A pessoa prevê, escolhe a configuração, treina e lê o resultado. As contas são feitas na hora, em js/jogo/rl.js;
// só as redes (DQN e PPO) vêm prontas de conteudo/medidas.json, treinadas por ferramentas/treinar_redes.py, e a tela diz isso.
import { tx, L } from './i18n.js';
import { h, rico, limpar, anunciar } from './ui.js';
import { rodarLab, montarMesa } from './labs.js';
import { comMedidas, MEDIDAS, curva, barras, desenharMesa, legendaMesa, contextoQ, velha, nomeMaquina, pct } from './medidas.js';

let serie = 0;
const serve = (v, m) => Object.entries(m.com || {}).every(([k, vs]) => vs.includes(v[k])); // a meta também pode pedir em que configuração terminar
const vale = (r, m) => (m.op === '>=' ? r[m.m] >= m.x - 1e-9 : m.op === '>' ? r[m.m] > m.x : r[m.m] <= m.x + 1e-9);
const cumpre = (u, m) => vale(u.r, m) && serve(u.v, m);

export function bancada(ex) {
  const n = ++serie, v = Object.fromEntries(ex.campos.map(c => [c.id, c.ini ?? null])), rodadas = [], mesas = []; let previu = null, rodando = false, travado = false, sujo = true; const LIM = ex.livre ? 60 : 9;
  const volta = h('div', { class: 'ms-volta' }), caderno = h('div', { class: 'ms-caderno' }), entradas = [], estado = h('p', { class: 'cd-estado', role: 'status' });
  const aviso = h('p', { class: 'ms-aviso', hidden: true }, L('Você mudou a configuração. Rode de novo.', 'You changed the setup. Run it again.'));
  const opcoes = (nome, ops, marcado, aoMudar) => ops.map((o, i) => { const id = `${nome}-${i}`, inp = h('input', { type: 'radio', name: nome, id, value: String(i), onchange: () => aoMudar(i) }); if (marcado === i) inp.checked = true; return h('div', { class: 'ms-op' }, inp, h('label', { for: id }, rico(o, 'span'))); });
  const prever = ex.prever ? h('fieldset', { class: 'ms-campo um prever' }, h('legend', {}, L('Antes de rodar: ', 'Before running: '), rico(ex.prever.q, 'span')), h('div', { class: 'ms-ops' }, opcoes(`pv${n}`, ex.prever.ops, null, i => { if (rodadas.length) return; previu = i; }))) : null;
  const mudou = () => { if (rodadas.length) { sujo = true; aviso.hidden = false; volta.classList.add('velha'); } };
  const campos = ex.campos.map((c, ci) => { const f = h('fieldset', { class: 'ms-campo um' }, h('legend', {}, tx(c.rot)), c.nota ? rico(c.nota, 'p', { class: 'small' }) : null, h('div', { class: 'ms-ops' }, opcoes(`bc${n}-${ci}`, c.ops.map(o => o.t), c.ops.findIndex(o => o.v === v[c.id]), i => { v[c.id] = c.ops[i].v; mudou(); }))); entradas.push([c, f]); return f; });
  const rot = (id, x) => tx(ex.campos.find(c => c.id === id).ops.find(o => o.v === x)?.t).replace(/[*`]/g, '');
  const metas = h('ul', { class: 'bc-metas' });
  const cobre = () => Object.entries(ex.cobrir || {}).map(([id, vs]) => [id, vs.filter(x => !rodadas.some(r => r.v[id] === x))]).filter(x => x[1].length);
  function pintarMetas() {
    const u = sujo ? null : rodadas[rodadas.length - 1], li = (ok, x) => h('li', { class: ok ? 'passou' : '' }, h('span', { 'aria-hidden': 'true' }, ok ? '✓ ' : '○ '), h('span', { class: 'visualmente-oculto' }, ok ? L('Cumprido: ', 'Met: ') : L('Falta: ', 'To do: ')), rico(x, 'span'));
    limpar(metas).append((ex.metas || []).map(m => li(u && cumpre(u, m), m.t)), ex.cobrir ? li(!cobre().length, ex.cobrirTx) : null);
  }
  const dado = (k, r) => MEDIDAS[k][1](r[k]);
  function mostrar() {
    const u = rodadas[rodadas.length - 1], [um, ...mais] = desenhos(u).filter(Boolean); // o primeiro desenho fica ao lado das chaves; os outros, embaixo
    limpar(volta).append(
      h('dl', { class: 'visores' }, ex.colunas.slice(0, 3).map(k => h('div', { class: 'visor' }, h('dt', {}, MEDIDAS[k][0]()), h('dd', {}, dado(k, u.r))))),
      ex.prever && previu != null && (ex.prever.quando ? Object.entries(ex.prever.quando).every(([k, x]) => u.v[k] === x) : rodadas.length === 1) ? h('p', { class: 'bc-previu' }, h('b', {}, previu === ex.prever.certa ? L('Sua previsão bateu. ', 'Your prediction held. ') : L('Não foi o que você previu. ', 'Not what you predicted. ')), rico(ex.prever.fim, 'span')) : null,
      um);
    limpar(caderno).append(mais.length ? h('div', { class: 'ms-mais' }, mais) : null, !ex.campos.length ? null : h('div', { class: 'tab-rolagem', tabindex: '0', role: 'region', 'aria-label': L('Caderno de rodadas', 'Notebook of runs') }, h('table', { class: 'tab-papel bc-tab' }, h('caption', {}, L('Caderno', 'Notebook')), h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, '#'), ex.livre && ex.daMesa ? h('th', { scope: 'col' }, L('Mesa', 'Table')) : null, ex.campos.map(c => h('th', { scope: 'col' }, tx(c.curto || c.rot))), ex.colunas.map(k => h('th', { scope: 'col', class: 'num' }, MEDIDAS[k][0]())))),
        h('tbody', {}, rodadas.map((r, i) => h('tr', { class: i === rodadas.length - 1 ? 'ultima' : null }, h('th', { scope: 'row' }, String(i + 1)), r.mesa ? h('td', { 'data-rot': L('Mesa', 'Table') }, `${mesas.indexOf(r.mesa) + 1}`) : null, ex.campos.map(c => h('td', { 'data-rot': tx(c.curto || c.rot) }, rot(c.id, r.v[c.id]))), ex.colunas.map(k => h('td', { class: 'num', 'data-rot': MEDIDAS[k][0]() }, dado(k, r.r)))))))));
    equilibrar(u.q, mais);
  }
  /** no computador, a coluna dos resultados acompanha a das chaves: sobe o próximo desenho, se couber, e a curva cresce no que sobrar. */
  function equilibrar(q, mais) {
    const lado = volta.parentElement, chaves = lado.previousElementSibling, alto = e => e.getBoundingClientRect();
    if (!lado.isConnected) return;
    const doLado = alto(lado).left > alto(chaves).right; chaves.style.alignSelf = 'start';
    const falta = () => alto(chaves).bottom - alto(volta.lastElementChild).bottom;
    if (doLado) while (mais.length && falta() > 300) { const d = mais.shift(), onde = d.parentElement; volta.append(d); if (falta() < -160) { onde.prepend(d); break; } if (!onde.children.length) onde.remove(); }
    const fig = volta.querySelector('.curva'); // redesenhada no tamanho real, para os números não encolherem
    if (fig) { const svg = alto(fig.querySelector('svg')), sobra = doLado ? Math.max(0, falta()) : 0; fig.replaceWith(curva(q.curva, Math.round(svg.width), Math.round(Math.min(480, Math.max(210, svg.height + sobra))))); }
    chaves.style.alignSelf = '';
  }
  function desenhos({ q, v: cfg }) {
    const leg = ex.campos.map(c => rot(c.id, cfg[c.id])).join(' · '), quad = (tit, ...x) => h('div', { class: 'quadro' }, h('p', { class: 'q-tit' }, tit), x);
    return [
      q.curva ? quad(tx(ex.curvaTx) || L('Enquanto aprende', 'While it learns'), curva(q.curva)) : null,
      q.maquinas ? quad(L('Para onde foram as fichas', 'Where the coins went'), barras(q.maquinas.map((x, i) => [nomeMaquina(i), x]), { max: 100 })) : null,
      q.contexto ? contextoQ(q.contexto, ex.nomes) : null, q.velha ? velha(q.velha) : null, q.barras ? quad(L('Como as partidas terminaram', 'How the games ended'), barras(q.barras, { max: 100 })) : null,
      q.mesa ? quad(q.mesa.N ? L('Quantas vezes cada casa aparece na gravação', 'How often each square appears in the recording') : q.mesa.rastro ? L('O que uma das sementes aprendeu, e o caminho que faz', 'What one of the seeds learned, and the path it takes') : L('A mesa', 'The table'), desenharMesa(q.mesa.m, q.mesa, leg), legendaMesa(q.mesa.m)) : null];
  }
  async function executa() {
    if (rodando || travado) return;
    const f = ex.campos.filter(c => v[c.id] == null); if (f.length) { estado.textContent = L(`Falta escolher: ${f.map(c => tx(c.rot)).join(', ')}.`, `Still to choose: ${f.map(c => tx(c.rot)).join(', ')}.`); return; }
    if (ex.prever && previu == null) { estado.textContent = L('Primeiro marque a sua previsão. Errar aqui não conta contra você.', 'Mark your prediction first. Getting it wrong costs nothing.'); return; }
    rodando = true; bt.disabled = true; const esta = { ...v }, p = { ...ex.fixos, ...esta, ...(ex.daMesa?.() || {}) }; estado.textContent = L('Jogando…', 'Playing…'); let x;
    try { const med = ex.lab === 'redes' ? await comMedidas() : null; await new Promise(ok => setTimeout(ok, 30)); x = rodarLab(ex.lab, p, med); } // a pausa deixa o “Jogando…” aparecer antes da conta
    catch (e) { estado.textContent = ex.lab === 'redes' ? L('Os resultados não baixaram. Confira a internet e rode de novo.', 'The results didn\'t download. Check your connection and run again.') : L('Esta configuração não rodou. Mude algo e tente de novo.', 'This setup didn\'t run. Change something and try again.'); rodando = false; bt.disabled = false; return; }
    const qual = ex.livre && p.mesa ? p.mesa.mapa.join('/') : null; if (qual && !mesas.includes(qual)) mesas.push(qual);
    const igual = rodadas.findIndex(y => JSON.stringify(y.v) === JSON.stringify(esta) && y.mesa === qual); if (igual >= 0) rodadas.splice(igual, 1); rodadas.push({ v: esta, r: x.r, q: x.q, mesa: qual }); if (rodadas.length > LIM) rodadas.shift(); ex.aoRodar?.(rodadas.length, x);
    rodando = false; bt.disabled = travado; sujo = JSON.stringify(esta) !== JSON.stringify(v); aviso.hidden = !sujo; volta.classList.toggle('velha', sujo); estado.textContent = '';
    prever?.querySelectorAll('input').forEach(i => { i.disabled = true; });
    mostrar(); pintarMetas(); if (volta.getBoundingClientRect().top > innerHeight - 160 || volta.getBoundingClientRect().top < 0) volta.scrollIntoView({ block: 'start', behavior: document.documentElement.classList.contains('sem-movimento') ? 'auto' : 'smooth' }); // no celular o resultado fica abaixo do botão
    anunciar(ex.colunas.map(k => `${MEDIDAS[k][0]()}: ${dado(k, x.r)}`).join('; '));
  }
  const pedido = ex.livre ? null : h('div', { class: 'ms-pedido' }, h('p', { class: 'q-tit' }, L('O que se pede', 'The goal')), metas);
  const bt = h('button', { type: 'button', class: 'btn tinta ms-soltar', onclick: executa }, L('Rodar', 'Run'));
  // antes da primeira rodada, a mesa ou as máquinas do exercício já estão à vista
  const parada = () => { const fx = { ...ex.fixos, ...(ex.daMesa?.() || {}) }, n = Array.isArray(fx.ps) ? (Array.isArray(fx.ps[0]) ? fx.ps[0].length : fx.ps.length) : 1; return fx.mesa ? [desenharMesa(montarMesa(fx), {}), legendaMesa(montarMesa(fx))] : h('div', { class: 'ms-fila' }, Array.from({ length: n }, (_, i) => h('figure', {}, h('img', { src: `img/pecas/maquina-${'abcde'[i]}.webp`, alt: '', width: 170, height: 320 }), n > 1 ? h('figcaption', {}, nomeMaquina(i)) : null))); };
  const vazia = () => limpar(volta).append(h('dl', { class: 'visores-off' }, ex.colunas.slice(0, 3).map(k => h('div', { class: 'visor' }, h('dt', {}, MEDIDAS[k][0]()), h('dd', {}, '– –')))), h('div', { class: 'ms-vazia' }, parada(), h('p', {}, L('A máquina está parada. Escolha a configuração e rode.', 'The machine is idle. Choose a setup and run it.')))); if (ex.campos.length) limpar(caderno).append(h('div', { class: 'cad-vazio' }, h('b', {}, L('Caderno', 'Notebook')), h('span', {}, L('Cada rodada vira uma linha aqui, para você comparar.', 'Each run becomes a line here, so you can compare.'))));
  vazia(); pintarMetas();
  return {
    el: h('div', { class: 'bancada tampo' }, prever ? h('div', { class: 'ms-faixa' }, prever) : null, h('div', { class: 'ms-bilhete' }, pedido, campos, bt, estado,
      h('p', { class: 'small guardado' }, ex.lab === 'redes' ? L('Redes treinadas antes, com Stable-Baselines3, em 5 sementes. Aqui você vê as curvas guardadas.', 'Networks trained beforehand with Stable-Baselines3, over 5 seeds. Here you see the stored curves.') : L('Tudo é calculado agora, no seu aparelho. A mesma configuração dá sempre o mesmo resultado.', 'Everything is computed now, on your device. The same setup always gives the same result.'))), h('div', { class: 'ms-lado' }, aviso, volta), caderno),
    focar: () => bt, valores: () => ({ ...v }), mudou, rodadas: () => rodadas,
    // o caderno como planilha: uma linha por rodada, com as medidas sem arredondar
    csv() { const q = x => `"${String(x).replaceAll('"', '""')}"`, com = ex.livre && ex.daMesa; return [[...(com ? [L('Mesa', 'Table')] : []), ...ex.campos.map(c => tx(c.curto || c.rot)), ...ex.colunas.map(k => MEDIDAS[k][0]())].map(q).join(','), ...rodadas.map(r => [...(com ? [q(r.mesa)] : []), ...ex.campos.map(c => q(rot(c.id, r.v[c.id]))), ...ex.colunas.map(k => r.r[k].toFixed(4))].join(','))].join('\r\n'); },
    recomecar: h('button', { type: 'button', class: 'btn vazado', onclick: () => { if (travado) return; for (const [c, f] of entradas) { v[c.id] = c.ini ?? null; f.querySelectorAll('input').forEach((i, k) => { i.checked = c.ops[k].v === v[c.id]; }); } rodadas.length = 0; mesas.length = 0; sujo = true; aviso.hidden = true; volta.classList.remove('velha'); vazia(); pintarMetas(); } }, ex.livre ? L('Limpar o caderno', 'Clear the notebook') : h('span', { class: 'bt-curto' }, L('Limpar', 'Clear'), h('span', {}, L(' o caderno', ' the notebook')))),
    conferir() {
      if (!rodadas.length || sujo) return { vazio: L('Rode a configuração escolhida antes de verificar.', 'Run the chosen setup before checking.') };
      const u = rodadas[rodadas.length - 1], fm = (ex.metas || []).filter(m => !cumpre(u, m)), fc = cobre();
      if (!fm.length && !fc.length) return { ok: true, detalhe: `rodadas ${rodadas.length}` };
      return { ok: false, quase: fm.length + fc.length === 1 && rodadas.length > 1, detalhe: `metas ${fm.length}`, porque: fm[0]?.porque,
        msg: fm.length ? L(`A última rodada ainda não chegou lá. Falta: ${tx(fm[0].t).replace(/[*`]/g, '').replace(/^./, c => c.toLowerCase())}.`, `The last run isn't there yet. Missing: ${tx(fm[0].t).replace(/[*`]/g, '').replace(/^./, c => c.toLowerCase())}.`) : L(`Falta rodar também: ${fc.flatMap(([id, vs]) => vs.map(x => rot(id, x))).join(', ')}.`, `Still to run: ${fc.flatMap(([id, vs]) => vs.map(x => rot(id, x))).join(', ')}.`) };
    },
    travar() { travado = true; bt.disabled = true; entradas.forEach(([, f]) => f.querySelectorAll('input').forEach(i => { i.disabled = true; })); },
  };
}
export { pct };
