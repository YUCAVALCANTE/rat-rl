// Rat.rl: os quadros da mesa. Código e saída, para ler; e dois exercícios:
//   cacar    marcar no código as linhas que respondem à pergunta
//   codigo   escrever Python que roda no navegador (Pyodide), contra cada caso do exercício; alguns pedem scikit-learn
// Nada depende só de cor: prova tem ✓ ou ✕ e a palavra.
import { t, tx, L } from './i18n.js';
import { h, rico, limpar, anunciar } from './ui.js';
import { trecho, emLinhas, criarEditor } from './editor.js';
import { preparar, rodar, parar, desistir } from './python.js';

let serie = 0;
const oculto = s => h('span', { class: 'visualmente-oculto' }, s);
const LING = a => (/\.sql$/.test(a) ? 'SQL' : 'Python');
export const quadroSaida = (txt, titulo) => h('div', { class: 'quadro q-saida' }, h('p', { class: 'q-tit' }, titulo ? tx(titulo) : L('Saída', 'Output')), h('pre', { class: 'saida', tabindex: '0', role: 'region', 'aria-label': L('Saída do programa', 'Program output') }, tx(txt)));
export const quadroCodigo = c => h('figure', { class: 'quadro q-codigo' }, h('figcaption', {}, h('code', {}, tx(c.arquivo))), trecho(tx(c.codigo), L(`${LING(tx(c.arquivo))}: ${tx(c.arquivo)}`, `${LING(tx(c.arquivo))}: ${tx(c.arquivo)}`), LING(tx(c.arquivo))));
const varal = (itens, titulo) => h('div', { class: 'quadro q-varal' }, h('p', { class: 'q-tit' }, titulo || L('As provas', 'The checks')), h('ul', { class: 'varal' }, itens.map(([x, ok, extra]) => h('li', { class: ok ? 'passou' : 'nao' }, h('span', { class: 'vr-m', 'aria-hidden': 'true' }, ok ? '✓' : '✕'), h('span', {}, oculto(ok ? L('Certo: ', 'OK: ') : L('Problema: ', 'Problem: ')), rico(x, 'span'), extra ? h('small', {}, extra) : null)))));

