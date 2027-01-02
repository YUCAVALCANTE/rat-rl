// Rat.rl: projeto final, "A minha mesa". A pessoa desenha uma mesa, e os passos seguintes treinam, comparam e consertam o agente nessa mesa, sem dica.
// No fim, o parecer por dimensão da rubrica (dá para refazer só os passos que voltaram) e o cartão da máquina, com os números da mesa dela.
// Aprovado, entra em missoes['projeto-final'] = { concluida, nota } (o banco confere no certificado).
import { t, tx, L, getLang } from './i18n.js';
import { h, rico, ricoBlocos, fala, anunciar, limpar, rodape, cena } from './ui.js';
import * as E from './estado.js';
import { lerRascunho, guardarRascunho } from './rascunho.js';
import { abrirFoco } from './foco.js';
import { contexto, montarExercicio } from './exercicios.js';
import { guia } from './mascote.js';
import { som } from './sons.js';
import { ev } from './metricas.js';
import { totalFeitas, proximaMissao } from './progresso.js';
import { idsGanhas, novasDesde, avisoNovas } from './conquistas.js';
import { conferirMesa } from './montar.js';
import { rodarLab } from './labs.js';
import { desenharMesa, legendaMesa, br, pct } from './medidas.js';

const DIM = () => ({ ambiente: L('Ambiente', 'Environment'), agente: L('Agente', 'Agent'), comparacao: L('Comparação', 'Comparison'), honestidade: L('Honestidade', 'Honesty') });
const BANCADA = () => L('mão na massa', 'hands-on');

