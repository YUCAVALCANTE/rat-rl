"""Gera todas as imagens do jogo em img/. Uso: python3 ferramentas/arte/pecas.py [grupo ...]  (sem grupo, gera tudo; leva uns 3 minutos)
Precisa de: pip install resvg-py scipy shapely fonttools brotli pillow numpy"""
import sys
from concurrent.futures import ProcessPoolExecutor as Ex
from pathlib import Path; from maquinas import *
IMG = str(Path(__file__).resolve().parents[2]/'img')
OL = (OC, 3)
def solta(w, h, vb, f, arq, esc=1.5, seed=3, tam=None, q=86): R = Pilha(w, h, '#fff', esc, vb, seed, True); f(R); a, al = R.fim(); grava(a, f'{IMG}/{arq}', al, q, tam)
def cheia(w, h, f, arq, esc=1.5, seed=3, q=82, cor=VIN): R = Pilha(w, h, cor, esc, None, seed); f(R); grava(R.fim()[0], f'{IMG}/{arq}', None, q)
def medalhao(R, cor, f, r_=70):
    R.camada(el(0, 0, r_), '#dfe4e8', 'cromo', b=10, alt=3, cont=OL); R.camada(el(0, 0, r_-12), cor, 'aero', b=18, alt=0, cont=(OC, 2), arte=''.join(f'<path d="M0 0L{90*math.cos(t):.0f} {90*math.sin(t):.0f}L{90*math.cos(t+.2):.0f} {90*math.sin(t+.2):.0f}Z" fill="#fff" opacity=".10"/>' for t in (2*math.pi*i/16 for i in range(16)))); f(R)
c0 = lambda R: Cx(R, 0, 0)
def chave(R, x, y, e, a): Cx(R, x, y, e, a)('<path d="M-9 60V-64L-26 -80L-28 -110L-10 -124V-96H10V-124L28 -110L26 -80L9 -64V60A9 9 0 0 1 -9 60Z"/>', '#e0e5e8', 'cromo', b=8, alt=4, cont=OL)
def volta(R, r_=27, w=11, cor=AMA): c0(R)(arc(0, 0, r_, -60, 210, w)+g(F([(-13,-9,1), (13,-9,1), (0,12,1)], '#000', n=2), r_*math.cos(math.radians(-60)), r_*math.sin(math.radians(-60)), 1, 200), cor, 'lampada', b=5, cont=OL)
def caderno(R, e=1): c = Cx(R, 0, 0, e); c(ret(-34, -42, 72, 88, 7), VIN, 'aero', b=7, alt=4, cont=OL); c(ret(-26, -35, 58, 74, 4), CRE, b=3, alt=1, cont=(OC, 1.6)); c(''.join(tr([(-10, -20+i*14), (24, -20+i*14)], 4) for i in range(4)), '#8a5a38', 'liso', b=1, alt=0, sombra=0); mola(c, [(-32, -38), (-32, 42)], 9, 11, 6)
def setas2(R): c = c0(R); [c(g(F([(-30,-7,1), (6,-7,1), (6,-18,1), (30,0,1), (6,18,1), (6,7,1), (-30,7,1)], '#000', n=2), 0, y, 1, a), cor, 'lampada', b=5, cont=OL) for y, a, cor in ((-17, 0, AMA), (17, 180, CRE))]
def alvo(R): c = c0(R); [c(el(0, 0, q), cor, b=5, alt=2, cont=(OC, 2)) for q, cor in ((38, CRE), (27, LAR), (15, CRE))]; bola(c, 2, -2, 9)
def chaves(R): c0(R)(letra('{ }', 0, 22, 66, 'forte'), AMA, 'aero', b=5, cont=OL)
def tres(R): c = c0(R); [c(estrela(x, y, 20, 9), AMA, 'lampada', b=5, cont=(OC, 2.4)) for x, y in ((-25, 12), (25, 12), (0, -20))]
def icone_(n, e=.9):
    def f(R): ic(type('D', (), {'camada': lambda s, m, cor, mat='lata', arte='', **k: R.camada(g(m, 0, 0, e), cor, mat, arte=g(arte, 0, 0, e) if arte else '', **k), 'tinta': lambda s, m, f=1.: R.tinta(g(m, 0, 0, e), f)})(), n)
    return f
