// Rat.rl: os sons do jogo, calculados na hora com Web Audio, sem nenhum arquivo. Sinos de bumper, a mola do lançador, a bola no ralo e o rato que chia.
// Dois controles nos ajustes: os sons do jogo e a voz do bicho. Nada toca antes do primeiro toque da pessoa.
let ligado = true, voz = true, a = null, ultimo = 0;
export const somLigado = () => ligado;
export const vozLigada = () => voz;
export function ligarSons(sons, bicho) { ligado = !!sons; voz = !!bicho; }

const mesa = (a, saida) => {
  const tom = (f, t, d, v, tipo = 'sine', { ate = f, ataque = 0.006, meio = 0 } = {}) => {
    const o = a.createOscillator(), g = a.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t);
    if (meio) o.frequency.exponentialRampToValueAtTime(meio, t + d * 0.4);
    o.frequency.exponentialRampToValueAtTime(ate, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + ataque); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(saida); o.start(t); o.stop(t + d + 0.03);
  };
  const sopro = (t, d, v, f, { ate = f, q = 1, ataque = 0.01, tipo = 'bandpass' } = {}) => {
    const n = Math.ceil(a.sampleRate * d), b = a.createBuffer(1, n, a.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1;
    const s = a.createBufferSource(), k = a.createBiquadFilter(), g = a.createGain(); s.buffer = b; k.type = tipo; k.Q.value = q; k.frequency.setValueAtTime(f, t); k.frequency.exponentialRampToValueAtTime(ate, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + ataque); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(k).connect(g).connect(saida); s.start(t);
  };
  return { tom, sopro, a, saida };
};
const VOLUME = { certo: 0.5, erro: 0.5, pagina: 0.6, fim: 0.34, bicho: 0.3 };
const sino = ({ tom }, f, t, v = .2, d = .9) => { tom(f, t, d, v, 'sine', { ataque: .002 }); tom(f * 2.76, t, d * .45, v * .38, 'sine', { ataque: .001 }); tom(f * 5.4, t, d * .18, v * .2, 'sine', { ataque: .001 }); };
const SONS = {
  // a palheta: o estalo da bobina e a volta
  pagina: ({ tom, sopro }, t) => { sopro(t, .03, .5, 1500, { q: 1.4, ataque: .001 }); tom(150, t, .07, .4, 'triangle', { ate: 90, ataque: .002 }); sopro(t + .09, .025, .25, 1100, { q: 2, ataque: .001 }); return .2; },
  // a bola bate em três bumpers e o sino responde
  certo: (m, t) => { [523, 659, 784].forEach((f, i) => { m.sopro(t + i * .1, .02, .3, 2600, { q: 2, ataque: .001 }); sino(m, f, t + i * .1, .2, .7); }); sino(m, 1047, t + .34, .22, 1.1); return 1.5; },
  // a bola desce devagar e some no ralo
  erro: ({ tom, sopro }, t) => { [0, .12, .22, .3].forEach((d, i) => { sopro(t + d, .03, .34 - i * .06, 700 - i * 90, { q: 2, ataque: .001 }); }); tom(330, t, .42, .22, 'triangle', { ate: 130, ataque: .01 }); tom(98, t + .42, .2, .4, 'sine', { ate: 62, ataque: .004 }); return .7; },
  // a mola do lançador, a bola subindo a rampa e os sinos da casa toda
  fim: (m, t) => { m.sopro(t, .3, .22, 260, { ate: 620, q: 4, ataque: .2 }); m.tom(120, t + .32, .16, .6, 'triangle', { ate: 260, ataque: .002 }); m.sopro(t + .36, .5, .16, 600, { ate: 3000, q: 3, ataque: .05 }); [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => sino(m, f, t + .8 + i * .13, .17, 1)); sino(m, 1568, t + 1.75, .2, 1.6); return 3.3; },
  // o rato: chiados curtos e agudos, e uma fungada
  bicho: ({ tom, sopro }, t) => { [[0, 2500, 3300], [.13, 2800, 3600], [.34, 3100, 2300]].forEach(([d, a, b]) => tom(a, t + d, .09, .26, 'sine', { meio: b, ate: a * .92, ataque: .008 })); [.56, .66, .76].forEach(d => sopro(t + d, .05, .2, 3800, { q: 1.2, ataque: .015 })); return .9; },
};
function tocar(nome) {
  if (document.hidden || (navigator.userActivation && !navigator.userActivation.hasBeenActive)) return;
  try {
    a ||= new (window.AudioContext || window.webkitAudioContext)();
    if (a.state === 'suspended') a.resume();
    const g = a.createGain(); g.gain.value = VOLUME[nome]; g.connect(a.destination);
    SONS[nome](mesa(a, g), a.currentTime + 0.02);
  } catch { /* sem áudio, sem problema */ }
}
// dois sons no mesmo instante viram um só
function efeito(nome) {
  if (!ligado || performance.now() - ultimo < 250) return;
  ultimo = performance.now(); tocar(nome);
}
export const som = { certo: () => efeito('certo'), erro: () => efeito('erro'), pagina: () => efeito('pagina'), fim: () => efeito('fim') };
let falou = 0;
export function vozDoBicho() {
  if (!voz || performance.now() - falou < 900) return;
  falou = performance.now(); tocar('bicho');
}
