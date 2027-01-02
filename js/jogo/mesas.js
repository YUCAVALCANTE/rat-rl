// Rat.rl: os exercícios que se joga com as mãos.
//   maquinas   gastar fichas em várias máquinas e dizer qual é a melhor
//   jogar      empurrar a bola pela mesa, uma jogada por vez, com o registro de estado, ação e recompensa
//   politica   pôr uma seta em cada casa e soltar a bola
//   valores    preencher o valor de algumas casas
//   contas     várias contas curtas, uma por linha
//   preferir   comparar partidas duas a duas e ver a nota que sai das comparações
// Tudo funciona com teclado, toque e leitor de tela, e nada pede pressa.
import { t, tx, L } from './i18n.js';
import { h, s, rico, limpar, anunciar } from './ui.js';
import * as M from './rl.js';
import { montarMesa } from './labs.js';
import { casa, seta, desenharMesa, legendaMesa, nomeCasa, nomePeca, SETA_NOME, br, barras, nomeMaquina, pct } from './medidas.js';

let serie = 0;
const botao = (rot, cls, fn, at = {}) => h('button', { type: 'button', class: `btn ${cls}`, onclick: fn, ...at }, rot);
/** o teclado decimal do iPhone não tem o sinal de menos: se alguma resposta é negativa, abre o teclado comum */
const teclado = vs => (vs.some(v => v < 0) ? null : 'decimal');
const lerNumero = x => { const b = x.replace(/\s/g, '').replace('−', '-').replace('%', ''); const f = /^([-+]?\d+)\/(\d+)$/.exec(b); if (f && +f[2]) return f[1] / f[2]; return /^[-+]?(\d+([.,]\d*)?|[.,]\d+)$/.test(b) ? parseFloat(b.replace(',', '.')) : NaN; };
export { lerNumero };

