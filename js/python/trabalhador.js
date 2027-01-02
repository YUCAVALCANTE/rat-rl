// Rat.rl: roda o Python (Pyodide) fora da página. Um laço infinito não trava a tela: o jogo encerra este worker e abre outro.
// O Pyodide vem do jsDelivr, só quando a pessoa abre o primeiro exercício de código.
// O código da pessoa não alcança a rede nem a página: o módulo "js" do Python recebe um objeto quase vazio.
const BASE = 'https://cdn.jsdelivr.net/pyodide/v314.0.8/full/';
let pronto = null, rodar = null, py = null;
const tem = new Set();

async function iniciar() {
  const { loadPyodide } = await import(BASE + 'pyodide.mjs'); // o Pyodide 314 só roda em worker de módulo
  py = await loadPyodide({ indexURL: BASE, jsglobals: { setTimeout: (...a) => setTimeout(...a), clearTimeout: n => clearTimeout(n), Object } });
  const r = await fetch(new URL('preludio.py', self.location.href));
  if (!r.ok) throw new Error(`preludio: ${r.status}`);
  const ns = py.globals.get('dict')();
  ns.set('__name__', 'preludio');
  py.runPython(await r.text(), { globals: ns });
  rodar = ns.get('rodar');
}
async function pacotes(ps = []) {
  const f = ps.filter(p => !tem.has(p)); if (!f.length) return;
  await py.loadPackage(f);
  f.forEach(p => tem.add(p));
}

self.onmessage = async e => {
  const { id, tipo, pedido } = e.data;
  try {
    await (pronto = pronto || iniciar());
    await pacotes(pedido?.pacotes);
    if (tipo === 'preparar') { self.postMessage({ id, fim: true }); return; }
    self.postMessage({ id, fase: 'rodando' });
    self.postMessage({ id, fim: true, r: JSON.parse(rodar(JSON.stringify(pedido))) });
  } catch (err) {
    self.postMessage({ id, fim: true, falha: String(err?.message || err).slice(0, 300) });
  }
};
