// Rat.rl: o Rat vivo. A mesma gravura em quatro expressões (normal, piscando, feliz, preocupado), empilhadas; o CSS troca uma
// pela outra e faz a respiração. Com "reduzir movimento" só troca a expressão. Ao lado (ou embaixo, no celular), o balão com a fala.
import { h, bicho, nomeQuem, BICHOS } from './ui.js';

const [W, H] = BICHOS.rat;
export function ratVivo(classe = '', feliz = 'feliz') {
  const cara = n => h('img', { class: `gv-${n}`, src: `img/rat${n === 'normal' ? '' : `-${n === 'feliz' ? feliz : n}`}.webp`, alt: '', width: W, height: H, decoding: 'async' });
  const el = h('div', { class: `rat-vivo ${classe}`, 'aria-hidden': 'true' }, ['normal', 'pisca', 'feliz', 'preocupa'].map(cara));
  let tempo = null, gesto = null;
  return { el, pose(n) { // pensa, aponta ou lapis; a imagem só é baixada quando o gesto aparece
    if (!gesto) el.append(gesto = h('img', { class: 'gv-pose', alt: '', width: W, height: H, decoding: 'async' }));
    if (n) gesto.src = `img/rat-${n}.webp`; el.classList.toggle('com-pose', !!n);
  }, reagir(tipo) {
    clearTimeout(tempo); el.classList.remove('feliz', 'preocupa');
    if (!tipo) return;
    el.classList.add(tipo);
    if (tipo === 'preocupa') tempo = setTimeout(() => el.classList.remove(tipo), 2600);
  } };
}
// O guia das telas focadas: retrato (celular) ou corpo inteiro (computador) com o balão. dizer(texto) troca a fala.
export function guia(limpar, rico) {
  const vivo = ratVivo('no-palco', 'festa'), balao = h('div', { class: 'balao', role: 'status' });
  const ret = h('span', { class: 'guia-ret', 'aria-hidden': 'true' }, ['', '-feliz', '-preocupa'].map(s => h('img', { class: `gr${s || '-normal'}`, src: `img/retrato-rat${s}.webp`, alt: '', width: 200, height: 200 })));
  const el = h('div', { class: 'guia' }, h('div', { class: 'guia-fala' }, ret, balao), vivo.el);
  return { el, balao, dizer(txt) { limpar(balao).append(rico(txt)); }, pose: vivo.pose, reagir(x) { vivo.reagir(x); el.dataset.humor = x || ''; } };
}
export { bicho, nomeQuem };
