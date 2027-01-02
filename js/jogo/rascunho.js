// Rat.rl: rascunhos que só interessam a este aparelho: os passos já registrados do projeto final e o código ainda sem verificar.
// Cada rascunho leva a conta e a data da última limpeza: se a pessoa troca de conta ou apaga o progresso, o rascunho velho não volta.
import { estado } from './estado.js';
const CHAVE = 'rat-rl:rascunho';
const marca = () => `${estado().dono || ''}|${estado().limpo || 0}|${estado().zero || 0}`;
function tudo() { try { const r = JSON.parse(localStorage.getItem(CHAVE)); return r && r.marca === marca() ? r : { marca: marca() }; } catch { return { marca: marca() }; } }
function gravar(r) { try { localStorage.setItem(CHAVE, JSON.stringify(r)); } catch { /* sem armazenamento */ } }
export const lerRascunho = id => tudo()[id] ?? null;
export function guardarRascunho(id, v) { const r = tudo(); if (v == null) delete r[id]; else r[id] = v; gravar(r); }
