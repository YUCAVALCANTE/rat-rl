// Rat.rl: os tipos de exercício. Cada um monta a sua área e sabe conferir a própria resposta.
//   escolha     uma opção certa entre três ou quatro (rádio nativo, com o porquê de cada opção)
//   multipla    marcar todas as opções que valem (caixas de marcar)
//   classificar pôr cada item num grupo (um grupo de rádios por item)
//   ordenar     pôr em ordem com Subir e Descer (etapas de um processo)
//   numero      calcular um valor
//   bancada, cacar e codigo têm arquivo próprio, e os que se joga com as mãos (maquinas, jogar, politica…) ficam em js/jogo/mesas.js
// Contextos (antes das opções): código, saída, tabela, mesa e nota.
import { t, tx, L } from './i18n.js';
import { h, rico, numeroBR } from './ui.js';
import { cacar, codigo, quadroSaida, quadroCodigo } from './quadros.js';
import { maquinas, jogar, politica, valores, contas, preferir, contextoMesa } from './mesas.js';
import { bancada } from './bancada.js';
import { montar } from './montar.js';

// nome do grupo em caixa baixa e sem parêntese: “Projeto (temporário, resultado único)” vira “Projeto: temporário, resultado único”
const nomeGrupo = c => tx(c.nome).replace(/^(.+?)\s*\((.+)\)\s*$/, '$1: $2');
const limpo = x => x.replace(/[`*]/g, ''), curtoGrupo = c => limpo(tx(c.nome)).replace(/\s*[(:].*$/, '');
// hífen invisível nas palavras compridas: no celular estreito o nome da canaleta dobra em vez de estourar
const dobra = x => x.replace(/(\p{L}{5,})(ment|pensa|iente|nado|vised|pected)(?!\p{L})/giu, '$1\u00AD$2');

let serie = 0;
const novoId = p => `${p}-${++serie}`;

// ---------- contextos ----------
export function contexto(c) {
  if (c.tipo === 'codigo') return quadroCodigo(c);
  if (c.tipo === 'saida') return quadroSaida(c.texto, c.titulo);
  if (c.tipo === 'tabela') return tabela(c.colunas, c.linhas, c.legenda);
  if (c.tipo === 'mesa') return contextoMesa(c);
  if (c.tipo === 'nota') return h('div', { class: 'nota-papel' }, c.titulo ? h('p', { class: 'nota-tit' }, tx(c.titulo)) : null, rico(c.texto));
  return null;
}

function tabela(colunas, linhas, legenda, marcar) {
  return h('div', { class: 'tab-rolagem', tabindex: '0', role: 'region', 'aria-label': tx(legenda) || L('Tabela', 'Table') },
    h('table', { class: 'tab-papel' },
      legenda ? h('caption', {}, tx(legenda)) : null,
      h('thead', {}, h('tr', {}, colunas.map(c => h('th', { scope: 'col' }, tx(c))))),
      h('tbody', {}, linhas.map((l, i) => {
        const tr = h('tr', {}, l.map(v => v === '' || v == null
          ? h('td', { class: 'vazio' }, h('span', { 'aria-hidden': 'true' }, '—'), h('span', { class: 'visualmente-oculto' }, L('vazio', 'empty')))
          : h('td', { class: typeof v === 'number' ? 'num' : null }, typeof v === 'number' ? numeroBR(v) : tx(v))));
        if (marcar) marcar(tr, i);
        return tr;
      }))));
}

// ---------- fichas (rádio e caixa) ----------
function fichas(tipo, opcoes, nome, rotulo) {
  const lista = h('div', { class: 'fichas', role: tipo === 'radio' ? 'radiogroup' : 'group', 'aria-label': rotulo });
  const inputs = opcoes.map((o, i) => {
    const id = novoId('op');
    const inp = h('input', { type: tipo, id, name: nome, value: String(i), class: 'visualmente-oculto' });
    lista.append(h('label', { class: `ficha ficha-${tipo}`, for: id }, inp, h('span', { class: 'l', 'aria-hidden': 'true' }, 'ABCDEFG'[i]), rico(o.texto, 'span', { class: 'ft' }), h('span', { class: 'marc', 'aria-hidden': 'true' })));
    return inp;
  });
  // a marcação só vira certa (✓) ou errada (✕) depois de verificar; mexeu de novo, volta a ser só marcada
  lista.addEventListener('change', () => limparVeredito(lista));
  return { lista, inputs };
}
const fichaDe = inp => inp.closest('.ficha');
function limparVeredito(lista) { lista.querySelectorAll('.ficha').forEach(f => f.classList.remove('certa', 'errada')); }

// ---------- tipos ----------
const TIPOS = {
  escolha(ex) {
    const { lista, inputs } = fichas('radio', ex.opcoes, novoId('esc'), tx(ex.enunciado).replace(/`|\*/g, ''));
    return {
      el: lista, focar: () => inputs[0],
      conferir() {
        const i = inputs.findIndex(x => x.checked);
        if (i < 0) return { vazio: t('escolhaUma') };
        const o = ex.opcoes[i];
        limparVeredito(lista); fichaDe(inputs[i]).classList.add(o.certa ? 'certa' : 'errada');
        return { ok: !!o.certa, porque: o.porque, detalhe: `opcao ${'ABCDEFG'[i]}` };
      },
      travar() { inputs.forEach(x => { x.disabled = true; }); },
    };
  },
  multipla(ex) {
    const { lista, inputs } = fichas('checkbox', ex.opcoes, novoId('mul'), tx(ex.enunciado).replace(/`|\*/g, ''));
    return {
      el: h('div', {}, h('p', { class: 'instrucao' }, L('Marque todas as que valem.', 'Mark every one that applies.')), lista), focar: () => inputs[0],
      conferir() {
        const marc = inputs.map(x => x.checked);
        if (!marc.some(Boolean)) return { vazio: t('escolhaAlgo') };
        const faltam = ex.opcoes.filter((o, i) => o.certa && !marc[i]).length;
        const sobram = ex.opcoes.filter((o, i) => !o.certa && marc[i]).length;
        limparVeredito(lista);
        if (!faltam && !sobram) { inputs.forEach(x => { if (x.checked) fichaDe(x).classList.add('certa'); }); return { ok: true }; }
        inputs.forEach((x, i) => { if (x.checked && !ex.opcoes[i].certa) fichaDe(x).classList.add('errada'); });
        const msg = [faltam ? L(`Falta marcar ${faltam}.`, `${faltam} still unmarked.`) : '', sobram ? L(`${sobram} marcada${sobram > 1 ? 's' : ''} não vale${sobram > 1 ? 'm' : ''}.`, `${sobram} marked one${sobram > 1 ? 's don\'t' : ' doesn\'t'} apply.`) : ''].join(' ').trim();
        return { ok: false, quase: faltam + sobram === 1, msg, detalhe: `faltam ${faltam} sobram ${sobram}` };
      },
      travar() { inputs.forEach(x => { x.disabled = true; }); },
    };
  },
  classificar(ex) {
    const grupos = ex.itens.map((it, i) => {
      const nome = novoId('cl');
      const radios = ex.categorias.map(c => {
        const id = novoId('cat');
        const r = h('input', { type: 'radio', name: nome, id, value: c.id, class: 'visualmente-oculto' });
        // o nome inteiro é o rótulo; no celular, debaixo de cada buraco aparece o nome curto
        return { r, lab: h('label', { class: 'gaveta-op', for: id }, r, h('span', { class: 'buraco', 'aria-hidden': 'true' }), h('span', { class: 'visualmente-oculto' }, limpo(nomeGrupo(c))), h('span', { class: 'bc-nome', 'aria-hidden': 'true' }, dobra(curtoGrupo(c)))) };
      });
      const fs = h('fieldset', { class: 'item-cl' }, h('legend', {}, rico(it.texto, 'span')), h('div', { class: 'gavetas-op' }, radios.map(x => x.lab)));
      return { fs, radios, it };
    });
    // as canaletas da mesa: uma por grupo, com o nome no alto; em cada linha, a bola cai no buraco escolhido
    const el = h('div', { class: 'classificar tampo' }, h('div', { class: 'canaletas', 'aria-hidden': 'true' }, h('span', { class: 'cn-vazia' }, L('Ponha cada bola na canaleta certa', 'Put each ball in the right lane')), ex.categorias.map(c => h('b', {}, rico(nomeGrupo(c), 'span')))), grupos.map(g => g.fs));
    el.style.setProperty('--n', ex.categorias.length);
    el.addEventListener('change', e => { const f = e.target.closest('.item-cl'); f.classList.remove('errado', 'certo'); f.querySelector('.cl-aviso')?.remove(); });
    return {
      el, focar: () => grupos[0].radios[0].r,
      conferir() {
        const esc = grupos.map(g => g.radios.find(x => x.r.checked)?.r.value);
        if (esc.some(v => !v)) return { vazio: t('classifiqueTodos') };
        const erradas = grupos.filter((g, i) => esc[i] !== g.it.cat);
        // o item errado não fica só na cor: ganha o ✕ e o aviso escrito, e o retorno repete quais são
        grupos.forEach((g, i) => {
          const err = esc[i] !== g.it.cat;
          g.fs.classList.toggle('errado', err); g.fs.classList.toggle('certo', !err);
          g.fs.querySelector('.cl-aviso')?.remove();
          if (err) { const c = ex.categorias.find(k => k.id === esc[i]); g.fs.querySelector('legend').append(h('span', { class: 'cl-aviso' }, h('span', { 'aria-hidden': 'true' }, '✕ '), c ? L(`não é ${curtoGrupo(c).toLowerCase()}`, `not ${curtoGrupo(c).toLowerCase()}`) : L('classificação errada', 'wrong group'))); }
        });
        if (!erradas.length) return { ok: true };
        const nomes = erradas.map(g => `“${tx(g.it.texto).replace(/\*/g, '')}”`).join(erradas.length > 2 ? '; ' : L(' e ', ' and '));
        return { ok: false, quase: erradas.length === 1, msg: L(`${erradas.length > 1 ? `${erradas.length} itens estão com a classificação errada` : 'Um item está com a classificação errada'} (marcado${erradas.length > 1 ? 's' : ''} com ✕): ${nomes}.`, `${erradas.length > 1 ? `${erradas.length} items are` : 'One item is'} in the wrong group (marked with ✕): ${nomes}.`), detalhe: `erradas ${erradas.length}` };
      },
      travar() { grupos.forEach(g => { g.fs.classList.remove('errado'); g.fs.classList.add('certo'); g.fs.querySelector('.cl-aviso')?.remove(); g.radios.forEach(x => { x.r.disabled = true; }); }); },
    };
  },
  ordenar(ex) {
    // embaralha de um jeito fixo (sempre o mesmo para a mesma missão) e nunca deixa já na ordem certa
    const n = ex.itens.length;
    let semente = JSON.stringify(ex.itens).length + n * 7919;
    const sorte = () => { semente = (semente * 1103515245 + 12345) % 2147483648; return semente / 2147483648; };
    const ordem = ex.itens.map((_, i) => i);
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(sorte() * (i + 1)); [ordem[i], ordem[j]] = [ordem[j], ordem[i]]; }
    // e longe o bastante: pelo menos metade das trocas possíveis ainda por fazer
    const trocas = () => ordem.reduce((s, x, i) => s + ordem.slice(i + 1).filter(y => y < x).length, 0);
    if (trocas() < n * (n - 1) / 4) ordem.reverse();
    if (trocas() === n * (n - 1) / 2) ordem.push(ordem.shift());
    const lista = h('ol', { class: 'ordenar' });
    let travado = false;
    const pintar = (foco) => {
      lista.replaceChildren(...ordem.map((idx, pos) => {
        const cima = h('button', { type: 'button', class: 'ord-btn', disabled: pos === 0 || travado, 'aria-label': `${t('ordemCima')}: ${tx(ex.itens[idx]).replace(/[`*]/g, '')}`, onclick: () => mover(pos, -1) }, h('span', { 'aria-hidden': 'true' }, '▲'));
        const baixo = h('button', { type: 'button', class: 'ord-btn', disabled: pos === n - 1 || travado, 'aria-label': `${t('ordemBaixo')}: ${tx(ex.itens[idx]).replace(/[`*]/g, '')}`, onclick: () => mover(pos, 1) }, h('span', { 'aria-hidden': 'true' }, '▼'));
        return h('li', { class: `ord-item${travado ? ' certo' : ''}` }, h('span', { class: 'ord-n', 'aria-hidden': 'true' }, String(pos + 1)), rico(ex.itens[idx], 'span', { class: 'ft' }), h('span', { class: 'ord-acoes' }, cima, baixo));
      }));
      if (foco) {
        const [pos, dir] = foco;
        const alvo = lista.children[pos]?.querySelectorAll('button')[dir < 0 ? 0 : 1];
        (alvo && !alvo.disabled ? alvo : lista.children[pos]?.querySelector('button:not([disabled])'))?.focus();
      }
    };
    const mover = (pos, d) => {
      const novo = pos + d;
      [ordem[pos], ordem[novo]] = [ordem[novo], ordem[pos]];
      pintar([novo, d]);
      const vivo = document.getElementById('anuncio');
      if (vivo) vivo.textContent = `${tx(ex.itens[ordem[novo]])}: ${t('posicao', { a: novo + 1, b: n })}`;
    };
    pintar();
    return {
      el: h('div', { class: 'tampo calha' }, h('p', { class: 'instrucao' }, L('Troque as bolas de lugar com as setas, até a ordem fazer sentido.', 'Swap the balls with the arrows until the order makes sense.')), lista),
      focar: () => lista.querySelector('button:not([disabled])'),
      conferir() {
        const fora = ordem.filter((x, i) => x !== i).length;
        if (!fora) return { ok: true };
        return { ok: false, quase: fora === 2, msg: L(`${fora} etapas fora do lugar.`, `${fora} steps out of place.`), detalhe: `fora ${fora}` };
      },
      travar() { travado = true; pintar(); },
    };
  },
  cacar, codigo, bancada, maquinas, jogar, politica, valores, contas, preferir, montar,
  numero(ex) {
    const id = novoId('num');
    const inp = h('input', { id, type: 'text', inputmode: ex.resposta < 0 ? null : 'decimal', autocomplete: 'off', class: 'num-campo', placeholder: L('digite um número', 'type a number') });
    return {
      el: h('p', { class: 'num-linha tampo' }, h('label', { for: id }, tx(ex.rotulo) || L('Sua resposta', 'Your answer')), h('span', { class: 'num-caixa' }, inp, ex.unidade ? h('span', { class: 'num-un' }, tx(ex.unidade)) : null)),
      focar: () => inp,
      conferir() {
        let bruto = inp.value.replace(/\s/g, '').replace('%', '');
        if (/^-?\d{1,3}([.,]\d{3})+$/.test(bruto) && Math.abs(ex.resposta) >= 1000) bruto = bruto.replace(/[.,]/g, ''); // 25.088 ou 25,088 = vinte e cinco mil
        const v = /^[-+]?(\d+([.,]\d*)?|[.,]\d+)$/.test(bruto) ? parseFloat(bruto.replace(',', '.')) : NaN; // “300abc” e “1/2” não são um número pronto
        if (!isFinite(v)) return { vazio: t('digiteNumero') };
        const ok = Math.abs(v - ex.resposta) <= (ex.tolerancia ?? 0.05) + 1e-9;
        if (ok) return { ok: true };
        return { ok: false, porque: ex.dicaErro, detalhe: 'numero' };
      },
      travar() { inp.disabled = true; },
    };
  },
};

export function montarExercicio(ex) {
  const tipo = TIPOS[ex.tipo];
  if (!tipo) throw new Error(`tipo de exercício desconhecido: ${ex.tipo}`);
  return tipo(ex);
}

function limpar(el, ...k) { el.replaceChildren(...k.flat(Infinity).filter(x => x != null && x !== '').map(x => (x instanceof Node ? x : document.createTextNode(String(x))))); }