// ---------- máquinas ----------
/** O resultado de cada ficha já está sorteado, máquina por máquina: a mesma sequência para todo mundo. */
export const sorteadas = ex => ex.ps.map((p, i) => { const r = M.sorte((ex.semente || 1) * 10 + i); return Array.from({ length: ex.fichas }, () => (r() < p ? 1 : 0)); });
export function maquinas(ex) {
  const n = ex.ps.length, S = sorteadas(ex), N = Array(n).fill(0), G = Array(n).fill(0), id = `mq${++serie}`; let gastas = 0, travado = false, escolha = null;
  const min = ex.minimo || 5, estado = h('p', { class: 'cd-estado', role: 'status' }), rolo = h('p', { class: 'visor', 'aria-hidden': 'true' }), cards = ex.ps.map((_, i) => {
    const vis = h('dl', { class: 'mq-num' }), b = botao(L('Pôr uma ficha', 'Insert a coin'), 'mini', () => jogar(i), { 'aria-label': `${L('Pôr uma ficha na', 'Insert a coin in')} ${nomeMaquina(i)}` });
    return { vis, b, el: h('li', { class: 'mq' }, h('img', { src: `img/pecas/maquina-${'abcde'[i]}.webp`, alt: '', width: 170, height: 320 }), h('div', { class: 'mq-tx' }, h('b', { class: 'mq-nome' }, nomeMaquina(i)), vis, b)) };
  });
  const final = h('fieldset', { class: 'ms-campo um mq-final', hidden: true }, h('legend', {}, tx(ex.pergunta) || L('Com o que você viu, qual é a melhor máquina?', 'From what you saw, which machine is best?')), h('div', { class: 'ms-ops' }, ex.ps.map((_, i) => h('div', { class: 'ms-op' }, h('input', { type: 'radio', name: id, id: `${id}-${i}`, onchange: () => { escolha = i; } }), h('label', { for: `${id}-${i}` }, nomeMaquina(i))))));
  function pintar() {
    cards.forEach((c, i) => { limpar(c.vis).append(h('div', {}, h('dt', {}, L('fichas', 'coins')), h('dd', {}, String(N[i]))), h('div', {}, h('dt', {}, L('média', 'average')), h('dd', {}, N[i] ? br(G[i] / N[i], 2) : '?'))); c.b.disabled = travado || gastas >= ex.fichas; });
    limpar(rolo).append(h('span', {}, L('fichas', 'coins'), h('b', {}, String(ex.fichas - gastas).padStart(2, '0'))), h('span', {}, L('pontos', 'points'), h('b', {}, String(G.reduce((a, b) => a + b, 0)).padStart(2, '0')))); final.hidden = gastas < ex.fichas;
  }
  function jogar(i) { if (gastas >= ex.fichas || travado) return; const x = S[i][N[i]]; N[i]++; G[i] += x; gastas++; estado.textContent = `${nomeMaquina(i)}: ${x ? L('deu ponto.', 'scored.') : L('não deu ponto.', 'no point.')} ${L(`Restam ${ex.fichas - gastas} fichas.`, `${ex.fichas - gastas} coins left.`)}`; pintar(); if (gastas >= ex.fichas) cards[i].b.closest('.mq').querySelector('button').blur(); }
  const zerar = () => { if (travado) return; N.fill(0); G.fill(0); gastas = 0; escolha = null; final.querySelectorAll('input').forEach(x => { x.checked = false; }); estado.textContent = ''; pintar(); };
  pintar();
  return {
    el: h('div', { class: 'maquinas tampo' }, rolo, h('ul', { class: `mqs n${n}` }, cards.map(c => c.el)), estado, final), focar: () => cards[0].b, recomecar: botao(L('Recomeçar', 'Start over'), 'vazado', zerar),
    conferir() {
      if (gastas < ex.fichas) return { vazio: L(`Gaste as ${ex.fichas} fichas primeiro. Restam ${ex.fichas - gastas}.`, `Spend all ${ex.fichas} coins first. ${ex.fichas - gastas} left.`) };
      if (escolha == null) return { vazio: L('Escolha a máquina que você diria que é a melhor.', 'Choose the machine you would call the best.') };
      const certa = M.argmax(ex.ps), pouca = N.findIndex(x => x < min);
      if (pouca >= 0) return { ok: false, msg: L(`A ${nomeMaquina(pouca)} recebeu ${N[pouca]} ${N[pouca] === 1 ? 'ficha' : 'fichas'}. Com menos de ${min}, não dá para dizer nada sobre ela. Recomece e divida melhor.`, `${nomeMaquina(pouca)} got ${N[pouca]} coin${N[pouca] === 1 ? '' : 's'}. Under ${min}, you can't say anything about it. Start over and spread them better.`), detalhe: 'pouca' };
      return escolha === certa ? { ok: true, porque: L(`As chances de verdade: ${ex.ps.map((p, i) => `${nomeMaquina(i)}, ${pct(p * 100)}`).join('; ')}.`, `The true chances: ${ex.ps.map((p, i) => `${nomeMaquina(i)}, ${pct(p * 100)}`).join('; ')}.`) } : { ok: false, msg: L('Não é essa. Olhe a média de cada uma e quantas fichas ela recebeu: média de poucas fichas engana.', 'Not that one. Look at each average and how many coins it got: an average of a few coins misleads.'), detalhe: 'escolha' };
    },
    travar() { travado = true; pintar(); final.querySelectorAll('input').forEach(x => { x.disabled = true; }); },
  };
}

