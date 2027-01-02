// Ajudante dos testes do Rat.rl: responde cada tipo de exercício pela interface, usando a resposta certa do conteúdo.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
export const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
export const C = JSON.parse(fs.readFileSync(path.join(RAIZ, 'conteudo/jogo.json'), 'utf8'));
globalThis.localStorage ||= { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.document ||= { documentElement: {}, addEventListener() {}, querySelector: () => null, getElementById: () => null };
const M = await import('../js/jogo/rl.js'), { montarMesa } = await import('../js/jogo/labs.js'), { respostasValores, aprenderGosto, gostoCerto } = await import('../js/jogo/mesas.js');
const SETA = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'];
export const MESA_TESTE = ['S.#...', '..#.B.', '....#.', '.R..#.', '.....E'];
/** O caminho que cumpre a meta de uma mesa sem sorte, procurado jogada a jogada. */
function caminho(ex) {
  const m = montarMesa({ mesa: ex.mesa }), g = ex.meta; let F = new Map([[m.inicio, [0, []]]]);
  for (let t = 1; t <= m.max; t++) { const N = new Map(); for (const [s, [p, c]] of F) for (let a = 0; a < 4; a++) { const [[, s2, r, z]] = m.T[s][a], q = p + r, c2 = [...c, a], f = z ? m.letra(s2) : t === m.max ? 'T' : null; if (g.semFim ? q >= g.pontos : f && (!g.fim || f === g.fim) && (g.pontos == null || q >= g.pontos)) return c2; if (!z && (!N.has(s2) || N.get(s2)[0] < q)) N.set(s2, [q, c2]); } F = N; }
  throw new Error('sem caminho');
}
const preferencias = ex => { for (let k = 0; k < 2 ** ex.pares.length; k++) { const e = ex.pares.map(([a, b], i) => (a === ex.topo ? 0 : b === ex.topo ? 1 : (k >> i) & 1)); if (gostoCerto(ex, aprenderGosto(ex, e))) return e; } };
/** Todos os tipos de exercício que aparecem nas missões. */
export const TIPOS = [...new Set(C.ordem.flatMap(id => [...C.missoes[id].etapas, C.missoes[id].transf].map(e => e.tipo)))];
const tx = (o, l = 'pt') => typeof o === 'string' ? o : o[l];
const limpa = s => s.replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();

export async function responder(p, ex, certo = true) {
  const corpo = p.locator('.foco-corpo');
  if (ex.tipo === 'escolha') {
    const i = ex.opcoes.findIndex(o => o.certa === certo);
    await corpo.locator('.fichas label').nth(i).click();
  } else if (ex.tipo === 'multipla') {
    for (const [i, o] of ex.opcoes.entries()) if (o.certa) await corpo.locator('.fichas label').nth(i).click();
  } else if (ex.tipo === 'classificar') {
    for (const [i, it] of ex.itens.entries()) {
      let k = ex.categorias.findIndex(c => c.id === it.cat);
      if (!certo && i === 0) k = (k + 1) % ex.categorias.length; // erra de propósito o primeiro item
      await corpo.locator('fieldset.item-cl').nth(i).locator('.gaveta-op').nth(k).click();
    }
  } else if (ex.tipo === 'ordenar') {
    const certos = ex.itens.map(o => limpa(tx(o)));
    for (let pos = 0; pos < certos.length; pos++) {
      for (let g = 0; g < 20; g++) {
        const atuais = (await corpo.locator('.ord-item .ft').allTextContents()).map(limpa);
        const onde = atuais.indexOf(certos[pos]);
        if (onde === pos) break;
        await corpo.locator('.ord-item').nth(onde).locator('.ord-btn').first().click();
      }
    }
  } else if (ex.tipo === 'cacar') {
    const marcas = corpo.locator('.df-cacar input'), txt = ex.linhas.map(l => typeof l === 'string' ? l : l.pt), dif = txt.some(l => /^[+-]/.test(l) && !l.startsWith('--')), muda = txt.map((l, i) => [l, i]).filter(([l]) => dif ? /^[+-]/.test(l) : l.trim()).map(([, i]) => i);
    for (const i of certo ? ex.alvos : [muda.find(i => !ex.alvos.includes(i))]) await marcas.nth(muda.indexOf(i)).check();
  } else if (ex.tipo === 'maquinas') {
    const k = Math.floor(ex.fichas / ex.ps.length), melhor = ex.ps.indexOf(Math.max(...ex.ps));
    for (let i = 0; i < ex.fichas; i++) await corpo.locator('.mq button').nth(Math.min(ex.ps.length - 1, Math.floor(i / k))).click();
    await corpo.locator('.mq-final input').nth(certo ? melhor : (melhor + 1) % ex.ps.length).check();
  } else if (ex.tipo === 'jogar') {
    for (const a of certo ? caminho(ex) : Array(ex.mesa.max || 60).fill(3)) await corpo.locator(`.direcional .d${a}`).click();
  } else if (ex.tipo === 'politica') {
    const m = montarMesa({ mesa: ex.mesa }), pol = M.iterarValor(m, ex.gama ?? 0.95).pol;
    for (const [k, s] of m.estados.entries()) { if (ex.fixas?.includes(s)) continue; await corpo.locator('button.c-bt').nth(k).press(SETA[certo ? pol[s] : 0]); }
  } else if (ex.tipo === 'valores') {
    const { V } = respostasValores(ex); for (const [k, s] of [...ex.casas].sort((a, b) => a - b).entries()) await corpo.locator('input.c-campo').nth(k).fill((V[s] + (certo ? 0 : 1)).toFixed(2).replace('.', ','));
  } else if (ex.tipo === 'contas') {
    for (const [i, l] of ex.linhas.entries()) await corpo.locator('.contas input').nth(i).fill(String(certo ? l.v : l.v + 9).replace('.', ','));
  } else if (ex.tipo === 'preferir') {
    const certas = preferencias(ex); for (const [i] of ex.pares.entries()) await corpo.locator('fieldset.par').nth(i).locator('.gaveta-op').nth(certo ? certas[i] : 1 - certas[i]).click();
  } else if (ex.tipo === 'montar') {
    await corpo.locator('#mm-nome').fill('Mesa do teste'); const L = 'S.....', pecas = '#BR.SE';
    for (const [y, l] of MESA_TESTE.entries()) for (const [x, c] of [...l].entries()) if (!'.SE'.includes(c)) { await corpo.locator('.paleta .gaveta-op').nth(pecas.indexOf(c)).click(); await corpo.locator('button.c-bt').nth(y * L.length + x).click(); }
  } else if (ex.tipo === 'bancada') {
    // prevê, escolhe e roda cada configuração da solução, como uma pessoa
    if (ex.prever) { const pv = corpo.locator('.prever input').first(); if (await pv.isEnabled()) await corpo.locator('.prever input').nth(ex.prever.certa).check(); }
    for (const v of certo ? ex.solucao : ex.solucao.slice(0, 1)) {
      for (const [k, c] of ex.campos.entries()) if (v[c.id] !== undefined) await corpo.locator('.ms-campo:not(.prever)').nth(k).locator('input').nth(c.ops.findIndex(o => o.v === v[c.id])).check();
      await corpo.locator('.ms-soltar').click();
      await p.waitForFunction(() => { const b = document.querySelector('.foco-corpo .ms-soltar'); return b && !b.disabled && document.querySelector('.foco-corpo .ms-lado .visores'); }, null, { timeout: 60000 });
    }
  } else if (ex.tipo === 'codigo') {
    await corpo.locator('.ed-area').fill(tx(certo ? ex.solucao : ex.inicial, await p.evaluate(() => document.documentElement.lang === 'en' ? 'en' : 'pt')));
  } else if (ex.tipo === 'numero') {
    await corpo.locator('input.num-campo').fill(String(ex.resposta).replace('.', ','));
  } else throw new Error('tipo ' + ex.tipo);
}

// Pyodide: no CI vem do CDN; sem acesso ao CDN, PYODIDE=/pasta/do/pacote serve os mesmos arquivos do npm. cair: simula a internet fora.
export async function cdn(ctx, { cair = false } = {}) {
  const pasta = process.env.PYODIDE;
  if (!cair && !pasta) return;
  await ctx.route('https://cdn.jsdelivr.net/**', r => {
    const f = !cair && path.join(pasta, new URL(r.request().url()).pathname.split('/').pop());
    if (!f || !fs.existsSync(f)) return r.abort();
    const tipo = { js: 'text/javascript', mjs: 'text/javascript', wasm: 'application/wasm', json: 'application/json' }[f.split('.').pop()] || 'application/octet-stream';
    return r.fulfill({ path: f, contentType: tipo, headers: { 'access-control-allow-origin': '*' } });
  });
}

export const CHAVE = 'rat-rl:v1';
export const botao = (p, nome) => p.locator('.piso-botoes .btn', { hasText: nome });

// Joga uma missão inteira; devolve a página na tela de fim
export async function jogarMissao(p, base, id, { aoExercicio } = {}) {
  const mi = C.missoes[id];
  // começa do início da missão (sem retomar de onde parou) e recarrega a página
  await p.evaluate(([m, k]) => { try { const e = JSON.parse(localStorage.getItem(k)); if (e?.missoes?.[m]) { e.missoes[m].passo = 0; localStorage.setItem(k, JSON.stringify(e)); } } catch { /* nada */ } }, [id, CHAVE]).catch(() => {});
  await p.goto(`${base}?m=${id}#/missao/${id}`);
  await botao(p, 'Começar a missão').click();
  for (const [k, ex] of [...mi.etapas, mi.transf].entries()) {
    await p.locator('.foco-corpo h1').waitFor();
    if (aoExercicio) await aoExercicio(ex, k);
    await responder(p, ex);
    await botao(p, 'Verificar').click();
    await p.locator('.retorno.ok').waitFor({ timeout: 60000 }).catch(async () => {
      throw new Error(`${id} exercício ${k + 1} (${ex.tipo}) não ficou certo: ${await p.locator('.retorno').textContent().catch(() => '')}`);
    });
    await botao(p, 'Seguir').click();
  }
  await botao(p, 'Anotar e concluir').click();
  await p.locator('.fim').waitFor();
}

export async function fazerProjeto(p, base) {
  await p.goto(`${base}#/projeto`);
  await botao(p, 'Começar').click();
  for (const d of C.projeto.decisoes) {
    await p.locator('.foco-corpo h1').waitFor();
    const tema = await p.locator('.foco-corpo .kicker').first().textContent();
    if (d.lab) {
      await responder(p, { ...d.lab, enunciado: d.enunciado });
      await botao(p, 'Registrar').click();
      await p.waitForFunction(t => document.querySelector('.foco-corpo .kicker')?.textContent !== t, tema, { timeout: 60000 });
      continue;
    }
    const melhor = d.opcoes.reduce((m, o, i) => o.pontos > d.opcoes[m].pontos ? i : m, 0);
    await p.locator('.foco-corpo .fichas label').nth(melhor).click();
    await botao(p, 'Registrar').click();
  }
  await p.locator('.parecer').waitFor();
}
