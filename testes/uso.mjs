// O que a pessoa faz fora do roteiro: recomeçar um exercício, clicar duas vezes, abrir endereço trancado, trocar de idioma com código pela metade,
// navegador que não guarda nada, janela aberta com o botão Voltar, prêmio do projeto diferente de zero.
// Uso: node testes/uso.mjs http://localhost:8765/   (servidor na raiz do repositório)
import { createRequire } from 'module'; import { C, CHAVE } from './ajudante.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = (process.argv[2] || 'http://localhost:8765/').replace(/\/?$/, '/'); let oks = 0, falhas = 0;
const ok = (c, m) => { if (c) oks++; else { falhas++; console.log('  FALHOU:', m); } }, b = await chromium.launch();
async function pagina(feitas, { lang = 'pt', passo = {}, antes } = {}) {
  const c = await b.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce', serviceWorkers: 'block', acceptDownloads: true }), p = await c.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', e => ok(false, `erro na página: ${e.message}`));
  if (antes) await c.addInitScript(antes);
  const missoes = Object.fromEntries(feitas.map(i => [i, { etapas: {}, transf: null, concluida: true, concluidaEm: 1, passo: 0, previsoes: {}, erros: [] }])); for (const [i, n] of Object.entries(passo)) missoes[i] = { ...(missoes[i] || { etapas: {}, previsoes: {}, erros: [] }), passo: n };
  if (!antes) await c.addInitScript(([k, v]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, v); }, [CHAVE, JSON.stringify({ v: 1, xp: 9, missoes })]);
  await p.goto(`${BASE}?lang=${lang}`); await p.locator('.entrada').waitFor(); return p;
}
const ir = async (p, h, lang = 'pt') => { await p.goto(`${BASE}?lang=${lang}&r=${Math.random()}${h}`); };
const bt = (p, t) => p.locator('.piso-botoes .btn', { hasText: t });

