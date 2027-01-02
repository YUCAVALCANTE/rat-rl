// Nada pode sair do tampo nem empurrar a página para o lado, e a mesa em que a pessoa joga precisa ter largura para o dedo.
// Passa por todas as etapas das 36 missões em celular estreito (360 px, em inglês, que tem palavras maiores) e comum (390 px, em português).
// Uso: node testes/largura.mjs http://localhost:8765/   (servidor na raiz do repositório)
import { createRequire } from 'module'; import { C, CHAVE } from './ajudante.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = (process.argv[2] || 'http://localhost:8765/').replace(/\/?$/, '/'); let telas = 0, falhas = 0;
const b = await chromium.launch();

async function passar(largura, lang) {
  const c = await b.newContext({ viewport: { width: largura, height: 800 }, reducedMotion: 'reduce', serviceWorkers: 'block' }), p = await c.newPage(); let n = 0;
  await p.goto(`${BASE}?lang=${lang}`);
  for (const id of C.ordem) for (const k of [...C.missoes[id].etapas, C.missoes[id].transf].keys()) {
    await p.evaluate(([chave, ids, id, k]) => {
      const missoes = Object.fromEntries(ids.map(i => [i, { etapas: { 0: { pista: 0 } }, transf: null, concluida: true, concluidaEm: 1, passo: 0, previsoes: {}, erros: [] }]));
      missoes[id].passo = k; localStorage.setItem(chave, JSON.stringify({ v: 1, xp: 9, missoes }));
    }, [CHAVE, C.ordem, id, k + 1]);
    await p.goto(`${BASE}?lang=${lang}&r=${++n}#/missao/${id}`); await p.locator('.foco-corpo h1').waitFor(); await p.waitForTimeout(40);
    const ruins = await p.evaluate(() => {
      const r = [], t = document.querySelector('.tampo'), larg = e => e.getBoundingClientRect();
      if (document.documentElement.scrollWidth > innerWidth) r.push('a página rola para o lado');
      if (!t) return r;
      for (const e of t.querySelectorAll('*')) { const x = larg(e), q = larg(t); if (x.width > 1 && !e.closest('.visualmente-oculto, .tab-rolagem') && (x.right > q.right + 1 || x.left < q.left - 1)) r.push(`fora do tampo: ${e.className || e.tagName}`); }
      const m = t.querySelector('.mesa-rl:not(.pf-filme)'); if (m && larg(m).width < 200) r.push(`mesa com ${Math.round(larg(m).width)} px`);
      return r.slice(0, 4);
    });
    telas++; if (ruins.length) { falhas++; console.log(`  FALHOU: ${id}, etapa ${k + 1}, ${largura} px: ${ruins.join('; ')}`); }
  }
  await c.close();
}
await Promise.all([passar(360, 'en'), passar(390, 'pt')]); await b.close();
console.log(`${telas} telas conferidas, ${falhas} com falha`); process.exit(falhas ? 1 : 0);