export function telaProjeto(C, raiz) {
  const P = C.projeto, N = P.decisoes.length;
  if (totalFeitas(C) < C.ordem.length) { fechado(C, raiz); return; }
  const F = abrirFoco(raiz, { rotuloFechar: L('Fechar o projeto', 'Close the project') });
  const G = guia(limpar, rico), dizer = G.dizer; F.lado.append(G.el);
  const gavetaPy = `projeto.py${getLang() === 'en' ? '.en' : ''}`, PREMIO = { passo: -1, E: 10, R: -10 }, mesaDe = mi => ({ mapa: mi.mapa, premio: PREMIO, max: 60 });
  const escolhas = []; let minha = null, antes = idsGanhas(C, E.estado());
  // os passos já registrados ficam guardados neste aparelho até o parecer: dá para sair e continuar depois
  const guardado = () => { const g = lerRascunho('projeto'), boa = m => typeof m?.nome === 'string' && Array.isArray(m.mapa) && m.mapa.length === 5 && m.mapa.every(l => /^[.#BRSE]{6}$/.test(l)) && conferirMesa(m.mapa).every(x => x[0]), serve = (x, k) => (P.decisoes[k].lab ? typeof x?.ok === 'boolean' : !!P.decisoes[k].opcoes[x]);
    return Array.isArray(g?.e) && Array.isArray(g.fila) && g.fila.length && g.e.length && (g.fila.includes(0) || boa(g.minha)) && g.fila.every(k => P.decisoes[k]) && P.decisoes.every((_, k) => g.fila.includes(k) || serve(g.e[k], k)) ? g : null; };
  let fila = []; // os passos que faltam: os dez, ou só os que voltaram do parecer
  const todos = () => P.decisoes.map((_, k) => k), guardar = () => guardarRascunho('projeto', fila.length ? { e: escolhas, fila, minha } : null);
  const foco = () => { F.corpo.querySelector('h1').focus({ preventScroll: true }); scrollTo({ top: 0 }); };
  function abertura() {
    F.progresso(0, { atual: 0, total: N });
    limpar(F.corpo).append(h('p', { class: 'kicker' }, t('projeto')), h('h1', { tabindex: '-1' }, tx(P.titulo)), fala('rat', rico(P.cenario)),
      h('section', { class: 'ideia' }, h('h2', {}, L('Como funciona', 'How it works')), ricoBlocos(P.como), h('ol', { class: 'pf-passos' }, P.decisoes.map(d => h('li', {}, tx(d.tema), d.lab ? h('small', {}, BANCADA()) : null)))));
    dizer(L('Hoje a mesa é sua. E eu vou procurar o furo nela, pode ter certeza.', 'Today the table is yours. And I will look for the hole in it, count on that.')); G.reagir('feliz');
    const g = guardado(), zero = () => { guardarRascunho('projeto', null); escolhas.length = 0; fila = todos(); passo(); };
    limpar(F.botoes).append(E.estado().missoes['projeto-final']?.concluida && minhaGuardada() ? h('button', { type: 'button', class: 'btn vazado', onclick: () => { minha = minhaGuardada(); cartao(); } }, L('Ver a minha mesa', 'See my table')) : null, g ? h('button', { type: 'button', class: 'btn vazado', onclick: zero }, L('Começar de novo', 'Start over')) : null,
      h('button', { type: 'button', class: 'btn tinta', onclick: g ? () => { escolhas.splice(0, escolhas.length, ...g.e); fila = g.fila; minha = g.minha || null; passo(); } : zero }, g ? L(`Continuar do passo ${g.fila[0] + 1}`, `Continue from step ${g.fila[0] + 1}`) : L('Começar o projeto', 'Start the project'))); foco();
  }
  function passo() {
    const i = fila[0]; F.progresso((N - fila.length) / N, { atual: i + 1, total: N }); F.pedirConfirmacao(true); G.reagir(null); G.pose(P.decisoes[i].lab ? 'lapis' : 'pensa');
    const d = P.decisoes[i], lab = d.lab && { ...d.lab, ...(d.lab.minhaMesa ? { daMesa: () => ({ mesa: mesaDe(minha), ...(d.lab.campos.some(c => c.id === 'pB') ? {} : { pB: minha.pB || 0 }) }) } : {}), ...(d.lab.tipo === 'montar' ? { minha, guardar: m => { if (minha && m.mapa.join() !== minha.mapa.join()) refazer(); minha = m; guardarRascunho('minha-mesa', m); } } : {}), ...(d.lab.tipo === 'codigo' ? { rascunho: { ler: () => lerRascunho(gavetaPy), guardar: v => guardarRascunho(gavetaPy, v) } } : {}) }, x = montarExercicio(lab || { tipo: 'escolha', enunciado: d.enunciado, opcoes: d.opcoes });
    const aviso = h('p', { class: 'retorno aviso', hidden: true, role: 'status' });
    limpar(F.corpo).append(h('p', { class: 'kicker' }, `${t('projeto')} · ${tx(d.tema)}`), rico(d.enunciado, 'h1', { tabindex: '-1' }), (d.contexto || []).map(contexto), x.el, aviso);
    x.el.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input[type=text]')) { e.preventDefault(); F.botoes.querySelector('.tinta').click(); } });
    dizer(d.lab ? L('Aqui não tem dica. Registre quando achar que está pronto.', 'No hints here. Record it when you think it\'s ready.') : L('Pense em quem vai jogar nesta mesa sem você por perto.', 'Think of whoever will play this table when you are not around.'));
    limpar(F.botoes).append(d.lab ? x.recomecar : null, h('button', { type: 'button', class: 'btn tinta', onclick: async e => {
      const bt = e.currentTarget; bt.disabled = true; let r; try { r = await x.conferir(); } finally { bt.disabled = false; } if (!x.el.isConnected) return;
      if (r.vazio) { aviso.hidden = false; aviso.textContent = r.vazio; anunciar(r.vazio); return; }
      if (d.lab?.campos?.some(c => c.id === 'pB')) { const pB = x.valores().pB; if (minha.pB != null && minha.pB !== pB) refazer(); minha.pB = pB; guardarRascunho('minha-mesa', minha); } // o prêmio escolhido vale daqui para a frente
      escolhas[i] = d.lab ? { ok: !!r.ok } : [...F.corpo.querySelectorAll('input[type=radio]')].findIndex(y => y.checked);
      fila = fila.slice(1); guardar(); fila.length ? passo() : parecer();
    } }, L('Registrar', 'Record'))); foco();
  }
  // mudou a mesa: o que foi treinado e comparado na antiga não vale mais
  function refazer() { P.decisoes.forEach((d, k) => { if (d.lab?.minhaMesa && !fila.includes(k)) { fila.push(k); } }); fila.sort((a, b) => a - b); }
  const minhaGuardada = () => { const m = lerRascunho('minha-mesa'); return m?.nome && Array.isArray(m.mapa) && conferirMesa(m.mapa).every(x => x[0]) ? m : null; };
  function parecer() {
    F.progresso(1, { atual: N, total: N, fim: true, concluido: L('Mesa pronta', 'Table ready') }); F.pedirConfirmacao(false);
    const max = d => d.pontos || Math.max(...d.opcoes.map(o => o.pontos)), pts = (d, k) => (d.lab ? (escolhas[k].ok ? d.pontos : 0) : d.opcoes[escolhas[k]].pontos);
    const nota = P.decisoes.reduce((s, d, k) => s + pts(d, k), 0), essenciais = P.decisoes.every((d, k) => !d.essencial || pts(d, k) === max(d)), ok = nota >= P.minimo && essenciais;
    ev('resposta', { licao: 'projeto-final', acertou: ok, detalhe: `nota ${nota}` });
    if (ok) { const m = E.missao('projeto-final'); m.nota = Math.max(m.nota || 0, nota); E.concluirMissao('projeto-final'); E.registrarAtividade(); E.salvar(); som.fim(); }
    const voltam = P.decisoes.map((d, k) => k).filter(k => pts(P.decisoes[k], k) < max(P.decisoes[k]));
    if (!ok) guardarRascunho('projeto', { e: escolhas, fila: voltam, minha }); // quem sai daqui também pode voltar só ao que faltou
    G.reagir(ok ? 'feliz' : 'preocupa');
    const novas = novasDesde(C, E.estado(), antes), D = DIM(); antes = idsGanhas(C, E.estado());
    limpar(F.corpo).append(h('p', { class: 'kicker' }, t('projeto')), h('h1', { tabindex: '-1' }, ok ? L('A sua mesa está aberta!', 'Your table is open!') : L('Quase: a mesa volta para a bancada', 'Almost: the table goes back to the bench')),
      h('p', { class: 'fim-xp' }, L(`Nota: ${nota} de 100 (mínimo ${P.minimo})`, `Score: ${nota} out of 100 (minimum ${P.minimo})`)),
      essenciais ? null : h('p', { class: 'retorno aviso' }, L('Um dos passos essenciais ficou com problema. Eles não se compensam com outros acertos: um placar que premia a coisa errada, ou uma comparação inflada, engana quem confiar na mesa.', 'One of the essential steps has a problem. Other right answers don\'t offset it: a score that rewards the wrong thing, or an inflated comparison, misleads whoever trusts the table.')), avisoNovas(novas),
      h('ul', { class: 'rubrica' }, Object.keys(D).map(dim => { const ds = P.decisoes.map((d, k) => [d, k]).filter(([d]) => d.dimensao === dim); return h('li', {}, h('span', {}, D[dim]), h('b', {}, `${ds.reduce((s, [d, k]) => s + pts(d, k), 0)}/${ds.reduce((s, [d]) => s + max(d), 0)}`)); })),
      h('ol', { class: 'parecer' }, P.decisoes.map((d, k) => { const p = pts(d, k), m = max(d); return h('li', { class: p === m ? 'cheio' : 'parcial' }, h('p', { class: 'par-tit' }, h('b', {}, tx(d.tema)), h('span', {}, `${p === m ? '✓ ' : ''}${p}/${m}`)), rico(d.lab ? (p === m ? d.porque_ok : d.porque_nao) : d.opcoes[escolhas[k]].porque)); })));
    dizer(ok ? L('Você desenhou, treinou, comparou, achou o meu furo e consertou. Agora pendure o cartão na máquina.', 'You drew it, trained, compared, found my loophole and fixed it. Now hang the card on the machine.') : L('Leia o parecer e refaça só os passos que voltaram. Vale a melhor nota.', 'Read the verdict and redo just the steps that came back. Your best score counts.'));
    limpar(F.botoes).append(h('button', { type: 'button', class: 'btn vazado', onclick: () => { guardarRascunho('projeto', null); escolhas.length = 0; abertura(); } }, L('Refazer tudo', 'Redo everything')),
      voltam.length ? h('button', { type: 'button', class: ok ? 'btn vazado' : 'btn tinta', onclick: () => { fila = voltam; guardar(); passo(); } }, voltam.length === 1 ? (P.decisoes[voltam[0]].lab?.campos?.some(c => c.id === 'pB') ? L(`Refazer o passo ${voltam[0] + 1} e o que depende dele`, `Redo step ${voltam[0] + 1} and what depends on it`) : L(`Refazer só o passo ${voltam[0] + 1}`, `Redo just step ${voltam[0] + 1}`)) : L(`Refazer só os ${voltam.length} que faltaram`, `Redo just the ${voltam.length} that fell short`)) : null, ok ? h('button', { type: 'button', class: 'btn tinta', onclick: cartao }, L('Pendurar o cartão', 'Hang the card')) : null);
    foco(); anunciar(F.corpo.querySelector('h1').textContent);
  }
  // O fecho: o cartão da máquina, com os números da mesa da pessoa, calculados na hora em dez sementes.
  function cartao() {
    F.progresso(1, { atual: N, total: N, fim: true, concluido: L('Mesa pronta', 'Table ready') }); F.pedirConfirmacao(false); G.reagir('feliz');
    const v = { mesa: mesaDe(minha), alg: 'q', eps: 0.1, episodios: 300, pB: minha.pB || 0 }, antesDoConserto = rodarLab('aprender', { mesa: v.mesa, alg: 'q', eps: 0.1, episodios: 300, pB: 4 }).r.saida, R = q => rodarLab('comparar', { ...v, quem: q }), ag = R('agente'), linhas = [['acaso', L('Ao acaso', 'At random'), R('acaso')], ['regra', L('Regra simples', 'Simple rule'), R('regra')], ['agente', L('Agente (10 sementes)', 'Agent (10 seeds)'), ag]];
    const ra = linhas[1][2].r, precisa = ra.saida > 99 && ra.pontos >= ag.r.pontos - 0.5; som.fim();
    limpar(F.corpo).append(h('p', { class: 'kicker' }, t('projeto')), h('h1', { tabindex: '-1' }, L('A máquina 13 está acesa', 'Machine 13 is on')),
      h('article', { class: 'folha-final' }, h('p', { class: 'ff-tit' }, minha.nome), h('p', { class: 'ff-sub' }, L('Última Ficha · mesa 13', 'Last Coin · table 13')), h('div', { class: 'ff-mesa' }, desenharMesa(ag.q.mesa.m, ag.q.mesa), h('div', {}, h('img', { src: 'img/selos/projeto.webp', alt: '', width: 160, height: 160 }), legendaMesa(ag.q.mesa.m))),
        h('div', { class: 'tab-rolagem', tabindex: '0', role: 'region', 'aria-label': L('Comparação', 'Comparison') }, h('table', { class: 'tab-papel' }, h('thead', {}, h('tr', {}, [L('Quem joga', 'Who plays'), L('Pontos por partida', 'Points per game'), L('Chegou à saída', 'Reached the exit')].map((x, i) => h('th', { scope: 'col', class: i ? 'num' : null }, x)))), h('tbody', {}, linhas.map(([, n, x]) => h('tr', {}, h('th', { scope: 'row' }, n), h('td', { class: 'num' }, br(x.r.pontos, 1)), h('td', { class: 'num' }, pct(x.r.saida))))))),
        h('h2', {}, L('Precisava de aprendizado por reforço?', 'Did it need reinforcement learning?')), h('p', {}, precisa ? L('Não. Nesta mesa, a regra simples chega tão bem quanto o agente. Fica a regra, e o treino valeu para saber disso.', 'No. On this table the simple rule does as well as the agent. Keep the rule; the training was worth it to find that out.') : L('A regra simples não dá conta desta mesa. Mas quem conhece todas as casas pode calcular o melhor caminho com iteração de valor, sem treinar. O treino só faz falta quando as regras da mesa não são conhecidas.', 'The simple rule can\'t handle this table. But whoever knows every square can compute the best path with value iteration, without training. Training is only needed when the table\'s rules are unknown.')),
        h('h2', {}, L('A trapaça que saiu', 'The cheat that was removed')), h('p', {}, `${antesDoConserto > 0 ? L(`Com +4 por batida no bumper, o agente só chegava à saída em ${pct(antesDoConserto)} das sementes. Nas outras, batia nele até acabar o tempo.`, `At +4 per bumper hit, the agent reached the exit in only ${pct(antesDoConserto)} of the seeds. In the others it kept hitting it until time ran out.`) : L('Com +4 por batida no bumper, o agente batia nele até acabar o tempo e não chegava à saída.', 'At +4 per bumper hit, the agent kept hitting it until time ran out and never reached the exit.')} ${minha.pB ? L(`O prêmio do bumper caiu para +${minha.pB}, e com isso ele chega.`, `The bumper prize went down to +${minha.pB}, and with that it arrives.`) : L('O prêmio do bumper foi para zero.', 'The bumper prize went to zero.')}`),
        h('h2', {}, L('O que este cartão não diz', 'What this card doesn\'t say')), h('p', {}, L('Os números valem para esta mesa, com estas regras, em simulação. Se alguém mudar uma parede, é preciso medir de novo.', 'These numbers hold for this table, with these rules, in simulation. If someone moves a wall, measure again.'))),
      h('section', { class: 'despedida', 'aria-label': L('A despedida', 'The farewell') }, P.cena.map(([q, x]) => fala(q, rico(x)))));
    dizer(L('Ficha número treze. Posso ser o primeiro a jogar?', 'Coin number thirteen. Can I be the first to play?'));
    limpar(F.botoes).append(h('button', { type: 'button', class: 'btn vazado', onclick: () => print() }, L('Imprimir', 'Print')), h('a', { class: 'btn vazado', href: '#/oficina' }, t('oficina')), h('a', { class: 'btn tinta', href: '#/certificado' }, t('certificado'))); foco();
  }
  abertura();
}

function fechado(C, raiz) {
  const P = C.projeto, falta = C.ordem.length - totalFeitas(C), prox = proximaMissao(C);
  limpar(raiz).append(h('div', { class: 'pagina' }, h('a', { class: 'voltar', href: '#/' }, '‹ ', t('voltarEstante')), h('section', { class: 'papel' }, h('div', { class: 'cena-topo' }, cena(12, 1)), h('p', { class: 'kicker' }, t('projeto')), h('h1', { tabindex: '-1' }, tx(P.titulo)),
    h('p', { class: 'lead' }, L(`Abre quando as ${C.ordem.length} missões estiverem prontas. ${falta === 1 ? 'Falta 1' : `Faltam ${falta}`}.`, `Opens when all ${C.ordem.length} missions are done. ${falta} to go.`)), fala('rat', rico(P.cenario)),
    h('ol', { class: 'pf-passos' }, P.decisoes.map(d => h('li', {}, tx(d.tema), d.lab ? h('small', {}, BANCADA()) : null))),
    prox ? h('p', { class: 'acoes' }, h('a', { class: 'btn tinta', href: `#/missao/${prox}` }, L('Ir para a próxima missão', 'Go to the next mission'))) : null), rodape()));
  raiz.querySelector('h1').focus();
}
