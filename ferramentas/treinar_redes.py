"""Treina DQN e PPO (Stable-Baselines3) na bandeja, em cinco sementes por configuração, e guarda as curvas em conteudo/medidas.json.
As redes não rodam no navegador: o jogo mostra estas curvas e diz que foram calculadas antes.
Uso: python3 ferramentas/treinar_redes.py   (pede torch, stable-baselines3==2.9.2 e gymnasium==1.4.0; alguns minutos)"""
import json, os, sys, time
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
os.environ.setdefault("OMP_NUM_THREADS", "1")
sys.path.insert(0, str(Path(__file__).parent))
import numpy as np
SEM, PASSOS, CADA = 5, 30000, 1500
DQN_ = dict(learning_rate=1e-3, buffer_size=30000, learning_starts=500, batch_size=64, gamma=.97, train_freq=1, gradient_steps=1, target_update_interval=500, exploration_fraction=.4, exploration_final_eps=.05)
CFG = {"dqn": ("dqn", {}), "dqn-sem-replay": ("dqn", dict(buffer_size=1, batch_size=1, learning_starts=1)), "dqn-sem-alvo": ("dqn", dict(target_update_interval=1)),
       "ppo": ("ppo", {}), "ppo-sem-corte": ("ppo", dict(clip_range=1e9)), "ppo-passo-grande": ("ppo", dict(learning_rate=2e-2)), "ppo-passo-grande-sem-corte": ("ppo", dict(learning_rate=2e-2, clip_range=1e9))}
def avaliar(f, n=20, base=10_000):
    from bandeja import Bandeja
    e = Bandeja(); P = []
    for k in range(n):
        s, _ = e.reset(seed=base+k); t = 0; fim = False
        while not fim: s, r, a, b, _ = e.step(f(s)); t += r; fim = a or b
        P.append(t)
    return float(np.mean(P))
def um(k):
    nome, sem = k
    import torch; torch.set_num_threads(1)
    from stable_baselines3 import DQN, PPO; from stable_baselines3.common.callbacks import BaseCallback
    from bandeja import Bandeja
    alg, x = CFG[nome]; curva = []; t0 = time.time()
    class Olho(BaseCallback):
        def _on_step(s):
            if s.num_timesteps % CADA == 0: curva.append(avaliar(lambda o: int(s.model.predict(o, deterministic=True)[0]), 10))
            return True
    m = DQN("MlpPolicy", Bandeja(), seed=sem, **{**DQN_, **x}) if alg == "dqn" else PPO("MlpPolicy", Bandeja(), seed=sem, **{**dict(gamma=.97, n_steps=1000, batch_size=50, n_epochs=10, learning_rate=3e-4), **x})
    m.learn(PASSOS, callback=Olho()); return nome, sem, curva, avaliar(lambda o: int(m.predict(o, deterministic=True)[0]), 50), time.time()-t0
if __name__ == "__main__":
    from bandeja import regra_simples
    saida = {"passos": PASSOS, "cada": CADA, "sementes": SEM, "simples": avaliar(regra_simples, 200), "acaso": avaliar((lambda g: lambda s: int(g.integers(3)))(np.random.default_rng(1)), 200), "redes": {}}
    with ProcessPoolExecutor(4) as ex:
        for nome, sem, c, f, seg in ex.map(um, [(n, s) for n in CFG for s in range(1, SEM+1)]):
            d = saida["redes"].setdefault(nome, {"curvas": [], "final": []}); d["curvas"].append([round(v, 1) for v in c]); d["final"].append(round(f, 1)); print(nome, sem, round(f, 1), f"{seg:.0f}s", flush=True)
    (Path(__file__).resolve().parent.parent/"conteudo/medidas.json").write_text(json.dumps(saida, separators=(",", ":")), encoding="utf-8")