// ---------- jogar na mesa ----------
export function jogar(ex) {
  const m = montarMesa({ mesa: ex.mesa }), D = SETA_NOME(); let r, s, tot, n, fim, log, travado = false; const fimNome = { E: () => L('chegou à saída', 'reached the exit'), R: () => L('caiu no ralo', 'fell in the drain'), P: () => L('parou no prêmio pequeno', 'stopped at the small prize'), T: () => L('ficou sem jogadas', 'ran out of moves') };
  const campo = h('div', { class: 'mesa-borda', tabindex: '0', role: 'group', 'aria-label': L('Mesa: use as setas do teclado ou os botões', 'Table: use the arrow keys or the buttons') }), placar = h('div', { class: 'dois-placares' }), reg = h('ol', { class: 'registro' }), estado = h('p', { class: 'cd-estado', role: 'status' });
  const setas = h('div', { class: 'direcional', role: 'group', 'aria-label': L('Empurrar a bola', 'Push the ball') }, [0, 3, 1, 2].map(a => h('button', { type: 'button', class: `dir d${a}`, 'aria-label': `${L('Empurrar', 'Push')} ${D[a]}`, onclick: () => mover(a) }, seta(a))));
  const g = ex.meta, cumpriu = () => (!g.fim || fim === g.fim) && (g.pontos == null || tot >= g.pontos) && (g.passos == null || n <= g.passos) && (!!fim || !!g.semFim);
  const alvo = (rot, txt, ok, acabou) => h('p', { class: ok ? 'sim' : null }, h('b', {}, rot), rico(txt, 'span'), h('span', { class: 'ob-m' }, ok ? L('✓ feito', '✓ done') : acabou ? L('✕ não foi desta vez', '✕ not this time') : L('ainda não', 'not yet')));
  function comecar() { r = M.sorte(ex.semente || 1); s = m.inicio; tot = 0; n = 0; fim = null; log = []; estado.textContent = ''; pintar(); }
  function pintar() {
    const casas = h('div', { class: 'mesa-casas', role: 'img', 'aria-label': `${L('A bola está na', 'The ball is at')} ${nomeCasa(m, s)}. ${m.estados.concat(m.T.map((t, i) => (t ? -1 : i)).filter(i => i >= 0)).filter(i => !'.S'.includes(m.letra(i))).map(i => `${nomePeca(m.letra(i))}: ${nomeCasa(m, i)}`).join('; ')}` }, m.T.map((_, i) => casa(m, i, {}, i === s ? h('img', { class: 'c-bola', src: 'img/pecas/bola.webp', alt: '', width: 88, height: 88 }) : null))); casas.style.setProperty('--col', m.W); limpar(campo).append(casas);
    limpar(placar).append(h('div', { class: 'visor' }, h('span', {}, L('recompensa', 'reward'), h('b', {}, br(tot, Number.isInteger(tot) ? 0 : 1))), h('span', {}, L('jogadas', 'moves'), h('b', {}, `${n}/${m.max}`))), h('div', { class: 'objetivo' }, alvo(L('Objetivo', 'Goal'), g.t, cumpriu(), fim || cumpriu()), ex.queria ? alvo(L('O que o dono da mesa queria', 'What the table\'s owner wanted'), ex.queria, fim === 'E', fim) : null));
    limpar(reg).append(log.slice(-5).map(x => h('li', { value: x.n }, h('span', {}, h('small', {}, L('estado', 'state')), ` ${x.y},${x.x} `), h('span', {}, h('small', {}, L('ação', 'action')), ' ', h('span', { class: 'rg-seta' }, seta(x.a)), h('span', { class: 'visualmente-oculto' }, D[x.a])), h('span', {}, h('small', {}, L('recompensa', 'reward')), ` ${br(x.r, Number.isInteger(x.r) ? 0 : 1)}`))));
    setas.querySelectorAll('button').forEach(b => { b.disabled = travado || !!fim; });
  }
  function mover(a) {
    if (fim || travado) return; const [, s2, x, z] = M.passo(m, s, a, r); n++; tot += x; log.push({ n, y: Math.floor(s / m.W) + 1, x: s % m.W + 1, a, r: x }); const parou = s2 === s; s = s2; if (z) fim = m.letra(s2); else if (n >= m.max) fim = 'T';
    estado.textContent = fim ? L(`Fim: a bola ${fimNome[fim]()}. Recompensa total: ${br(tot, 0)}.`, `Over: the ball ${fimNome[fim]()}. Total reward: ${br(tot, 0)}.`) : `${parou ? L('Bateu e não saiu do lugar.', 'It hit something and stayed put.') : nomeCasa(m, s)}. ${L('Recompensa', 'Reward')} ${br(x, 0)}.`; pintar(); if (fim) campo.focus({ preventScroll: true });
  }
  campo.addEventListener('keydown', e => { const a = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 }[e.key]; if (a != null) { e.preventDefault(); mover(a); } });
  comecar();
  return {
    el: h('div', { class: 'jogar tampo' }, h('div', { class: 'jg-mesa' }, placar, h('figure', { class: `mesa-rl w${m.W}` }, campo), setas, h('div', { class: 'jg-pe' }, estado, legendaMesa(m)), h('div', { class: 'jg-reg' }, h('div', { class: 'quadro q-reg' }, h('p', { class: 'q-tit' }, L('Registro', 'Log')), reg)))), focar: () => campo, recomecar: botao(L('Nova partida', 'New game'), 'vazado', () => { if (!travado) { comecar(); campo.focus({ preventScroll: true }); } }),
    conferir() {
      if (!fim && !(g.semFim && tot >= g.pontos)) return { vazio: L('Jogue até a partida acabar. Ela acaba na saída, no ralo ou no limite de jogadas.', 'Play until the game ends. It ends at the exit, in the drain or at the move limit.') };
      const falta = []; if (g.fim && fim !== g.fim) falta.push(L(`A bola ${fimNome[fim || 'T']()}, e o pedido era outro fim.`, `The ball ${fimNome[fim || 'T']()}, and the goal was a different ending.`)); if (g.pontos != null && tot < g.pontos) falta.push(L(`A recompensa foi ${br(tot, 0)}; o pedido é ${br(g.pontos, 0)} ou mais.`, `The reward was ${br(tot, 0)}; the goal is ${br(g.pontos, 0)} or more.`)); if (g.passos != null && n > g.passos) falta.push(L(`Foram ${n} jogadas; dá para fazer em ${g.passos}.`, `It took ${n} moves; it can be done in ${g.passos}.`));
      return falta.length ? { ok: false, msg: `${falta.join(' ')} ${L('Comece uma nova partida.', 'Start a new game.')}`, quase: falta.length === 1, detalhe: `fim ${fim}` } : { ok: true };
    },
    travar() { travado = true; pintar(); },
  };
}