SELOS = {'primeira': (VIN, icone_(1)), 'ato-1': (TUR2, icone_(2)), 'ato-2': ('#a5411a', icone_(4)), 'ato-3': (ROX, icone_(8)), 'ato-4': (VIN, icone_(11)), 'cacador': (TUR2, lambda R: bumper(R, 0, 0, 38, LAR)), 'provas': ('#1b2f5c', chaves), 'transferir': (ROX, setas2), 'calibrado': (TUR2, alvo), 'revisao': (VIN, volta), 'sequencia': ('#1b2f5c', tres), 'projeto': ('#a5411a', icone_(12)), 'oficina': (TUR2, lambda R: chave(R, 0, 20, .52, 38))}
def papel_(R): c = c0(R); c(ret(-58, -44, 116, 84, 5), CRE, 'aero', b=5, alt=5, cont=OL, arte=ret(-50, -36, 100, 68, 3, 'none', f'stroke="{VIN}" stroke-width="3"')); c(''.join(tr([(-34, y), (b, y)], 4.5) for y, b in ((-20, 34), (-5, 20), (9, 8))), VIN, 'liso', b=1, alt=0, sombra=0); c(F([(26,24,1), (20,62,1), (36,50,1), (52,62,1), (46,24,1)], '#000', n=2), LAR, 'aero', b=4, cont=(OC, 2.4)); c(estrela(36, 20, 23, 17, 10), AMA, 'metal', b=6, cont=OL)
def caixa_(R): c = c0(R); chave(R, -16, -6, .42, -24); chave(R, 22, -4, .38, 20); c(ret(-54, -6, 108, 56, 8), LAR, 'aero', b=10, alt=6, cont=OL); c(ret(-54, 8, 108, 8, 0), VIN, 'liso', b=2, alt=0, sombra=0); c(ret(-14, 2, 28, 20, 4), '#dfe4e8', 'cromo', b=4, alt=2, cont=(OC, 2.4))
def cartoes(R): c = c0(R); [Cx(R, 0, 0, 1, a)(ret(-34, -44, 68, 88, 7), cor, 'aero', b=5, alt=4, cont=OL) for a, cor in ((-14, TUR), (8, CRE))]; volta(R, 18, 8, LAR)
def trofeu(R): c = c0(R); c(tr([(-26,-28), (-50,-24), (-40,4), (-16,8)], 8)+tr([(26,-28), (50,-24), (40,4), (16,8)], 8), AMA, 'metal', b=4, cont=(OC, 2.6)); c(F([(-32,-44,1), (32,-44,1), (26,0), (8,18), (-8,18), (-26,0)], '#000'), AMA, 'metal', b=14, alt=4, cont=OL); c(ret(-7, 14, 14, 18, 2), AMA, 'metal', b=4, cont=(OC, 2.4)); c(ret(-28, 30, 56, 18, 4), VIN, 'aero', b=5, cont=OL); c(estrela(0, -18, 15, 7), CRE, 'aero', b=4, cont=(OC, 2))
def medidor(R):
    c = c0(R); c('<path d="M-52 30A52 52 0 0 1 52 30Z"/>', '#dfe4e8', 'cromo', b=7, alt=4, cont=OL); [c(arc(0, 28, 34, a, a+48, 15, ponta='butt'), cor, 'lampada', b=4, alt=0, sombra=0, cont=(OC, 1.6)) for a, cor in ((-176, LAR), (-116, AMA), (-56, TUR))]; c(tr([(0, 26), (22, -8)], 7), OC, 'liso', b=2, alt=3); c(el(0, 27, 10), VIN, 'aero', b=6, alt=3, cont=(OC, 2.4))
