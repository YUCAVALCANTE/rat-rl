// Rat.rl: conversa com o Python que roda no worker (js/python/trabalhador.js).
// preparar() adianta o download; rodar(pedido) devolve { ok, casos, saida } ou { semPython } se ele não abriu.
import { trabalhando } from './espera.js';
let W = null, n = 0;
const espera = new Map();
export const TEMPO = 8000; // conta só depois de começar a rodar; o download não entra.

function desligar() { W?.terminate(); W = null; espera.forEach(p => clearTimeout(p.t)); espera.clear(); }
function trabalhador() {
  if (W) return W;
  W = new Worker(new URL('../python/trabalhador.js', import.meta.url), { type: 'module' });
  W.onmessage = e => {
    const p = espera.get(e.data.id);
    if (!p) return;
    if (e.data.fase === 'rodando') {
      p.aoRodar?.(); p.rodando = true;
      // o tempo acabou: quem estava na fila atrás do laço infinito é pedido de novo, num Python novo
      p.t = setTimeout(() => { espera.delete(e.data.id); const fila = [...espera.values()]; desligar(); p.ok({ ok: false, erro: { tipo: 'Tempo' }, saida: '' }); fila.forEach(mandar); }, TEMPO);
      return;
    }
    clearTimeout(p.t); espera.delete(e.data.id);
    // se o Python não abriu, a próxima tentativa começa com um worker novo
    if (e.data.falha) { const outros = [...espera.values()]; desligar(); outros.forEach(o => o.ok({ semPython: e.data.falha })); }
    p.ok(e.data.falha ? { semPython: e.data.falha } : e.data.r || {});
  };
  W.onerror = e => { e.preventDefault?.(); const ps = [...espera.values()]; desligar(); ps.forEach(p => p.ok({ semPython: e.message || 'worker' })); };
  return W;
}
function mandar({ ok, aoRodar, tipo, pedido }) {
  const id = ++n;
  espera.set(id, { ok, aoRodar, tipo, pedido });
  try { trabalhador().postMessage({ id, tipo, pedido }); } catch (e) { espera.delete(id); ok({ semPython: String(e) }); }
}
const pedir = (tipo, pedido, aoRodar) => new Promise(ok => mandar({ ok, aoRodar, tipo, pedido }));
/** a pessoa desistiu de esperar o download: vale como “o Python não abriu”, e não como erro dela */
export function desistir() { const ps = [...espera.values()]; desligar(); ps.forEach(p => p.ok({ semPython: 'demora' })); }
// a pessoa mandou parar: encerra o worker e responde a quem esperava
export function parar() { const ps = [...espera.values()]; desligar(); ps.forEach(p => p.ok({ ok: false, erro: { tipo: 'Parado' }, saida: '' })); }
// a pessoa saiu da tela com o código rodando: o laço não fica preso atrás do próximo exercício
export const soltar = () => { if ([...espera.values()].some(p => p.rodando)) parar(); };
export const preparar = (pacotes = []) => pedir('preparar', { pacotes });
export const rodar = (pedido, aoRodar) => trabalhando(pedir('rodar', pedido, aoRodar));
