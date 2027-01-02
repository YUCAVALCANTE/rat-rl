"""Gera os dois cadernos do Google Colab (cadernos/*.ipynb), para treinar fora do jogo as redes que o navegador não treina: DQN e PPO.
O ambiente é o mesmo do jogo (ferramentas/bandeja.py), copiado para dentro do caderno.
Uso: python3 ferramentas/gerar_cadernos.py [--conferir]
     python3 ferramentas/gerar_cadernos.py --rodar 08     roda as células aqui, sem o Colab (pede stable-baselines3, gymnasium e matplotlib)"""
import json, sys
from pathlib import Path
RAIZ = Path(__file__).resolve().parent.parent
AMBIENTE = (RAIZ / "ferramentas/bandeja.py").read_text(encoding="utf-8").strip()
M, P = "markdown", "code"
LINK = "https://yucavalcante.com/rat-rl/#/mundo/"
INSTALAR = '%pip install -q "gymnasium==1.4.0" "stable-baselines3==2.9.2"'
MEDIR = '''def avaliar(decidir, partidas=20, base=10_000):
    """Joga partidas que o treino nunca viu (as sementes começam em base) e devolve a média de pontos."""
    mesa, pontos = Bandeja(), []
    for k in range(partidas):
        estado, _ = mesa.reset(seed=base + k)
        total, fim = 0, False
        while not fim:
            estado, premio, caiu, cortou, _ = mesa.step(decidir(estado))
            total, fim = total + premio, caiu or cortou
        pontos.append(total)
    return float(np.mean(pontos))

sorte = np.random.default_rng(1)
acaso = avaliar(lambda s: int(sorte.integers(3)), 100)
simples = avaliar(regra_simples, 100)
print(f"ao acaso: {acaso:.1f}   regra da Dona Mola: {simples:.1f}   (máximo: 200)")'''
CURVA = '''from stable_baselines3.common.callbacks import BaseCallback

class Curva(BaseCallback):
    """A cada 2.000 jogadas, para e mede sem explorar. É essa nota que conta, e não a do treino."""
    def __init__(self):
        super().__init__()
        self.x, self.y = [], []

    def _on_step(self):
        if self.num_timesteps % 2000 == 0:
            self.x.append(self.num_timesteps)
            self.y.append(avaliar(lambda s: int(self.model.predict(s, deterministic=True)[0]), 5))
        return True'''
