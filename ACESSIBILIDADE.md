# Acessibilidade · Rat.rl

Meta: WCAG 2.2 nível AA no jogo, na ementa, nas aulas e na página 404. Este documento conta o que foi conferido e o que falta. **Não é uma declaração de conformidade.**

## Conferido em 02/01/2027

- **Teste automático** (`testes/acessibilidade.mjs`, em todo pull request): axe-core com as regras WCAG 2.0 a 2.2, A e AA, mais boas práticas, em computador (1280 × 900), iPhone 13 emulado e 320 px, em português (com movimento reduzido) e inglês. Passa por início, mundo, caderno, selos, oficina livre, o rato, fontes, certificado, revisão, projeto, cada tipo de pergunta (mesas, contas, bancada e Python incluídos), antes de responder, com aviso e com acerto. Resultado: zero problemas.
- O mesmo teste reprova rolagem lateral e alvo de toque menor que 24 × 24 px.
- **Jogo inteiro** (`testes/jogo.mjs`): as 36 missões, o projeto, a oficina livre e as falhas de rede com "Tentar de novo".

## O que o jogo faz

- Tudo funciona por teclado; nada exige arrastar, mirar ou ter reflexo. A bola anda uma casa por vez, sem relógio.
- Nas mesas, as setas do teclado movem a bola ou giram a flecha da casa. No toque, há botões de direção. Cada casa diz ao leitor de tela onde fica, o que tem e para onde a flecha aponta.
- As luzes do fliperama acendem e apagam devagar, nunca piscam.
- Nas bancadas, todo resultado é texto ou tabela; curvas e barras só repetem os números escritos ao lado.
- O editor de Python é um campo de texto comum: Tab sai do campo, e o recuo tem botão próprio.
- Acerto, erro e meta cumprida têm símbolo e texto, além da cor.
- Texto maior, mais contraste, animações e sons nos ajustes. "Reduzir movimento" do sistema é respeitado.
- Sem tempo, ranking ou perda por ficar dias sem jogar.
- As aulas funcionam sem JavaScript.

## Falta

- Testar com leitores de tela de verdade (NVDA, VoiceOver e TalkBack).
- Testar com pessoas do público e em celulares reais, com zoom de 200%.

Encontrou uma barreira? Abra uma issue contando o aparelho, o navegador e a tela.
