// O aluno teimoso: sai do projeto no meio e volta, erra mesas, contas e bancadas,
// erra o Python de várias formas, digita número torto, larga o código sem verificar e abre endereço que não existe.
// Uso: node testes/teimoso.mjs http://localhost:8765/
import { createRequire } from 'module';
import { C, CHAVE, responder, botao, cdn } from './ajudante.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = (process.argv[2] || 'http://localhost:8765/').replace(/\/?$/, '/');
let falhas = 0, oks = 0;
const ok = (c, m) => { if (c) oks++; else { falhas++; console.log('  FALHOU:', m); } };
const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, locale: 'pt-BR' });
await cdn(ctx);
const feita = { etapas: {}, transf: null, concluida: true, concluidaEm: Date.now(), passo: 0, previsoes: {}, erros: [] };
await ctx.addInitScript(([k, e]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify(e)); }, [CHAVE, { v: 1, xp: 900, missoes: Object.fromEntries(C.ordem.map(i => [i, feita])) }]);
const p = await ctx.newPage(); p.setDefaultTimeout(10000);
const erros = []; p.on('pageerror', e => erros.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_/.test(m.text())) erros.push(m.text()); });
let n = 0;
async function abrir(id, i) {
  await p.goto(`${BASE}?n=${n++}#/`); await p.locator('.entrada h1').waitFor();
  await p.evaluate(([k, id, i]) => { const e = JSON.parse(localStorage.getItem(k)); e.missoes[id].passo = i + 1; localStorage.setItem(k, JSON.stringify(e)); }, [CHAVE, id, i]);
  await p.goto(`${BASE}?n=${n++}#/missao/${id}`); await p.locator('.foco-corpo h1').waitFor();
  const m = C.missoes[id]; return [...m.etapas, m.transf][i];
}
const ver = async () => { await botao(p, 'Verificar').click(); await p.waitForFunction(() => { const r = document.querySelector('.retorno:not([hidden])'); return r && r.textContent; }, null, { timeout: 60000 }); await p.waitForTimeout(150); return p.locator('.retorno').evaluate(e => `${e.className} ${e.textContent}`); };

// projeto final: sair no meio guarda os passos
const P = C.projeto, passo = () => p.locator('.foco-corpo .kicker').first().textContent();
async function registrar(k, pior) {
  const d = P.decisoes[k], antes = await passo();
  if (d.lab) await responder(p, { ...d.lab, enunciado: d.enunciado }, !pior);
  else await p.locator('.foco-corpo .fichas label').nth(d.opcoes.reduce((m, o, i) => (pior ? o.pontos < d.opcoes[m].pontos : o.pontos > d.opcoes[m].pontos) ? i : m, 0)).click();
  await botao(p, 'Registrar').click(); await p.waitForFunction(t => document.querySelector('.foco-corpo .kicker')?.textContent !== t || document.querySelector('.parecer'), antes, { timeout: 60000 });
}
await p.goto(`${BASE}#/projeto`); await botao(p, 'Começar').click();
for (let k = 0; k < 3; k++) await registrar(k);
const quarto = await passo();
await p.goto(`${BASE}?n=${n++}#/projeto`);
await botao(p, 'Continuar do passo 4').click(); ok(await passo() === quarto, 'o projeto continua do passo em que parou');
for (let k = 3; k < P.decisoes.length; k++) await registrar(k);
await p.locator('.parecer').waitFor(); ok(/está aberta/.test(await p.locator('.foco-corpo h1').textContent()), 'projeto retomado é aprovado');
ok(await p.locator('.foco-corpo', { hasText: 'Selo novo' }).count() === 1, 'a aprovação mostra o selo novo');
await botao(p, 'Pendurar o cartão').click(); await p.locator('.folha-final').waitFor(); const cartao = await p.locator('.folha-final').textContent(); ok(/Mesa do teste/.test(cartao) && /100/.test(cartao) && !/[{}[\]]|NaN|undefined/.test(cartao), 'o cartão sai com o nome e os números da mesa'); ok(await p.locator('.despedida .fala').count() === 4, 'os quatro se despedem');
await p.goto(`${BASE}?n=${n++}#/projeto`); await p.locator('.piso-botoes .btn').first().waitFor(); ok(await botao(p, 'Ver a minha mesa').count() === 1, 'aprovado, dá para voltar ao cartão'); ok(await botao(p, 'Continuar').count() === 0, 'refazer começa do zero'); await botao(p, 'Começar').click();
for (let k = 0; k < P.decisoes.length; k++) await registrar(k, true);
await p.locator('.parecer').waitFor(); ok(await p.locator('.foco-corpo', { hasText: 'Selo novo' }).count() === 0, 'refazer mal não anuncia selo de novo');
await p.goto(`${BASE}?n=${n++}#/projeto`); await botao(p, 'Começar de novo').click(); for (let k = 0; k < P.decisoes.length; k++) await registrar(k, k === 6);
await p.locator('.parecer').waitFor(); ok(/Quase/.test(await p.locator('.foco-corpo h1').textContent()), 'um essencial errado reprova'); await botao(p, 'Refazer só o passo 7').click(); await registrar(6); await p.locator('.parecer').waitFor(); ok(/está aberta/.test(await p.locator('.foco-corpo h1').textContent()), 'refazer só o passo errado aprova');