def grafico(nome): return f'''import matplotlib.pyplot as plt

for semente, c in curvas.items():
    plt.plot(c.x, c.y, label=f"{nome}, semente {{semente}}")
plt.axhline(simples, color="black", linestyle="--", label="regra simples")
plt.axhline(acaso, color="gray", linestyle=":", label="ao acaso")
plt.xlabel("jogadas de treino"); plt.ylabel("pontos por partida, sem explorar"); plt.legend(); plt.show()'''
ABRE = lambda n, mundo, pt, en: (M, f"# {pt[0]}\nContinuação do mundo **{mundo[0]}** do [Rat.rl]({LINK}{n}). {pt[1]} Rode uma célula por vez, com Shift + Enter.\n\n*Continues the **{mundo[1]}** world of Rat.rl. {en} Run one cell at a time with Shift + Enter.*")
CADERNOS = {
"08-dqn-no-gymnasium": [
 ABRE(8, ("Mesa grande", "Big Table"), ("DQN na bandeja do Rat", "Aqui a DQN treina de verdade, na mesma bandeja do jogo. Não precisa de placa de vídeo, e cada treino leva poucos minutos."), "Here DQN really trains, on the game's own tray. No graphics card needed, and each run takes a few minutes."),
 (P, INSTALAR),
 (M, "## 1. A mesa\nTodo ambiente do Gymnasium tem `reset`, que começa a partida, e `step`, que faz uma jogada. O `step` devolve cinco coisas: o estado, a recompensa, se a partida **acabou** (`terminated`), se foi **cortada** pelo limite de tempo (`truncated`) e um dicionário de extras.\n\nSão dois finais diferentes. Cair é o fim de verdade. Ser cortado aos 200 instantes não quer dizer que o futuro valia zero.\n\n*Every Gymnasium environment has `reset` and `step`. A game can end for real (`terminated`) or be cut short by the time limit (`truncated`), and learning must treat the two differently.*"),
 (P, AMBIENTE),
 (P, 'from gymnasium.utils.env_checker import check_env\n\ncheck_env(Bandeja(), skip_render_check=True)\nmesa = Bandeja()\nestado, _ = mesa.reset(seed=7)\nprint("estado inicial: posição %.2f, velocidade %.2f" % tuple(estado))\nprint("uma jogada:", mesa.step(2))'),
 (M, "## 2. Primeiro, as duas réguas\nAntes de treinar, meça o acaso e a regra de uma linha da Dona Mola. Sem elas, a nota da rede não quer dizer nada.\n\n*Before training, measure random play and Mrs. Spring's one-line rule. Without them, the network's score means nothing.*"),
 (P, MEDIR),
 (M, "## 3. Treinar com duas sementes\n`buffer_size` é a memória de repetição. `target_update_interval` diz de quantas em quantas jogadas a rede-alvo é copiada. `exploration_fraction` diz em que parte do treino o epsilon cai.\n\n*`buffer_size` is the replay memory, `target_update_interval` how often the target network is copied, and `exploration_fraction` the share of training over which epsilon falls.*"),
 (P, CURVA),
 (P, 'from stable_baselines3 import DQN\n\ncurvas, agentes = {}, {}\nfor semente in (1, 2):\n    curvas[semente] = Curva()\n    agentes[semente] = DQN("MlpPolicy", Bandeja(), seed=semente, learning_rate=1e-3, buffer_size=30_000, learning_starts=500,\n                           batch_size=64, gamma=0.97, train_freq=1, target_update_interval=500,\n                           exploration_fraction=0.4, exploration_final_eps=0.05)\n    agentes[semente].learn(20_000, callback=curvas[semente])\n    print("semente", semente, "nota final:", avaliar(lambda s: int(agentes[semente].predict(s, deterministic=True)[0]), 50))'),
 (P, grafico("DQN")),
 (M, "## 4. Tire uma peça\nRode de novo a célula do treino com `target_update_interval=1`, que é o mesmo que ficar sem rede-alvo. No jogo, com 30.000 jogadas, três das cinco sementes terminaram perto de 4 pontos. Duas sementes são pouco para concluir: aumente a lista.\n\n*Train again with `target_update_interval=1`, which is the same as having no target network. In the game, three of five seeds ended near 4 points. Two seeds aren't enough to conclude anything, so add more.*"),
 (M, "## 5. Outra mesa pronta\nO Gymnasium já vem com outras. No `CartPole-v1`, a tarefa é equilibrar um bastão em cima de um carrinho, e a nota máxima é 500. Vinte mil jogadas costumam ser pouco: olhe a nota e decida se vale treinar mais.\n\n*Gymnasium ships with other environments. `CartPole-v1` balances a pole on a cart, with a top score of 500. Twenty thousand moves are often too few.*"),
 (P, 'import gymnasium as gym\nfrom stable_baselines3.common.evaluation import evaluate_policy\nfrom stable_baselines3.common.monitor import Monitor\n\ncarrinho = DQN("MlpPolicy", "CartPole-v1", seed=1, learning_rate=1e-3, learning_starts=1000, target_update_interval=500,\n               exploration_fraction=0.3, exploration_final_eps=0.05)\ncarrinho.learn(20_000)\nmedia, desvio = evaluate_policy(carrinho, Monitor(gym.make("CartPole-v1")), n_eval_episodes=20)\nprint(f"CartPole: {media:.0f} de 500, com desvio de {desvio:.0f}")'),
 (M, "## Antes de acreditar na nota\n- Foram quantas sementes? Mostre todas, não só a melhor.\n- A regra simples ganha? Se empata, fique com ela.\n- A nota foi medida sem explorar e em partidas novas?\n\n*How many seeds? Does the simple rule win? Was the score measured without exploring, on new games?*")],
"09-ppo-no-gymnasium": [
 ABRE(9, ("Estilo", "Style"), ("PPO na bandeja do Rat", "Aqui o PPO treina de verdade, e dá para desligar o corte e ver o que acontece. Não precisa de placa de vídeo."), "Here PPO really trains, and you can switch the clipping off and see what happens. No graphics card needed."),
 (P, INSTALAR),
 (M, "## 1. A mesa\nÉ a mesma bandeja do mundo 8, no formato do Gymnasium.\n\n*The same tray as world 8, in Gymnasium's format.*"),
 (P, AMBIENTE),
 (M, "## 2. Primeiro, as duas réguas\n*First, two yardsticks: random play and a simple rule.*"),
 (P, MEDIR),
 (M, "## 3. Treinar o PPO\n`n_steps` é o tamanho do lote jogado antes de cada ajuste. `n_epochs` diz quantas vezes o lote é reaproveitado. `clip_range` é o corte: quanto a chance de uma ação pode mudar e ainda ser incentivada.\n\n*`n_steps` is the batch played before each update, `n_epochs` how many times it is reused, and `clip_range` is the clipping: how far an action's chance may move and still be encouraged.*"),
 (P, CURVA),
 (P, 'from stable_baselines3 import PPO\n\ndef treinar(semente, **mudancas):\n    opcoes = dict(gamma=0.97, n_steps=1000, batch_size=50, n_epochs=10, learning_rate=3e-4, clip_range=0.2)\n    agente, curva = PPO("MlpPolicy", Bandeja(), seed=semente, device="cpu", **{**opcoes, **mudancas}), Curva()\n    agente.learn(20_000, callback=curva)\n    nota = avaliar(lambda s: int(agente.predict(s, deterministic=True)[0]), 50)\n    return agente, curva, nota\n\ncurvas = {}\nfor semente in (1, 2):\n    agente, curvas[semente], nota = treinar(semente)\n    print("semente", semente, "nota final:", nota)'),
 (P, grafico("PPO")),
 (M, "## 4. Passo grande, com e sem corte\nNo jogo, com passo de 0,02, quatro das cinco sementes fracassaram **mesmo com o corte**. O corte ajuda a não exagerar, mas não conserta um passo grande demais. Confira aqui:\n\n*In the game, with a step of 0.02, four of five seeds failed **even with clipping**. Clipping helps avoid overdoing it, but it can't fix a step that's far too large. Check it here:*"),
 (P, 'for nome, mudancas in {"passo grande, com corte": dict(learning_rate=2e-2), "passo grande, sem corte": dict(learning_rate=2e-2, clip_range=1e9)}.items():\n    print(nome, [round(treinar(semente, **mudancas)[2], 1) for semente in (1, 2)])'),
 (M, "## 5. A política é uma chance, e não uma ordem\nO PPO aprende a probabilidade de cada ação. Aqui dá para ver a chance em três posições da bola, parada.\n\n*PPO learns the chance of each action. Here it is for three ball positions, standing still.*"),
 (P, 'import torch\n\nfor x in (-0.5, 0.0, 0.5):\n    estado = torch.tensor([[x, 0.0]], dtype=torch.float32)\n    chances = agente.policy.get_distribution(estado).distribution.probs[0].tolist()\n    print(f"bola em {x:+.1f}:", {acao: f"{c:.0%}" for acao, c in zip(("esquerda", "reta", "direita"), chances)})'),
 (M, "## Para continuar\nTroque `Bandeja()` por um ambiente seu. Ele só precisa de `reset`, `step`, `observation_space` e `action_space`, e de passar no `check_env` do Gymnasium. Comece com um que você saiba resolver à mão, para perceber quando o agente estiver errado.\n\n*Swap `Bandeja()` for an environment of your own. Start with one you can solve by hand, so you can tell when the agent is wrong.*")]}