// ---------- política: uma seta por casa ----------
/** Confere uma política contra a ótima: onde a bola perde pontos e por quê. */
export function julgar(ex, pol) {
  const m = montarMesa({ mesa: ex.mesa }), g = ex.gama ?? 0.95, V = M.iterarValor(m, g).V, W = M.avaliarPolitica(m, pol, g), casas = ex.todas ? m.estados : [m.inicio], ruins = casas.filter(s => W[s] < V[s] - 0.02), a = M.avaliar(m, pol, m.incl ? 300 : 1);
  return { ok: !ruins.length, ruins, m, a, rastro: a.exemplo.cam };
}
export function politica(ex) {
  const m = montarMesa({ mesa: ex.mesa }), D = SETA_NOME(), pol = m.T.map((t, s) => (t ? (ex.inicial ? ex.inicial[s] ?? null : null) : null)); let travado = false; const fixas = new Set(ex.fixas || []);
  const g = h('div', { class: 'mesa-casas' }), volta = h('p', { class: 'cd-estado', role: 'status' }); g.style.setProperty('--col', m.W); const bts = [];
  m.T.forEach((t, s) => { if (!t) { g.append(casa(m, s)); return; }
    const miolo = h('span', { class: 'c-seta', 'aria-hidden': 'true' }), b = casa(m, s, {}, miolo, 'button', { type: 'button', onclick: () => { if (travado || fixas.has(s)) return; pol[s] = pol[s] == null ? 0 : (pol[s] + 1) % 4; pinta(); limparRastro(); }, onkeydown: e => { const a = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 }[e.key]; if (a == null || travado || fixas.has(s)) return; e.preventDefault(); pol[s] = a; pinta(); limparRastro(); } });
    const pinta = () => { miolo.replaceChildren(pol[s] == null ? '?' : seta(pol[s])); b.setAttribute('aria-label', `${nomeCasa(m, s)}${m.letra(s) !== '.' ? `, ${nomePeca(m.letra(s))}${m.letra(s) === 'S' ? ' (S)' : ''}` : ''}: ${pol[s] == null ? L('sem seta', 'no arrow') : D[pol[s]]}`); }; b.classList.add('c-bt'); if (fixas.has(s)) b.classList.add('c-fixa'); pinta(); bts[s] = b; g.append(b); });
  const limparRastro = () => g.querySelectorAll('.c-rastro,.c-ruim').forEach(x => x.classList.remove('c-rastro', 'c-ruim'));
  return {
    el: h('div', { class: 'politica tampo na-mesa' }, h('figure', { class: `mesa-rl w${m.W}` }, h('div', { class: 'mesa-borda' }, g)), h('div', { class: 'tp-lado' }, h('p', { class: 'instrucao' }, L('Toque numa casa para girar a seta. No teclado, pare na casa e use as setas.', 'Tap a square to turn its arrow. On a keyboard, stop on the square and use the arrow keys.')), legendaMesa(m), volta)), focar: () => bts.find(Boolean), pol,
    conferir() {
      const sem = m.estados.filter(s => pol[s] == null); if (sem.length) return { vazio: L(`Faltam ${sem.length} ${sem.length === 1 ? 'seta' : 'setas'}.`, `${sem.length} arrow${sem.length === 1 ? '' : 's'} missing.`) };
      const j = julgar(ex, pol); limparRastro(); if (!m.incl) j.rastro.forEach(s => bts[s]?.classList.add('c-rastro')); volta.textContent = `${L('Soltamos a bola:', 'We dropped the ball:')} ${{ E: L('chegou à saída', 'it reached the exit'), R: L('caiu no ralo', 'it fell in the drain'), P: L('parou no prêmio pequeno', 'it stopped at the small prize'), T: L('ficou rodando sem chegar', 'it kept going round without arriving') }[j.a.exemplo.fim]}, ${L(`${br(j.a.pontos, 1)} pontos${m.incl ? ' em média, em 300 partidas' : ''}.`, `${br(j.a.pontos, 1)} points${m.incl ? ' on average, over 300 games' : ''}.`)}`;
      if (j.ok) return { ok: true }; j.ruins.forEach(s => bts[s]?.classList.add('c-ruim'));
      return { ok: false, quase: j.ruins.length < 3, msg: ex.todas ? L(`${j.ruins.length === 1 ? 'De uma casa' : `De ${j.ruins.length} casas`}, com borda tracejada, a bola ainda perde pontos. A seta errada pode estar nela ou mais adiante no caminho.`, `From ${j.ruins.length === 1 ? 'one square' : `${j.ruins.length} squares`}, with a dashed border, the ball still loses points. The wrong arrow may be there or further along.`) : L('Dá para fazer melhor a partir do S. Siga o caminho da bola e procure a casa em que ela perde pontos.', 'You can do better from S. Follow the ball\'s path and find the square where it loses points.'), detalhe: `ruins ${j.ruins.length}` };
    },
    travar() { travado = true; bts.forEach(b => { if (b) b.disabled = true; }); },
  };
}