MESA = {'oficina': caixa_, 'revisao': cartoes, 'diario': lambda R: caderno(R, 1.15), 'conquistas': trofeu, 'diagnostico': medidor, 'certificado': papel_}
def ralo(R): c = c0(R); c(el(0, 0, 36), '#dfe4e8', 'cromo', b=7, alt=3, cont=OL); c(el(0, 0, 27), OC, 'liso', b=12, alt=0, sombra=0, cont=(OC, 2)); c(arc(0, 0, 19, 20, 160, 5), '#5d4a52', 'liso', b=2, alt=0, sombra=0)
def saida(R): c = c0(R); c(ret(-36, -36, 72, 72, 12), AMA, 'lampada', b=14, alt=3, cont=OL); c(estrela(0, 2, 27, 12), CRE, 'aero', b=6, alt=3, cont=(OC, 2.6))
def parede(R): c = c0(R); c(ret(-37, -37, 74, 74, 9), '#8a4f24', 'madeira', b=10, alt=5, cont=OL); [c(el(a, b, 5), '#dfe4e8', 'cromo', b=4, alt=1, cont=(OC, 1.6)) for a in (-25, 25) for b in (-25, 25)]
def alav(R): c = c0(R); c(ret(-36, -16, 72, 32, 8), '#dfe4e8', 'cromo', b=7, alt=3, cont=OL); mola(c, [(-22, 0), (22, 0)], 12, 9, 6)
PECAS = {'bola': lambda R: bola(c0(R), 0, 0, 32), 'bumper': lambda R: bumper(R, 0, 0, 35, LAR), 'bumper-2': lambda R: bumper(R, 0, 0, 35, TUR), 'ralo': ralo, 'saida': saida, 'parede': parede, 'mola': alav, 'ficha': lambda R: ficha(c0(R), 0, 0, 34)}
def logo(R):
    for s_, x, cor, t in (('Rat', 190, AMA, 220), ('.rl', 438, CRE, 150)):
        m = letra(s_, x+(14 if s_ == '.rl' else 8), 196, t); R.camada(m, '#dfe4e8', 'cromo', b=6, alt=7, cont=('#dfe4e8', 9)) if 0 else None
        R.camada(g(m, 0, 0), OC, 'liso', b=2, alt=8, cont=(OC, 13)); R.camada(m, '#dfe4e8', 'cromo', b=5, alt=0, sombra=0, cont=('#e9eef1', 7)); R.camada(m, VIN, 'liso', b=2, alt=0, sombra=0, cont=(VIN, 2.5)); R.camada(m, cor, 'lampada', b=12, alt=1, sombra=0)
def palco(R, com=True, w=900, h=860, cx=450, cy=430, k=1.):
    raios(R, 1, cx, cy, 24, w, h)
    for q, cor in ((352, OC), (342, AMA), (322, TUR2), (306, TUR)): R.camada(el(cx, cy, q*k), cor, 'aero', b=14, alt=0, sombra=0)
    R.camada(''.join(f'<path d="M{cx} {cy}L{cx+306*k*math.cos(a):.0f} {cy+306*k*math.sin(a):.0f}A{306*k} {306*k} 0 0 1 {cx+306*k*math.cos(a+math.pi/18):.0f} {cy+306*k*math.sin(a+math.pi/18):.0f}Z"/>' for a in (2*math.pi*i/18 for i in range(18))), '#2fb0ae', 'liso', b=1, alt=0, sombra=0); luz_(R, [(cx+332*k*math.cos(a), cy+332*k*math.sin(a)) for a in (2*math.pi*i/36 for i in range(36))], 9*k)
def cena_casa(R):
    palco(R); R.camada(F([(-30,724), (200,696), (450,688), (700,696), (930,724), (930,900,1), (-30,900,1)], '#000'), '#b0713a', 'madeira', b=10, alt=6, cont=OL)
    bumper(R, 96, 122, 62, LAR); bumper(R, 806, 112, 52, AMA); bumper(R, 70, 600, 46, TUR); bumper(R, 836, 596, 50, LAR); trilhos(R, [(-20, 330), (60, 300), (86, 210), (190, 60), (260, -20)], 34, 9, 8, '#3a0b17'); flipper(R, 150, 764, 14, 1.); fl = lambda m, cor, mat='aero', **z: R.camada(g(m, 750, 764, 1, -14, -1), cor, mat, **z)
    fl(F([(-20,0),(0,-21),(70,-14),(136,-9),(146,0),(136,9),(70,14),(0,21)], '#000'), LAR, b=8, alt=10, cont=OL); fl(F([(-13,0),(0,-13),(70,-7),(132,-3.5),(132,3.5),(70,7),(0,13)], '#000'), CRE, b=6, alt=3, cont=(OC, 1.6)); fl(el(0, 0, 8), '#dfe4e8', 'cromo', b=6, alt=3, cont=(OC, 1.4))