def celula(k, tipo, s):
    c = {"cell_type": tipo, "id": f"c{k}", "metadata": {}, "source": s.splitlines(keepends=True)}
    return {**c, "execution_count": None, "outputs": []} if tipo == P else c
saida = {n + ".ipynb": json.dumps({"cells": [celula(k, *c) for k, c in enumerate(cs)], "metadata": {"colab": {"name": n + ".ipynb", "provenance": []}, "kernelspec": {"display_name": "Python 3", "name": "python3"}, "language_info": {"name": "python"}}, "nbformat": 4, "nbformat_minor": 5}, ensure_ascii=False, indent=1) + "\n" for n, cs in CADERNOS.items()}
if "--rodar" in sys.argv:
    import matplotlib; matplotlib.use("Agg")
    nome = next(n for n in CADERNOS if n.startswith(sys.argv[sys.argv.index("--rodar") + 1])); esp = {}
    for t, s in CADERNOS[nome]:
        if t == P and s[0] not in "%!": exec(compile(s, nome, "exec"), esp)
    sys.exit()
errado = []
for n, s in saida.items():
    f = RAIZ / "cadernos" / n
    if "--conferir" in sys.argv: (not f.exists() or f.read_text(encoding="utf-8") != s) and errado.append(n)
    else: f.parent.mkdir(exist_ok=True); f.write_text(s, encoding="utf-8")
if errado: sys.exit("fora de dia (rode python3 ferramentas/gerar_cadernos.py): " + ", ".join(errado))
print(f"{len(saida)} cadernos " + ("em dia" if "--conferir" in sys.argv else "gerados"))