// ---------- valores ----------
/** As respostas saem do motor: iteração de valor (com n varreduras) ou o valor da política desenhada. */
export function respostasValores(ex) { const m = montarMesa({ mesa: ex.mesa }), V = ex.pol ? M.avaliarPolitica(m, ex.pol, ex.gama ?? 0.9) : M.iterarValor(m, ex.gama ?? 0.9, ex.voltas ?? 5000).V; return { m, V }; }
export function valores(ex) {
  const { m, V } = respostasValores(ex), g = h('div', { class: 'mesa-casas' }), ins = {}, alvo = new Set(ex.casas); g.style.setProperty('--col', m.W);
  m.T.forEach((t, s) => { if (alvo.has(s)) { const i = h('input', { type: 'text', inputmode: teclado(ex.casas.map(c => V[c])), autocomplete: 'off', class: 'c-campo', 'aria-label': `${L('Valor da casa', 'Value of square')}: ${nomeCasa(m, s)}`, oninput: () => i.classList.remove('certa', 'errada') }); ins[s] = i; g.append(casa(m, s, { pol: ex.pol }, i)); } else g.append(casa(m, s, { V: ex.mostra === false ? null : V.map((v, k) => (m.T[k] ? v : null)), pol: ex.pol })); });
  return {
    el: h('div', { class: 'valores tampo na-mesa' }, h('figure', { class: `mesa-rl w${m.W}` }, h('div', { class: 'mesa-borda' }, g)), h('div', { class: 'tp-lado' }, h('p', { class: 'instrucao' }, L('Escreva o valor das casas em branco. Os outros valores já estão na mesa.', 'Write the value of the blank squares. The other values are already on the table.')), legendaMesa(m))), focar: () => Object.values(ins)[0],
    conferir() {
      const v = ex.casas.map(s => lerNumero(ins[s].value)); if (v.some(x => !isFinite(x))) return { vazio: t('preenchaTudo') };
      const ok = ex.casas.map((s, k) => Math.abs(v[k] - V[s]) <= (ex.tolerancia ?? 0.06)); ex.casas.forEach((s, k) => { ins[s].classList.remove('certa', 'errada'); ins[s].classList.add(ok[k] ? 'certa' : 'errada'); ins[s].setAttribute('aria-invalid', String(!ok[k])); }); const er = ok.filter(x => !x).length;
      return er ? { ok: false, quase: er === 1, msg: L(`${er === 1 ? 'Uma casa não confere' : `${er} casas não conferem`} (com borda tracejada).`, `${er === 1 ? 'One square is' : `${er} squares are`} off (dashed border).`), porque: ex.dicaErro, detalhe: `erradas ${er}` } : { ok: true };
    },
    travar() { Object.values(ins).forEach(i => { i.disabled = true; }); },
  };
}