// mesa: perder a partida, recomeçar e ganhar
const jg = await abrir('m01b', 0); await responder(p, jg, false); ok(!/retorno ok/.test(await ver()), 'partida perdida não passa');
await p.goto(`${BASE}?n=${n++}#/`); await abrir('m01b', 0); await responder(p, jg); ok(/retorno ok/.test(await ver()), 'e a partida certa passa');
// contas: letra, campo vazio e conta errada recebem retorno; a vírgula e o ponto valem
const ct = await abrir('m02b', 0), cts = p.locator('.contas input');
ok(/aviso/.test(await ver()), 'contas vazias avisam'); for (let i = 0; i < ct.linhas.length; i++) await cts.nth(i).fill('abc'); ok(/aviso/.test(await ver()), 'letra no lugar de número avisa');
await responder(p, ct, false); ok(/retorno nao/.test(await ver()), 'conta errada diz que errou'); for (const [i, l] of ct.linhas.entries()) await cts.nth(i).fill(String(l.v)); ok(/retorno ok/.test(await ver()), 'com ponto também vale');
// bancada: uma rodada só não cumpre o pedido
const bc = await abrir('m02c', 0); ok(/aviso/.test(await ver()), 'bancada sem rodar avisa'); await responder(p, bc, false); ok(!/retorno ok/.test(await ver()), 'bancada com a primeira configuração não passa');

// bancada: a configuração final tem de atender ao pedido
for (const [id, i] of C.ordem.flatMap(id => [...C.missoes[id].etapas, C.missoes[id].transf].map((e, i) => [id, i, e])).filter(([, , e]) => e.metas?.some(m => m.com)).map(([id, i]) => [id, i])) {
  const ex = await abrir(id, i), m = ex.metas.find(m => m.com), [k, vs] = Object.entries(m.com)[0], outra = ex.campos.find(c => c.id === k).ops.find(o => !vs.includes(o.v)).v;
  await responder(p, { ...ex, solucao: [...ex.solucao, { ...ex.solucao.at(-1), [k]: outra }] }); ok(!/retorno ok/.test(await ver()), `${id}: terminar em ${k}=${outra} não passa`);
}

// Python
await abrir('m01c', 0); const ed = p.locator('.ed-area'), ini = await ed.inputValue(), def = ini.match(/def .*:/)[0];
for (const [c, r] of [['    import re\n    return re.findall("[", "a")', /não conseguiu ler este padrão/], ['    return input()', /não há teclado/], ['    import panda', /não está instalado/], ['    exit()', /pediu para sair/], ['    x = x + 1\n    return x', /antes de receber um valor/]]) {
  await ed.fill(`${def}\n${c}\n`); const t = await ver(); ok(r.test(t) || r.test(await p.locator('.foco-corpo').textContent()), `explica em português: ${c.trim().split('\n').at(-1)}`);
}
await abrir('m01c', 0); ok(/x = x \+ 1/.test(await ed.inputValue()), 'o código sem verificar volta ao reabrir');
await responder(p, C.missoes.m01c.etapas[0]); ok(/retorno ok/.test(await ver()), 'e a solução passa'); await abrir('m01c', 0); ok(await ed.inputValue() === ini, 'depois de acertar, o rascunho some');

// endereço que não existe no "Já sei um pouco"
for (const a of ['9', '5', 'x']) { await p.goto(`${BASE}?n=${n++}#/diagnostico/${a}`); await p.locator('main h1, .foco-corpo h1').first().waitFor(); ok((await p.locator('body').innerText()).length > 200, `diagnostico/${a} não fica vazio`); }

ok(!erros.length, `erros no console: ${erros.slice(0, 3).join(' | ')}`);
await b.close(); console.log(`${oks} verificações passaram, ${falhas} falharam.`); process.exit(falhas ? 1 : 0);
