# Rat.rl

**Tente. Erre. Tente melhor.** · *Try. Fail. Try better.*

Jogo gratuito e bilíngue (PT/EN) para aprender **aprendizado por reforço (reinforcement learning)** com Python, num fliperama de doze mesas: multi-armed bandits, UCB, Thompson Sampling, processos de decisão de Markov, equação de Bellman, Monte Carlo, SARSA, Q-learning, DQN, PPO, Dyna-Q, MCTS, reward hacking e RLHF. Sempre com várias sementes, comparação com uma regra simples e limites. É o 55º jogo da [Code Fauna](https://yucavalcante.com/code-fauna/).

- Jogar: https://yucavalcante.com/rat-rl/
- Ementa: https://yucavalcante.com/rat-rl/ementa/
- Aulas para ler, sem JavaScript: https://yucavalcante.com/rat-rl/aulas/

## O que tem

- 12 mundos, 36 missões, um caso novo em cada uma e um projeto final com nota. Cerca de 16 horas.
- **Mesas**: jogar máquinas que não explicam nada, desenhar a política com flechas, calcular o valor de cada casa, comparar jogadas aos pares como no RLHF.
- **Bancada**: preveja, escolha a configuração, treine o agente na hora e leia o caderno, com a média e a pior semente.
- **Python de verdade** no navegador (Pyodide).
- **Projeto final**: a pessoa desenha a própria mesa, e todos os passos usam essa mesa.
- **Oficina livre**: montar mesas, treinar agentes, usar as bancadas sem objetivo e baixar a mesa (PNG) e o caderno (CSV).
- Dois cadernos do Google Colab (`cadernos/`), com DQN e PPO em Gymnasium e Stable-Baselines3.
- Certificado, revisão espaçada, "Já sei um pouco" e conta.

## O que roda na hora e o que foi medido antes

Bandits, iteração de valor, Monte Carlo, SARSA, Q-learning, Dyna-Q, REINFORCE, corte do PPO no lançador e MCTS rodam no aparelho da pessoa (`js/jogo/rl.js`), com semente fixa: a mesma configuração dá sempre o mesmo resultado. As redes do mundo 8 e do mundo 9 foram treinadas antes, com `ferramentas/treinar_redes.py`, em cinco sementes por configuração. As curvas ficam em `conteudo/medidas.json`, e o jogo diz isso na tela.

## Como mexer

Site estático, sem etapa de build. Para abrir: `python3 -m http.server 8765` na raiz.

| Onde | O quê |
| --- | --- |
| `ferramentas/ato1.py` a `ato4.py`, `projeto_final.py` | missões e projeto, nos dois idiomas |
| `ferramentas/gerar_conteudo.py`, `gerar_paginas.py`, `gerar_cadernos.py` | escrevem `conteudo/jogo.json`, as páginas e os cadernos |
| `ferramentas/bandeja.py`, `treinar_redes.py` | a bandeja no formato do Gymnasium e o treino das redes |
| `ferramentas/arte/` | desenha o salão, as máquinas, os vidros e os personagens |
| `js/jogo/rl.js`, `labs.js` | os algoritmos e as contas das bancadas |
| `js/jogo/mesas.js`, `bancada.js`, `medidas.js` | os exercícios com mesas, as bancadas e os quadros de resultado |
| `js/jogo/oficina.js`, `montar.js`, `projeto.js` | a oficina livre, o editor de mesas e o projeto final |

## Testes

```sh
for g in conteudo paginas cadernos; do python3 ferramentas/gerar_$g.py --conferir; done
python3 ferramentas/conferir_respostas.py && python3 ferramentas/conferir_codigo.py && node ferramentas/conferir_exercicios.mjs
node testes/motor.mjs && node testes/niveis.mjs && node testes/esquema.mjs
mkdir -p code-fauna/js && echo "// vazio" > code-fauna/js/medicao.js
npm install --no-save playwright axe-core && python3 -m http.server 8765 &
node testes/jogo.mjs && node testes/conta.mjs && node testes/acessibilidade.mjs
```

## Licenças

Código sob AGPL-3.0 (`LICENSE`); conteúdo educacional e arte sob CC BY-NC-SA 4.0 (`LICENSE-CONTEUDO`). Fontes tipográficas sob SIL OFL (`fontes/`). Nome e logo seguem a política de marca da Code Fauna.