// ---------- contas ----------
export function contas(ex) {
  const n = ++serie, ins = ex.linhas.map((l, i) => h('input', { id: `ct${n}-${i}`, type: 'text', inputmode: teclado(ex.linhas.map(x => x.v)), autocomplete: 'off', class: 'num-campo', oninput: e => e.target.closest('.ct-l').classList.remove('certa', 'errada') }));
  return {
    el: h('ul', { class: 'contas tampo' }, ex.linhas.map((l, i) => h('li', { class: 'ct-l' }, h('label', { for: `ct${n}-${i}` }, rico(l.rot, 'span')), h('span', { class: 'num-caixa' }, ins[i], l.unidade ? h('span', { class: 'num-un' }, tx(l.unidade)) : null)))), focar: () => ins[0],
    conferir() {
      const v = ins.map(i => lerNumero(i.value)); if (v.some(x => !isFinite(x))) return { vazio: L('Preencha todas as linhas com um número, como 3 ou 0,5.', 'Fill in every line with a number, such as 3 or 0.5.') };
      const ok = ex.linhas.map((l, i) => Math.abs(v[i] - l.v) <= (l.tol ?? 0.006) + 1e-9); ins.forEach((i, k) => { const li = i.closest('.ct-l'); li.classList.remove('certa', 'errada'); li.classList.add(ok[k] ? 'certa' : 'errada'); i.setAttribute('aria-invalid', String(!ok[k])); }); const k = ok.indexOf(false);
      return k < 0 ? { ok: true } : { ok: false, quase: ok.filter(x => !x).length === 1, msg: L(`A linha ${k + 1} não confere.`, `Line ${k + 1} is off.`), porque: ex.linhas[k].porque, detalhe: `linha ${k + 1}` };
    },
    travar() { ins.forEach(i => { i.disabled = true; }); },
  };
}

