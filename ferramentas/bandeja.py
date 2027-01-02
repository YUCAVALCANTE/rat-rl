"""A bandeja do mundo 8, no formato do Gymnasium. As contas são as mesmas de js/jogo/rl.js (bandejaPasso).
Estado: posição e velocidade da bola (dois números que variam sem degraus). Ações: 0 inclina para a esquerda, 1 deixa reta, 2 inclina para a direita.
Recompensa: 1 ponto por instante com a bola na faixa do centro (|x| < 0,2). Acaba se a bola cai (|x| > 1); aos 200 instantes, a partida é cortada (truncated)."""
import gymnasium as gym, numpy as np
DT, FORCA, ATRITO, VENTO, CENTRO, MAX = 0.1, 1.2, 0.05, 0.25, 0.2, 200
class Bandeja(gym.Env):
    def __init__(self):
        self.observation_space = gym.spaces.Box(-5, 5, (2,), np.float32); self.action_space = gym.spaces.Discrete(3)
    def reset(self, *, seed=None, options=None):
        super().reset(seed=seed); self.x, self.v, self.t = (self.np_random.random()-.5)*.8, 0., 0; return self._ver(), {}
    def _ver(self): return np.array([self.x, self.v], np.float32)
    def step(self, a):
        ruido = self.np_random.normal(); self.v += DT*(FORCA*(int(a)-1)+.6*self.x-ATRITO*self.v)+DT*VENTO*ruido; self.x += DT*self.v; self.t += 1
        caiu = bool(abs(self.x) > 1); return self._ver(), float(abs(self.x) < CENTRO), caiu, self.t >= MAX and not caiu, {}
def regra_simples(s):
    """A regra da Dona Mola: incline contra a posição somada a 0,8 da velocidade."""
    u = s[0]+.8*s[1]; return 0 if u > .05 else 2 if u < -.05 else 1