// ---------- caçar no código ----------
export function cacar(ex) {
  const n = ++serie, caixas = {}, arq = tx(ex.arquivo), certo = new Set(ex.alvos);
  const lista = h('div', { class: 'df df-cacar', role: 'group', 'aria-label': L(`Linhas de ${arq}: marque`, `Lines of ${arq}: mark`) }, ex.linhas.map((o, i) => {
    const l = tx(o), corpo = h('code', {}, emLinhas(l || ' ', LING(arq)));
    if (!l.trim()) return h('div', { class: 'df-l' }, h('span', { class: 'df-c' }), corpo);
    const id = `dl${n}-${i}`, c = h('input', { type: 'checkbox', id, onchange: () => lista.querySelectorAll('.certa,.errada').forEach(x => x.classList.remove('certa', 'errada')) }); caixas[i] = c;
    return h('div', { class: 'df-l df-m' }, h('span', { class: 'df-c' }, c), h('label', { for: id }, corpo));
  }));
  return {
    el: h('div', { class: 'cacar' }, h('p', { class: 'instrucao' }, ex.alvos.length === 1 ? L('Marque uma linha.', 'Mark one line.') : L(`Marque ${ex.alvos.length} linhas.`, `Mark ${ex.alvos.length} lines.`)), h('figure', { class: 'quadro q-codigo' }, h('figcaption', {}, h('code', {}, arq)), lista)),
    focar: () => Object.values(caixas)[0],
    conferir() {
      const m = Object.keys(caixas).map(Number).filter(i => caixas[i].checked); if (!m.length) return { vazio: L('Marque pelo menos uma linha.', 'Mark at least one line.') };
      const sobra = m.filter(i => !certo.has(i)), falta = ex.alvos.filter(i => !caixas[i].checked);
      m.forEach(i => caixas[i].closest('.df-l').classList.add(certo.has(i) ? 'certa' : 'errada'));
      if (!sobra.length && !falta.length) return { ok: true, detalhe: 'linhas' };
      return { ok: false, quase: sobra.length + falta.length === 1, porque: sobra.length ? ex.porques?.[sobra[0]] : null, detalhe: `sobra ${sobra.length} falta ${falta.length}`,
        msg: [sobra.length ? L(`${sobra.length === 1 ? 'Uma linha marcada não é' : `${sobra.length} linhas marcadas não são`} o que se procura (com ✕).`, `${sobra.length === 1 ? 'One marked line isn\'t' : `${sobra.length} marked lines aren't`} what you're after (with ✕).`) : '', falta.length ? L(`Falta marcar ${falta.length}.`, `${falta.length} still to mark.`) : ''].join(' ').trim() };
    },
    travar() { Object.values(caixas).forEach(c => { c.disabled = true; }); },
  };
}

// ---------- Python ----------
const ERROS = {
  SyntaxError: () => L('O Python não conseguiu ler esta linha. Confira os dois-pontos, os parênteses e as aspas.', 'Python couldn\'t read this line. Check colons, parentheses and quotes.'),
  IndentationError: () => L('O recuo está fora do lugar. Dentro de uma função, tudo começa quatro espaços à direita.', 'The indentation is off. Inside a function, everything starts four spaces to the right.'),
  NameError: () => L('Este nome não existe. Pode ser erro de digitação.', 'This name doesn\'t exist. It may be a typo.'),
  TypeError: () => L('Um valor tem o tipo errado, ou a função recebeu argumentos demais ou de menos.', 'A value has the wrong type, or the function got too many or too few arguments.'),
  ValueError: () => L('Uma função recebeu um valor que não serve. Confira o que está chegando nela.', 'A function got a value it can\'t use. Check what is reaching it.'),
  KeyError: () => L('Procurou no dicionário uma chave que não existe. O .get(chave, 0) evita isso.', 'Looked up a key that isn\'t in the dictionary. Use .get(key, 0) to avoid this.'),
  AttributeError: () => L('Este objeto não tem essa função. Confira o nome depois do ponto.', 'This object doesn\'t have that function. Check the name after the dot.'),
  IndexError: () => L('Pediu uma posição que não existe na lista.', 'Asked for a position that isn\'t in the list.'),
  PatternError: () => L('O Python não conseguiu ler este padrão (regex). Confira colchetes, parênteses e barras; para procurar um sinal como [ ou ., ponha uma barra antes: \\[', 'Python couldn\'t read this pattern (regex). Check brackets, parentheses and backslashes; to look for a sign such as [ or ., put a backslash before it: \\['),
  UnicodeDecodeError: () => L('Os bytes não combinam com essa codificação. Confira em qual delas o texto foi escrito e em qual está sendo lido.', 'The bytes don\'t match that encoding. Check which one the text was written in and which one is reading it.'),
  UnicodeEncodeError: () => L('Há uma letra que essa codificação não sabe escrever. O try com except cuida das cartas em que isso acontece.', 'There is a letter this encoding cannot write. A try with except handles the letters where this happens.'),
  LookupError: () => L('Não existe codificação com esse nome. Confira o que está entre aspas.', 'There is no encoding with that name. Check what is inside the quotes.'),
  RecursionError: () => L('A função chama a si mesma sem parar. Falta a condição que encerra.', 'The function keeps calling itself. The condition that ends it is missing.'),
  ModuleNotFoundError: () => L('Este pacote não está instalado aqui, ou o nome do import está errado.', 'This package isn\'t installed here, or the import name is wrong.'),
  ImportError: () => L('O pacote existe, mas não tem esse nome dentro dele. Confira o import.', 'The package exists, but it has no such name inside. Check the import.'),
  UnboundLocalError: () => L('A variável foi usada antes de receber um valor dentro da função.', 'The variable was used before getting a value inside the function.'),
  SystemExit: () => L('O programa pediu para sair antes da prova. Tire o exit().', 'The program asked to quit before the check. Remove the exit().'),
  SemTeclado: () => L('Aqui não há teclado para o input(). Use os valores que a função recebe.', 'There is no keyboard here for input(). Use the values the function receives.'),
  StopIteration: () => L('O next() pediu mais um item, e a sequência já tinha acabado.', 'next() asked for one more item, and the sequence was already over.'),
  OverflowError: () => L('O número ficou grande demais.', 'The number got too large.'),
  MemoryError: () => L('O programa pediu memória demais.', 'The program asked for too much memory.'),
  OSError: () => L('O programa tentou usar um arquivo ou recurso que não existe aqui.', 'The program tried to use a file or resource that doesn\'t exist here.'),
  FileNotFoundError: () => L('Este arquivo não existe aqui. Use os valores que a função recebe.', 'This file doesn\'t exist here. Use the values the function receives.'),
  ZeroDivisionError: () => L('Alguém dividiu por zero.', 'Something was divided by zero.'),
  MuitaSaida: () => L('O programa escreveu texto demais. Procure um laço que não termina.', 'The program printed too much. Look for a loop that never ends.'),
};
const lugar = r => (r.arq === 'seu_codigo.py' && r.linha ? L(`linha ${r.linha} do seu código`, `line ${r.linha} of your code`) : '');
function detalhe(r, espera) {
  if (r.estado === 'semteste') return L('Nenhuma função de teste encontrada. O nome precisa começar com test_.', 'No test function found. The name must start with test_.');
  if (r.estado === 'passou') return espera === 'falha' ? L('O seu teste passou aqui, então não pega este defeito.', 'Your test passed here, so it doesn\'t catch this defect.') : '';
  if (r.estado === 'falhou') return `${lugar(r) ? `${lugar(r)}: ` : ''}${r.codigo || ''}${r.quer != null ? L(` → esperado ${r.quer}; o seu código deu ${r.deu}`, ` → expected ${r.quer}; your code gave ${r.deu}`) : r.deu != null ? L(` → o seu código deu ${r.deu}`, ` → your code gave ${r.deu}`) : ''}`;
  return `${r.tipo}${lugar(r) ? `, ${lugar(r)}` : ''}: ${ERROS[r.tipo]?.() || (r.msg ? L(`o Python parou aqui. O aviso dele, em inglês: ${r.msg}`, r.msg) : L('o Python parou aqui.', 'Python stopped here.'))}`;
}
export function codigo(ex) {
  let ult = null, rodando = false, abriu = false, falhas = 0;
  const painel = h('div', { class: 'cd-painel' }), estado = h('p', { class: 'cd-estado', role: 'status' });
  const ed = criarEditor({ codigo: ex.rascunho?.ler() || tx(ex.inicial), rotulo: L(`Editor de Python: ${tx(ex.arquivo)}`, `Python editor: ${tx(ex.arquivo)}`), aoMudar: x => { ex.rascunho?.guardar(x === tx(ex.inicial) ? null : x); if (ult) { painel.classList.add('velha'); ult = null; } } });
  const bRodar = h('button', { type: 'button', class: 'btn tinta cd-rodar', onclick: e => (rodando ? e.detail > 1 || (abriu ? parar() : desistir()) : executa()) }, L('Rodar', 'Run'));
  function espera(txt, extra) { limpar(estado).append(txt, extra || ''); }
  async function executa() {
    if (rodando) return null;
    rodando = true; bRodar.textContent = L('Parar', 'Stop');
    const lento = setTimeout(() => espera(ex.pacotes ? L('Baixando o Python e o NumPy (uns 9 MB, só na primeira vez)…', 'Downloading Python and NumPy (about 9 MB, first time only)…') : L('Baixando o Python (uns 6 MB, só na primeira vez)…', 'Downloading Python (about 6 MB, first time only)…')), 700);
    const demora = setTimeout(() => espera(L('Ainda baixando. A conexão parece lenta: dá para esperar, ou tocar em Parar e seguir sem rodar.', 'Still downloading. The connection looks slow: you can wait, or tap Stop and go on without running it.')), 25000);
    abriu = false; const texto = ed.valor; // se a pessoa mexer enquanto roda, este resultado já nasce velho
    const r = await rodar({ codigo: texto, casos: ex.casos.map(c => ({ antes: tx(c.antes), depois: tx(c.depois), espera: c.espera })), pacotes: ex.pacotes || [] }, () => { abriu = true; clearTimeout(lento); clearTimeout(demora); espera(L('Rodando…', 'Running…')); });
    clearTimeout(lento); clearTimeout(demora); rodando = false; bRodar.textContent = L('Rodar', 'Run'); painel.classList.remove('velha');
    if (r.semPython) {
      falhas++; ult = { semPython: true }; limpar(painel);
      limpar(estado).append(h('b', {}, L('O Python não abriu. ', 'Python didn\'t open. ')), L('Ele vem da internet, e a conexão pode ter caído. O seu código continua aqui.', 'It comes from the internet, and the connection may have dropped. Your code is still here.'), ' ',
        h('button', { type: 'button', class: 'btn vazado mini', onclick: executa }, t('tentarDeNovo')));
      anunciar(estado.textContent); return ult;
    }
    if (r.erro) { ult = { ok: false, tempo: r.erro.tipo }; limpar(painel); espera(r.erro.tipo === 'Parado' ? L('Parado.', 'Stopped.') : L('Passou de 8 segundos sem terminar. Procure um laço que não acaba.', 'It ran for over 8 seconds without finishing. Look for a loop that never ends.')); anunciar(estado.textContent); return ult; }
    espera(''); ult = r;
    limpar(painel).append(varal(r.casos.map((c, i) => [ex.casos[i].nome, c.ok, c.ok ? (ex.casos[i].espera === 'falha' && c.estado === 'falhou' ? detalhe({ ...c, estado: 'falhou' }) : '') : detalhe(c, ex.casos[i].espera)])), r.saida ? quadroSaida(r.saida) : '');
    anunciar(L(`${r.casos.filter(c => c.ok).length} de ${r.casos.length} certos`, `${r.casos.filter(c => c.ok).length} of ${r.casos.length} right`));
    if (ed.valor !== texto) { ult = null; painel.classList.add('velha'); }
    return r;
  }
  preparar(ex.pacotes || []);
  return {
    el: h('div', { class: 'cd' }, ex.cola ? h('details', { class: 'cd-cola', open: true }, h('summary', {}, L('Ferramentas deste exercício', 'Tools for this exercise')), h('dl', {}, ex.cola.map(([c, d]) => h('div', {}, h('dt', {}, h('code', {}, tx(c))), h('dd', {}, tx(d)))))) : null, ex.fixo ? quadroCodigo({ arquivo: ex.fixo.arquivo, codigo: ex.fixo.codigo }) : null, h('div', { class: 'quadro q-editor' }, h('p', { class: 'q-tit' }, h('code', {}, tx(ex.arquivo)), h('small', {}, L('você escreve aqui', 'you write here'))), ed.el, h('div', { class: 'cd-pe' }, bRodar, estado)), painel),
    focar: () => ed.area, valores: () => ed.valor,
    escrever(v) { if (ed.area.readOnly) return; ed.valor = v; ex.rascunho?.guardar(v); ult = null; limpar(painel); espera(''); },
    recomecar: h('button', { type: 'button', class: 'btn vazado', onclick: () => { if (!ed.area.readOnly) { ed.valor = tx(ex.inicial); ex.rascunho?.guardar(null); limpar(painel); espera(''); } } }, L('Recomeçar', 'Start over')),
    async conferir() {
      let r = ult?.casos ? ult : await executa();
      while (r?.casos && !ult) r = await executa(); // mexeram no código durante a execução: vale o que está escrito agora
      if (!r) return { vazio: L('Espere o Python terminar.', 'Wait for Python to finish.') };
      if (r.semPython) return { vazio: L('O Python não abriu, então não dá para conferir agora. Tente de novo ou siga sem rodar.', 'Python didn\'t open, so it can\'t be checked now. Try again or go on without running it.'), semPython: true };
      if (r.tempo) return { ok: false, msg: L('O código não terminou de rodar.', 'The code didn\'t finish running.'), detalhe: 'tempo' };
      if (r.ok) return { ok: true, detalhe: 'python' };
      const i = r.casos.findIndex(c => !c.ok), er = r.casos.filter(c => !c.ok).length;
      return { ok: false, quase: er === 1 && r.casos.length > 2, porque: r.casos[i].estado === 'erro' && r.casos[i].arq === 'seu_codigo.py' ? null : ex.casos[i].porque, msg: L(`${er} de ${r.casos.length} provas com ✕. Veja a lista logo acima.`, `${er} of ${r.casos.length} checks with ✕. See the list just above.`), detalhe: `casos ${er}` };
    },
    travar() { ed.travar(); bRodar.disabled = true; },
  };
}