// ---------- preferências ----------
/** escolhas[k] = 0 ou 1 em cada par. Devolve os pesos e a ordem das partidas pela nota aprendida. */
export function aprenderGosto(ex, escolhas) { const X = ex.partidas.map(p => p.x), w = M.ajustarPreferencias(X, ex.pares.map(([a, b], k) => (escolhas[k] ? [b, a] : [a, b]))), nota = X.map(x => x.reduce((s, v, i) => s + v * w[i], 0)); return { w, nota, topo: M.argmax(nota) }; }
/** A partida pedida em primeiro e, se ex.acima for dado, as `acima` primeiras partidas da lista à frente de todas as outras. */
export const gostoCerto = (ex, u) => u.topo === ex.topo && (!ex.acima || Math.min(...u.nota.slice(0, ex.acima)) > Math.max(...u.nota.slice(ex.acima)));
/** A mesa em miniatura, com o caminho que a bola fez. O texto ao lado conta a mesma história, então o desenho é só visual. */
function filmeDe(m, cam, vezes) {
  const fig = desenharMesa(m, {}), g = fig.querySelector('.mesa-casas'), xy = (c, k) => [(c % m.W) + .5 + (k % 3 - 1) * .09, Math.floor(c / m.W) + .5 + (k % 2) * .1], pts = cam.map(xy), fim = cam[cam.length - 1];
  const bola = h('img', { class: 'c-bola', src: 'img/pecas/bola.webp', alt: '', width: 88, height: 88 }); g.children[fim].append(bola); g.removeAttribute('role'); g.removeAttribute('aria-label');
  const d = `M${pts.map(p => p.map(x => x.toFixed(2)).join(' ')).join('L')}`, H = m.T.length / m.W;
  g.append(s('svg', { class: 'pf-risco', viewBox: `0 0 ${m.W} ${H}`, preserveAspectRatio: 'none' }, s('path', { d, class: 'r1' }), s('path', { d, class: 'r2' }))); if (vezes) g.append(h('b', { class: 'pf-vezes' }, `×${vezes}`));
  fig.classList.add('pf-filme'); fig.setAttribute('aria-hidden', 'true'); return fig;
}
export function preferir(ex) {
  const n = ++serie, esc = ex.pares.map(() => null), volta = h('div', { class: 'pf-volta' }); let ult = null, travado = false; const m = ex.mesa && montarMesa({ mesa: ex.mesa }), P = (i, filme) => h('span', { class: 'pf-p' }, filme && m ? filmeDe(m, ex.partidas[i].cam, ex.partidas[i].vezes) : null, h('b', {}, `${L('Partida', 'Game')} ${i + 1}`), rico(ex.partidas[i].t, 'span'));
  const campos = ex.pares.map(([a, b], k) => h('fieldset', { class: 'item-cl par' }, h('legend', {}, L(`Comparação ${k + 1}`, `Comparison ${k + 1}`)), h('div', { class: 'gavetas-op' }, [a, b].map((i, j) => h('label', { class: 'gaveta-op', for: `pr${n}-${k}-${j}` }, h('input', { type: 'radio', name: `pr${n}-${k}`, id: `pr${n}-${k}-${j}`, class: 'visualmente-oculto', onchange: () => { esc[k] = j; ajustar(); } }), P(i, true))))));
  function ajustar() { if (esc.some(x => x == null)) return; ult = aprenderGosto(ex, esc); const ord = ult.nota.map((v, i) => [i, v]).sort((a, b) => b[1] - a[1]); limpar(volta).append(h('div', { class: 'quadro' }, h('p', { class: 'q-tit' }, L('O que a nota aprendida valoriza', 'What the learned score values')), barras(ult.w.map((w, i) => [tx(ex.nomes[i]), w]), { fmt: x => br(x, 1) })), h('div', { class: 'quadro' }, h('p', { class: 'q-tit' }, L('As partidas, da maior nota para a menor', 'The games, from highest to lowest score')), h('ol', { class: 'pf-ordem' }, ord.map(([i, v]) => h('li', {}, P(i), h('b', { class: 'num' }, br(v, 1))))))); }
  return {
    el: h('div', { class: 'preferir tampo' }, h('p', { class: 'instrucao' }, L('Em cada comparação, toque na partida que a Dona Mola escolheria.', 'In each comparison, tap the game Mrs. Spring would choose.')), campos, volta), focar: () => campos[0].querySelector('input'),
    conferir() { if (!ult) return { vazio: L(`Faltam ${esc.filter(x => x == null).length} comparações.`, `${esc.filter(x => x == null).length} comparisons to go.`) }; return gostoCerto(ex, ult) ? { ok: true } : { ok: false, msg: tx(ex.msg), detalhe: `topo ${ult.topo}` }; },
    travar() { travado = true; campos.forEach(c => c.querySelectorAll('input').forEach(i => { i.disabled = travado; })); campos.forEach(c => c.classList.add('certo')); },
  };
}
export const contextoMesa = c => { const m = montarMesa({ mesa: c.mesa }), x = c.valores ? M.iterarValor(m, c.gama ?? 0.9, c.voltas ?? 5000) : null; return h('div', {}, desenharMesa(m, { V: x ? x.V.map((v, s) => (m.T[s] ? v : null)) : null, pol: c.pol || (c.setas ? x.pol : null), rastro: c.rastro }, c.legenda), legendaMesa(m)); };