def letreiro(k):
    a, b = [(TUR2, '#14807f'), ('#a5411a', '#bd5222'), (ROX, ROX2), ('#1b2f5c', '#26407a')][k-1]
    def f(R):
        R.camada(Z([(20,26), (40,10), (540,10), (560,26), (560,104), (540,120), (40,120), (20,104)]), '#dfe4e8', 'cromo', b=8, alt=6, cont=OL); R.camada(Z([(32,32), (46,22), (534,22), (548,32), (548,98), (534,108), (46,108), (32,98)]), a, 'aero', b=10, alt=0, cont=(OC, 2.4), arte=''.join(f'<path d="M290 130L{290+500*math.cos(t):.0f} {130+500*math.sin(t):.0f}L{290+500*math.cos(t+.1):.0f} {130+500*math.sin(t+.1):.0f}Z" fill="{b}"/>' for t in (math.pi+i*.2 for i in range(16))))
        luz_(R, [(x, y) for y in (16, 114) for x in range(60, 540, 46)], 6)
    solta(580, 130, None, f, f'letreiro-{k}.webp', 1.4, k)
def og(R):
    palco(R, w=1200, h=630, cx=860, cy=310, k=.86); R.camada(F([(-30,540), (400,520), (860,512), (1230,530), (1230,700,1), (-30,700,1)], '#000'), '#b0713a', 'madeira', b=10, alt=6, cont=OL); bumper(R, 1130, 92, 50, LAR); bumper(R, 500, 470, 44, AMA); ratao(R, 860, 588, 1.16, humor='feliz')
    R.w, R.h = 1200, 630; D = Desl(R, -6, 96); logo(D); R.tinta(letra('Aprendizado por reforço', 268, 390, 38, 'forte', cor=CRE)+letra('do zero ao PPO', 268, 434, 38, 'forte', cor=AMA))
def pose(n):
    """O Rat nas telas: pensando, apontando para a mesa, com lápis, em festa (acertou) e procurando a bola no ralo (404)."""
    def f(R):
        c = Cx(R, 0, 0); L2 = (OC, 2.6)
        if n == 'pensa':
            ratao(R, 0, 0, bola_=False, olhar=(5, -5), bracos=([(-70,-220), (-116,-184), (-70,-150), (-20,-152)], [(68,-206), (112,-164), (138,-178), (126,-214), (64,-228)]))
            c(el(54,-232,15,14)+''.join(F(tubo([(56,-234+j*8), (40,-240+j*8), (26,-238+j*7)], 6, 4.4), '#000') for j in range(3)), ROSA, b=6, cont=L2)
        elif n == 'aponta':
            ratao(R, 0, 0, bola_=False, olhar=(-6, 0), bracos=([(-70,-220), (-118,-218), (-132,-236)], [(70,-220), (112,-182), (100,-130)]))
            c(F(tubo([(-136,-238), (-152,-246), (-168,-254)], 7, 5), '#000'), ROSA, b=5, cont=L2)
        elif n == 'lapis':
            ratao(R, 0, 0, bola_=False, olhar=(-2, 7), bracos=([(-70,-220), (-118,-176), (-58,-142)], [(70,-220), (118,-180), (52,-150)]))
            b = lousa(R, -14, -118, 124, 88, -5); b(''.join(tr([(-46, -24+i*16), (18 if i < 3 else -8, -24+i*16)], 4) for i in range(4)), '#8a5a38', 'liso', b=1, alt=0, sombra=0)
            k = Cx(R, 44, -142, 1, 38); k(ret(-7, -62, 14, 62, 3), AMA, 'aero', b=5, alt=4, cont=L2); k(F([(-7,0,1), (7,0,1), (0,18,1)], '#000', n=2), CRE, b=3, cont=L2); k(ret(-7, -72, 14, 12, 4), ROSA, b=4, cont=L2)
            c(el(56,-152,15,13)+''.join(F(tubo([(58,-160+j*8), (46,-164+j*8), (38,-160+j*8)], 6, 4.4), '#000') for j in range(3)), ROSA, b=6, cont=L2); c(el(-74,-112,13,15)+''.join(F(tubo([(-74,-120+j*8), (-62,-122+j*8), (-54,-119+j*8)], 6, 4.4), '#000') for j in range(3)), ROSA, b=6, cont=L2)
        elif n == 'festa':
            ratao(R, 0, 0, humor='feliz', bola_=False, bracos=([(-70,-220), (-124,-236), (-134,-300)], [(70,-220), (124,-236), (140,-306)])); bola(c, 148, -352, 34)
            [c(estrela(x, y, q, q*.45), AMA, 'lampada', b=5, cont=(OC, 2.4)) for x, y, q in ((-140,-392,24), (196,-252,18), (-148,-214,14))]
    return lambda: solta(400, 484, (-172, -450, 400, 484), f, f'rat-{n}.webp')