const testes = {
  async recomecar() {
    const p = await pagina([], { passo: { m01a: 1 } }); await ir(p, '#/missao/m01a');
    for (let i = 0; i < 20; i++) await p.locator('.mq button').first().click();
    await p.locator('.mq-final label').first().click(); await bt(p, 'Verificar').click(); await p.locator('.retorno.nao').waitFor(); await bt(p, 'Recomeçar').click();
    ok(await p.locator('.mq button').first().isEnabled(), 'máquinas: dá para recomeçar depois de errar');
    const q = await pagina(['m01a'], { passo: { m01b: 1 } }); await ir(q, '#/missao/m01b'); for (let i = 0; i < 20; i++) await q.locator('.direcional .d0').click();
    ok(/a bola ficou sem jogadas/.test(await q.locator('.jogar').textContent()), 'jogar: frase do fim'); await bt(q, 'Nova partida').click(); ok(await q.locator('.direcional .d1').isEnabled(), 'jogar: dá para começar outra partida');
  },
  async cliqueDuplo() {
    const p = await pagina(C.ordem, { passo: { m01a: 2 } }); await ir(p, '#/missao/m01a'); const ex = C.missoes.m01a.etapas[1];
    ok(ex.tipo === 'escolha', 'a etapa 2 da m01a é de escolha'); await p.locator('.fichas label').nth(ex.opcoes.findIndex(o => o.certa)).click(); await bt(p, 'Verificar').dblclick();
    ok(await p.locator('.retorno.ok').count() === 1, 'clique duplo em Verificar não pula a explicação');
    await p.waitForTimeout(120); ok((await p.locator('#anuncio').textContent()).length > 20, 'o retorno é anunciado ao leitor de tela');
  },
  async apagarDuplo() {
    const p = await pagina(['m01a']), feitas = () => p.evaluate(k => Object.keys(JSON.parse(localStorage.getItem(k)).missoes).length, CHAVE);
    await p.getByRole('button', { name: /Ajustes/ }).first().click(); await p.locator('.ajustes .perigo').dblclick(); await p.waitForTimeout(150);
    ok(await feitas() === 1, 'clique duplo em apagar não apaga o progresso'); const q = p.locator('.aj-apagar');
    if (!await q.count()) await p.locator('.ajustes .perigo').click(); await q.getByRole('button', { name: 'Apagar tudo' }).click(); await p.waitForTimeout(150); ok(await feitas() === 0, 'confirmar apaga');
  },
  async marcaSemChute() {
    for (const [erros, quer] of [[1, 3], [3, 2]]) {
      const p = await pagina(C.ordem, { passo: { m01a: 2 } }); await ir(p, '#/missao/m01a');
      const d = await p.evaluate(async ([C, erros]) => { const E = await import('./js/jogo/estado.js'), P = await import('./js/jogo/progresso.js'), n = C.missoes.m01a.etapas.length;
        for (let i = 0; i < n; i++) E.registrarEtapa('m01a', i, { erro: i ? 0 : erros }); E.registrarEtapa('m01a', 0, { transf: true }); E.concluirMissao('m01a'); return P.dominio(C, 'm01a'); }, [{ missoes: { m01a: C.missoes.m01a } }, erros]);
      ok(d === quer, `${erros} erro(s) em pergunta dá marca ${d}, esperado ${quer}`);
    }
  },
  async solucaoNoPython() {
    const i = C.ordem.find(x => C.missoes[x].etapas.some(e => e.tipo === 'codigo')), ex = C.missoes[i].etapas.find(e => e.tipo === 'codigo'), k = C.missoes[i].etapas.indexOf(ex) + 1;
    const p = await pagina(C.ordem, { passo: { [i]: k } }); await ir(p, `#/missao/${i}`);
    for (let j = 0; j <= ex.pistas.length; j++) await p.locator('.piso-botoes .btn').first().click();
    await p.getByRole('button', { name: 'Copiar para o editor' }).click(); ok(await p.locator('.ed-area').inputValue() === ex.solucao.pt, 'quem trava no Python leva a solução para o editor');
  },
  async enderecos() {
    const p = await pagina([]); const n = await p.evaluate(() => history.length);
    for (const [h, r] of [['#/mundo/5', /coberta/], ['#/missao/m05b', /fechada/], ['#/missao/xyz', /nenhuma missão/], ['#/mundo/99', /nenhuma máquina/], ['#/missao/constructor', /nenhuma missão/]]) { await p.evaluate(x => { location.hash = x; }, h); await p.locator('.aviso-pano', { hasText: r }).waitFor().then(() => ok(true), () => ok(false, `${h} explica por que voltou`)); }
    await p.goBack(); ok(await p.evaluate(() => history.length) <= n + 5, 'o endereço trancado não entra duas vezes no histórico');
    const q = await pagina(C.ordem, { passo: { m01a: 'x', m01b: -3, m01c: 1.5 } }); for (const i of ['m01a', 'm01b', 'm01c']) { await ir(q, `#/missao/${i}`); ok(!/NaN/.test(await q.locator('.foco-topo').textContent()) && await q.locator('.foco-corpo h1').count() === 1, `passo estragado em ${i} abre do começo`); }
  },
  async idioma() {
    const i = C.ordem.find(x => C.missoes[x].etapas.some(e => e.tipo === 'codigo')), k = C.missoes[i].etapas.findIndex(e => e.tipo === 'codigo') + 1, p = await pagina(C.ordem, { passo: { [i]: k } });
    await ir(p, `#/missao/${i}`); await p.locator('.ed-area').fill('def jogar(): pass'); await ir(p, `#/missao/${i}`, 'en');
    ok(!/def jogar/.test(await p.locator('.ed-area').inputValue()), 'o rascunho em português não aparece em inglês'); await ir(p, `#/missao/${i}`); ok(/def jogar\(\): pass/.test(await p.locator('.ed-area').inputValue()), 'e continua guardado em português');
  },
  async semGuardar() {
    const p = await pagina([], { antes: () => { Storage.prototype.setItem = () => { throw new DOMException('cheio', 'QuotaExceededError'); }; } });
    ok(await p.locator('.sem-guardar').isVisible(), 'navegador que não guarda: a pessoa é avisada');
  },
  async negativo() { // o teclado decimal do iPhone não tem o sinal de menos
    const p = await pagina(C.ordem), neg = e => [e.resposta, ...(e.linhas || []).map(l => l.v)].some(v => v < 0);
    for (const id of C.ordem) for (const [k, e] of [...C.missoes[id].etapas, C.missoes[id].transf].entries()) if (['contas', 'numero'].includes(e.tipo) && neg(e)) { await p.evaluate(([c, i, n]) => { const g = JSON.parse(localStorage.getItem(c)); g.missoes[i].passo = n; localStorage.setItem(c, JSON.stringify(g)); }, [CHAVE, id, k + 1]); await ir(p, `#/missao/${id}`); ok(await p.locator('.num-campo').first().getAttribute('inputmode') === null, `${id}, etapa ${k + 1}: dá para digitar número negativo no celular`); await p.locator('.rever summary').click(); ok(await p.locator('.rever p').first().isVisible(), `${id}: dá para rever a ideia`); }
  },
  async janela() {
    const p = await pagina(C.ordem); await p.evaluate(() => { location.hash = '#/diario'; }); await p.locator('.regra-mundo').first().waitFor(); await p.locator('.topo-acoes > .botao-icone').first().click(); await p.locator('dialog.ajustes').waitFor(); await p.goBack(); await p.locator('.entrada').waitFor();
    ok(await p.locator('dialog.ajustes').count() === 0, 'o botão Voltar fecha os ajustes');
  },
  async oficina() {
    const p = await pagina(C.ordem); await ir(p, '#/oficina'); const o = p.locator('.of-mesa').first(), roda = async () => { await o.locator('.ms-soltar').click(); await o.locator('.ms-lado .visores').waitFor(); await p.waitForFunction(() => !document.querySelector('.ms-soltar').disabled); };
    await roda(); await o.locator('.of-aba').nth(2).click(); await roda(); ok(await o.locator('.bc-tab tbody tr').count() === 2, 'oficina: a mesma configuração em duas mesas dá duas linhas');
  },
  async cartao() {
    const mapa = ['S.#...', '..#.B.', '....#.', '.R..#.', '.....E'], ver = async pB => { const p = await pagina([...C.ordem, 'projeto-final']); await p.evaluate(([m, pB]) => localStorage.setItem('rat-rl:rascunho', JSON.stringify({ marca: '|0|0', 'minha-mesa': { mapa: m, nome: 'Teste', pB } })), [mapa, pB]); await ir(p, '#/projeto'); await bt(p, 'Ver a minha mesa').click(); return p.locator('.folha-final').textContent(); };
    const [z, d] = await Promise.all([ver(0), ver(2)]); ok(/foi para zero/.test(z), 'cartão: prêmio zerado'); ok(/caiu para \+2/.test(d) && !/foi para zero/.test(d), 'cartão: diz o prêmio que a pessoa escolheu');
  },
  async certificado() {
    const p = await pagina([...C.ordem, 'projeto-final'], {}); await p.evaluate(() => { window.print = () => { window.imprimiu = 1; }; }); await p.evaluate(() => { location.hash = '#/certificado'; }); await p.locator('#cert-nome').waitFor();
    const imp = p.locator('button', { hasText: 'Imprimir' }); await imp.click(); ok(!await p.evaluate(() => window.imprimiu) && /Escreva/.test(await p.locator('.cert-sem-nome').textContent()), 'sem nome, não imprime e diz por quê');
    await p.locator('#cert-nome').fill('Ana'); await imp.click(); ok(await p.evaluate(() => window.imprimiu) === 1, 'com nome, imprime');
  },
};
const so = process.argv[3]; await Promise.all(Object.entries(testes).filter(([n]) => !so || n === so).map(([n, f]) => f().catch(e => ok(false, `${n}: ${e.message.split('\n')[0]}`))));
await b.close(); console.log(`uso: ${oks} verificações certas, ${falhas} falhas`); process.exit(falhas ? 1 : 0);