def no_ralo(R):
    """O Rat debruçado no ralo, com a lanterna, atrás da bola que sumiu."""
    c = Cx(R, 0, 0); c(el(0, 20, 190, 46), '#dfe4e8', 'cromo', b=12, alt=6, cont=OL); c(el(0, 18, 160, 34), OC, 'liso', b=14, alt=0, sombra=0, cont=(OC, 2)); R.camada(el(-62, 20, 66, 19), '#8a6a34', 'liso', b=10, alt=0, sombra=0); R.camada(el(-62, 20, 48, 13), '#f2cf72', 'liso', b=8, alt=0, sombra=0)
    ratao(R, -6, -36, .82, humor='preocupa', bola_=False, olhar=(4, 9), bracos=([(-70,-220), (-126,-176), (-150,-90)], [(70,-220), (122,-170), (128,-76)]))
    k = Cx(R, -142, -106, .8, 52); k(ret(-40, -12, 50, 24, 6), AMA, 'metal', b=8, alt=4, cont=OL); k(ret(8, -18, 26, 36, 6), LAR, 'metal', b=8, alt=4, cont=OL); k(el(35, 0, 7, 17), '#fff3b8', 'lampada', b=5, cont=OL)
CORM = {'a': (VIN, LAR), 'b': (TUR2, AMA), 'c': (ROX, TUR), 'd': ('#a5411a', VIN), 'e': ('#1b2f5c', LAR)}
def tarefas():
    T = {}
    for h_ in ('normal', 'pisca', 'feliz', 'preocupa'): s = '' if h_ == 'normal' else f'-{h_}'; T['bichos', f'rat{s}'] = lambda h_=h_, s=s: solta(400, 484, (-172, -450, 400, 484), lambda R: ratao(R, 0, 0, humor=h_), f'rat{s}.webp')
    for n_ in ('pensa', 'aponta', 'lapis', 'festa'): T['poses', n_] = pose(n_)
    T['poses', 'ralo'] = lambda: solta(440, 480, (-210, -400, 440, 480), no_ralo, 'rat-no-ralo.webp')
    T['bichos', 'mola'] = lambda: solta(400, 440, (-190, -416, 400, 440), lambda R: tartaruga(R, 0, 0), 'mola.webp'); T['bichos', 'zip'] = lambda: solta(440, 440, (-200, -240, 440, 440), lambda R: beijaflor(R, 0, 0), 'zip.webp'); T['bichos', 'placar'] = lambda: solta(340, 300, (-170, -150, 340, 300), lambda R: placar(R, 0, 0, txt='888'), 'placar.webp')
    for p_ in (0, 1): T['bichos', f'corre{p_}'] = lambda p_=p_: solta(380, 150, (-205, -138, 380, 150), lambda R: ratinho(R, 0, 0, 1, p_), f'rat-corre-{p_}.webp', 1)
    def ret_(nome, cor, f): return lambda: solta(200, 200, (-100, -100, 200, 200), lambda R: (R.camada(el(0, 0, 97), '#dfe4e8', 'cromo', b=8, alt=0, cont=(OC, 2)), R.camada(el(0, 0, 86), cor, 'aero', b=12, alt=0, cont=(OC, 2)), f(R), [setattr(R, 'A', R.A*R._r(el(0, 0, 98.5))[..., 3])]), f'retrato-{nome}.webp', 1.4)
    for h_, s in (('normal', ''), ('feliz', '-feliz'), ('preocupa', '-preocupa')): T['bichos', f'r{h_}'] = ret_('rat'+s, TUR, lambda R, h_=h_: ratao(R, 0, 232, .68, humor=h_))
    T['bichos', 'rm'] = ret_('mola', LAR, lambda R: tartaruga(R, 0, 254, .74)); T['bichos', 'rz'] = ret_('zip', VIN, lambda R: beijaflor(R, -34, 46, .62)); T['bichos', 'rp'] = ret_('placar', ROX, lambda R: placar(R, 0, 10, .5, '888'))
    for n in range(1, 13):
        def um(n=n):
            v = vidro(n, 1.6); grava(v, f'{IMG}/vidro-{n:02d}.webp', None, 82)
            for e_ in ('pano', 'traco', 'pronto'): a, al = maquina(n, e_, v, 1.5); grava(a, f'{IMG}/maquina-{n:02d}-{e_}.webp', al, 82)
        T['mundos', f'{n}'] = um
    for k, (cor, f) in SELOS.items(): T['selos', k] = lambda k=k, cor=cor, f=f: solta(160, 160, (-80, -80, 160, 160), lambda R: medalhao(R, cor, f), f'selos/{k}.webp', 1.25)
    for k, f in MESA.items(): T['mesa', k] = lambda k=k, f=f: solta(160, 160, (-72, -72, 144, 144), f, f'mesa/{k}.webp', 1.5)
    for k, f in PECAS.items(): T['pecas', k] = lambda k=k, f=f: solta(88, 88, (-44, -44, 88, 88), f, f'pecas/{k}.webp', 2)
    for k, (x, y) in CORM.items(): T['pecas', 'm'+k] = lambda k=k, x=x, y=y: solta(170, 320, (-85, -310, 170, 320), lambda R: mini(R, 0, 0, 1, x, y), f'pecas/maquina-{k}.webp', 1.5)
    for k in (1, 2, 3, 4): T['casa', f'l{k}'] = lambda k=k: letreiro(k)
    T['casa', 'logo'] = lambda: solta(604, 196, (-24, 26, 604, 196), logo, 'logo.webp', 2); T['casa', 'palco'] = lambda: cheia(900, 860, cena_casa, 'palco.webp', 1.4); T['casa', 'raios'] = lambda: cheia(1600, 1000, lambda R: raios(R, 1, 800, 300, 30, 1600, 1000), 'raios.webp', 1, q=70); T['casa', 'madeira'] = lambda: cheia(60, 800, lambda R: R.camada(ret(-20, -20, 100, 840), '#9a5c2c', 'madeira', b=2, veio=90, sombra=0), 'madeira.webp', 1.5); T['casa', 'og'] = lambda: cheia(1200, 630, og, 'og.jpg', 1, q=88)
    def fav():
        for t, nome in ((32, 'favicon-32'), (192, 'icone-192'), (512, 'icone-512'), (180, 'apple-touch-icon')):
            def f(R, nome=nome): R.camada(ret(-120, -120, 240, 240, 0 if 'apple' in nome or '512' in nome else 52), TUR, 'aero', b=10, sombra=0, alt=0); ratao(R, 0, 338, 1.0)
            solta(240, 240, (-120, -120, 240, 240), f, f'{nome}.png', 2.2, tam=(t, t))
    T['casa', 'fav'] = fav; return T
TT = tarefas()
def faz(k): TT[k](); return k
if __name__ == '__main__':
    q = [k for k in TT if len(sys.argv) < 2 or k[0] in sys.argv[1:] or k[1] in sys.argv[1:]]
    for d_ in ('selos', 'mesa', 'pecas'): os.makedirs(f'{IMG}/{d_}', exist_ok=True)
    with Ex(4) as ex: print(len(list(ex.map(faz, q))), 'grupos prontos')
