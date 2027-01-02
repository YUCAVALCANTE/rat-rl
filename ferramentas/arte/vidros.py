"""Os doze vidros pintados, um por mundo (640 x 440). Cada um mostra a ideia do mundo com Rat, Dona Mola, Zip e O Placar.
vidro(n) devolve a imagem acesa (numpy 0..1). Uso: python3 vidros.py [n ...] para conferir em /tmp."""
from bichos import *
W, H = 640, 440; ROX, ROX2 = '#4b2f78', '#5d3d92'; BR = '#fffaf0'
FUNDO = {1: (VIN, '#93283d'), 2: (TUR2, '#14807f'), 3: (ROX, ROX2), 4: ('#a5411a', '#bd5222'), 5: ('#1b2f5c', '#26407a'), 6: (VIN, '#93283d'), 7: (TUR2, '#14807f'), 8: (ROX, ROX2), 9: ('#a5411a', '#bd5222'), 10: ('#1b2f5c', '#26407a'), 11: (VIN, '#93283d'), 12: (TUR2, '#14807f')}
def raios(R, n, cx, cy, q=20, w=W, h=H):
    a, b = FUNDO[n]; R.camada(ret(-20, -20, w+40, h+40), a, 'liso', b=1, sombra=0, arte=''.join(f'<path d="M{cx} {cy}L{cx+1400*math.cos(t):.0f} {cy+1400*math.sin(t):.0f}L{cx+1400*math.cos(t+math.pi/q):.0f} {cy+1400*math.sin(t+math.pi/q):.0f}Z" fill="{b}"/>' for t in (2*math.pi*i/q for i in range(q))))
def halo(R, x, y, r_, cor=AMA, f=.6): R.brilho(el(x, y, r_, c=cor), f, r_*.5)
def chao(R, y=380, cor='#b0713a'): R.camada(F([(-20, y+8), (160, y), (480, y), (660, y+8), (660, 480, 1), (-20, 480, 1)], '#000'), cor, 'madeira', b=10, alt=6, cont=(OC, 3))
def disco(R, x, y, r_, c1, c2, n=16):
    R.camada(el(x, y, r_+16), OC, 'liso', b=8, alt=0, sombra=0); R.camada(el(x, y, r_+11), AMA, 'aero', b=8, alt=0, sombra=0); R.camada(el(x, y, r_), c1, 'aero', b=10, alt=0, sombra=0, arte=''.join(f'<path d="M{x} {y}L{x+r_*1.1*math.cos(t):.1f} {y+r_*1.1*math.sin(t):.1f}L{x+r_*1.1*math.cos(t+math.pi/n):.1f} {y+r_*1.1*math.sin(t+math.pi/n):.1f}Z" fill="{c2}"/>' for t in (2*math.pi*i/n for i in range(n))))
def ficha(c, x, y, r_, a=0): c(el(x, y, r_*(1-a*.5), r_), AMA, 'metal', b=r_*.22, alt=4, cont=(OC, 2.6)); c(el(x, y, r_*.72*(1-a*.5), r_*.72), '#dda024', 'metal', b=4, alt=0, cont=(OC, 1.4)); c(estrela(x, y+1, r_*.5*(1-a*.5), r_*.23), '#ffe08a', 'aero', b=4, alt=2, cont=(OC, 1.4))
def mini(R, x, y, e, cor, cor2, acesa=True, teia=False):
    """Uma máquina de pinball de corpo inteiro. Base 0 no chão; 150 x 300."""
    c = Cx(R, x, y, e); OL = (OC, 3)
    for sg in (-1, 1): c(ret(sg*50-7, -96, 14, 96, 3), '#dfe4e8', 'cromo', b=5, cont=OL); c(ret(sg*36-5, -96, 10, 70, 3), '#aab2b8', 'cromo', b=4, alt=1, cont=(OC, 2))
    c(Z([(-54,-196), (54,-196), (72,-92), (-72,-92)]), cor2, 'aero', b=10, cont=OL); c(Z([(-46,-190), (46,-190), (60,-104), (-60,-104)]), TUR2 if acesa else '#3a3136', 'liso', b=6, alt=0, cont=(OC, 2))
    for a, b, r_, k in ((-18,-168,9,AMA), (18,-168,9,LAR), (0,-148,10,CRE)): c(el(a, b, r_, r_*.8), k if acesa else '#6b6064', 'lampada' if acesa else 'liso', b=6, alt=2, cont=(OC, 1.6))
    c(tr([(-34,-122), (-10,-113)], 7)+tr([(34,-122), (10,-113)], 7), LAR if acesa else '#7a6f72', b=3, alt=2, cont=(OC, 1.6)); c(ret(-76, -98, 152, 28, 5), cor, b=8, cont=OL); c(ret(-16, -92, 32, 16, 3), '#dfe4e8', 'cromo', b=3, alt=1, cont=(OC, 1.6))
    c(ret(-66, -300, 132, 104, 9), cor2, 'aero', b=8, alt=5, cont=OL); c(ret(-57, -291, 114, 66, 5), cor if acesa else '#4a4044', 'liso', b=5, alt=0, cont=(OC, 2), arte=''.join(f'<path d="M0 -258L{200*math.cos(t):.0f} {-258+200*math.sin(t):.0f}L{200*math.cos(t+.16):.0f} {-258+200*math.sin(t+.16):.0f}Z" fill="#ffffff" opacity=".14"/>' for t in (2*math.pi*i/18 for i in range(18))) if acesa else '')
    c(estrela(0, -257, 26, 12), AMA if acesa else '#6b6064', 'lampada' if acesa else 'liso', b=7, alt=3, cont=(OC, 2)); c(ret(-48, -219, 96, 16, 3), OC, 'liso', b=3, alt=0); c(''.join(ret(-44+i*23, -217, 19, 12, 2) for i in range(4)), CRE if acesa else '#7a6f72', b=2, alt=0, sombra=0)
    if teia: R.tinta(g(''.join(f'<path d="M-64 -298L{-64+70*math.cos(t):.1f} {-298+70*math.sin(t):.1f}" stroke="#f4efe4" stroke-width="1.8"/>' for t in (0.05, .4, .78, 1.15, 1.5))+''.join('<path d="M'+'L'.join(f'{-64+q*math.cos(t):.1f} {-298+q*math.sin(t):.1f}' for t in (0.05, .4, .78, 1.15, 1.5))+'" fill="none" stroke="#f4efe4" stroke-width="1.6"/>' for q in (18, 34, 50, 64)), x, y, e))
def grade(R, x, y, cols, rows, t, casas, vão=6):
    """Mesa em casas, vista de cima. casas = {(i, j): (cor, seta ou None)}"""
    R.camada(ret(x-16, y-16, cols*t+32, rows*t+32, 16), '#8a4f24', 'madeira', b=9, alt=8, cont=(OC, 3.4)); R.camada(ret(x-5, y-5, cols*t+10, rows*t+10, 8), OC, 'liso', b=4, alt=0, sombra=0)
    for j in range(rows):
        for i in range(cols):
            cor, st = casas.get((i, j), (TUR, None)); R.camada(ret(x+i*t+vão/2, y+j*t+vão/2, t-vão, t-vão, 7), cor, 'aero', b=6, alt=1, sombra=.2)
            if st is not None: seta(R, x+i*t+t/2, y+j*t+t/2, st, t/112, CRE)
def nuvem(R, x, y, e, cor=BR): R.camada(g(''.join(el(a, b, q) for a, b, q in ((-118,-44,48), (-62,-88,54), (8,-100,58), (76,-82,54), (126,-32,46), (112,26,42), (50,50,44), (-20,52,46), (-88,36,46)))+ret(-110, -80, 220, 120, 40), x, y, e), cor, 'aero', b=20, alt=7, cont=(OC, 3.4))
def lousa(R, x, y, w, h, r=0): c = Cx(R, x, y, 1, r); c(ret(-w/2, -h/2, w, h, 8), '#8a4f24', 'madeira', b=7, alt=6, cont=(OC, 3)); c(ret(-w/2+9, -h/2+9, w-18, h-18, 4), CRE, 'liso', b=4, alt=0, cont=(OC, 1.6)); return c

def v1(R):
    raios(R, 1, 250, 190, 22); luz_(R, [(40+i*74, 24) for i in range(8)], 9); disco(R, 236, 200, 176, TUR, '#2fb0ae'); chao(R, 392); ratao(R, 236, 428, .86, humor='feliz', bracos=([(-70,-220), (-116,-196), (-120,-150)], [(70,-220), (128,-206), (176,-236)]))
    c = Cx(R, 0, 0); c(ret(452, 96, 170, 320, 14), '#dfe4e8', 'cromo', b=10, alt=8, cont=(OC, 3.4)); c(ret(470, 114, 134, 284, 8), '#8f979c', 'metal', b=6, alt=0, cont=(OC, 2)); halo(R, 536, 190, 46); c(ret(494, 142, 84, 104, 10), LAR, 'lampada', b=14, alt=4, cont=(OC, 3)); c(ret(528, 158, 16, 72, 6), OC, 'liso', b=4, alt=0, sombra=0); c(ret(500, 290, 74, 74, 8), OC, 'liso', b=6, alt=1, cont=('#dfe4e8', 4)); c(tr([(508, 352), (537, 340), (566, 352)], 5), '#8f979c', 'cromo', b=2, alt=1)
    ficha(c, 412, 192, 40); R.camada(''.join(el(a, b, 5) for a, b in ((462, 214), (474, 176))), AMA, 'lampada', b=4, alt=0, sombra=0)
def v2(R):
    raios(R, 2, 320, 170, 22); halo(R, 120, 150, 90); chao(R, 372); mini(R, 120, 424, 1.18, VIN, LAR); mini(R, 520, 424, 1.18, '#5a4a50', '#756268', False, True)
    c = Cx(R, 0, 0); [ficha(c, 58+i*24, 404-(i % 2)*7, 15) for i in range(6)]; ratao(R, 318, 432, .76, bola_=False, olhar=(-5, 2), bracos=([(-70,-220), (-118,-200), (-150,-236)], [(70,-220), (112,-180), (104,-132)])); luz_(R, [(250+i*46, 30) for i in range(4)], 9)
def v3(R):
    raios(R, 3, 430, 210, 22); chao(R, 400)
    for i, (x, h, d_, cor) in enumerate(((300, 130, 26, TUR), (414, 176, 92, AMA), (528, 212, 20, LAR))):
        R.camada(ret(x-34, 408-h, 68, h, 8), cor, 'aero', b=14, alt=7, cont=(OC, 3.2)); halo(R, x, 408-h, 26, cor, .4); bumper(R, x, 408-h, 32, cor if cor != AMA else VIN, est=False); R.camada(tr([(x, 376-h-d_), (x, 404-h+min(d_, 60)*.3)], 6)+tr([(x-15, 376-h-d_), (x+15, 376-h-d_)], 6), CRE, 'aero', b=3, alt=4, cont=(OC, 2.4))
    halo(R, 138, 60, 46); Cx(R, 138, 62, 1.25)(tr([(-17,-16),(-10,-32),(8,-34),(18,-20),(10,-6),(0,2),(0,12)], 12), AMA, 'lampada', b=6, cont=(OC, 2.8)); R.camada(el(138, 99, 8), AMA, 'lampada', b=6, cont=(OC, 2.8)); ratao(R, 136, 434, .74, bola_=False, olhar=(5, -3), bracos=([(-70,-220), (-110,-190), (-92,-140)], [(70,-220), (110,-226), (76,-262)]))
def v4(R):
    raios(R, 4, 400, 220, 22); S, D, B, E = 180, 90, 0, 270; X = (OC, None); grade(R, 268, 48, 5, 5, 68, {(0,0): (TUR, D), (1,0): (TUR, D), (2,0): (TUR, S), (3,0): X, (4,0): (AMA, None), (0,1): (TUR, B), (1,1): X, (2,1): (TUR, S), (3,1): (LAR, None), (4,1): (TUR, B), (0,2): (TUR, B), (1,2): X, (2,2): (TUR, D), (3,2): (TUR, D), (4,2): (TUR, B), (0,3): (TUR, D), (1,3): (TUR, D), (2,3): (TUR, B), (3,3): X, (4,3): (TUR, B), (0,4): (TUR, B), (1,4): (TUR, B), (2,4): (TUR, B), (3,4): (TUR, D), (4,4): (TUR, B)})
    c = Cx(R, 0, 0); R.camada(estrela(574, 82, 26, 12), CRE, 'lampada', b=6, cont=(OC, 2)); bola(c, 302, 356, 21); ratao(R, 128, 430, .8, bola_=False, olhar=(6, 2), bracos=([(-70,-220), (-114,-190), (-96,-140)], [(70,-220), (126,-208), (170,-186)]))
def v5(R):
    raios(R, 5, 560, 96, 26); halo(R, 560, 92, 60); R.camada(estrela(560, 92, 52, 23), AMA, 'lampada', b=12, alt=5, cont=(OC, 3)); pts = [(500, 128), (452, 172), (396, 212), (334, 250), (264, 286)]
    for i, (x, y) in enumerate(pts): k = 1-.16*i; halo(R, x, y, 20*k, AMA, .5*k); bumper(R, x, y, 25-3*i, [AMA, '#e0a83c', '#b98a4a', '#8d7460', '#6a6070'][i], est=False)
    chao(R, 404); beijaflor(R, 400, 356, .36); ratao(R, 118, 436, .8, bola_=False, humor='normal', olhar=(5, -4), bracos=([(-70,-220), (-116,-196), (-104,-146)], [(70,-220), (120,-214), (134,-252)])); c = Cx(R, 222, 212, 1.15, -24); c(ret(-54, -14, 52, 28, 6), '#c98a2c', 'metal', b=10, alt=5, cont=(OC, 3)); c(ret(-6, -18, 50, 36, 6), AMA, 'metal', b=12, alt=5, cont=(OC, 3)); c(ret(40, -23, 46, 46, 7), '#c98a2c', 'metal', b=14, alt=5, cont=(OC, 3)); c(el(86, 0, 9, 22), '#9fd6e0', 'lampada', b=8, alt=1, cont=(OC, 3))
def v6(R):
    raios(R, 6, 200, 160, 22); R.camada(ret(-20, -20, 340, 480), TUR2, 'liso', b=4, alt=6, cont=(OC, 3.4)); trilhos(R, [(40, 20), (52, 180), (116, 262)], 26, 8, 6, '#0a4c52'); trilhos(R, [(288, 20), (278, 180), (214, 262)], 26, 8, 6, '#0a4c52'); R.camada(el(165, 372, 62, 34), OC, 'liso', b=10, alt=0, sombra=0, cont=('#dfe4e8', 7)); flipper(R, 62, 284, 30, .58)
    c = Cx(R, 0, 0); f2 = lambda m, cor, **k: R.camada(g(m, 268, 284, .58, -30, -.58), cor, 'aero', **k); f2(F([(-20,0),(0,-21),(70,-14),(136,-9),(146,0),(136,9),(70,14),(0,21)], '#000'), LAR, b=6, alt=8, cont=(OC, 2)); f2(F([(-13,0),(0,-13),(70,-7),(132,-3.5),(132,3.5),(70,7),(0,13)], '#000'), CRE, b=4, alt=2, cont=(OC, 1.2)); bumper(R, 120, 110, 34, LAR); bumper(R, 212, 110, 34, AMA); bola(c, 165, 348, 22); luz_(R, [(165, 190+i*30) for i in range(3)], 7)
    chao(R, 404); ratao(R, 448, 436, .74, bola_=False, olhar=(-3, 5), bracos=([(-70,-220), (-112,-176), (-56,-150)], [(70,-220), (112,-176), (60,-150)])); c = lousa(R, 448, 330, 118, 78, -4); c(''.join(tr([(-42, -18+i*17), (20, -18+i*17)], 4) for i in range(3)), '#8a5a38', 'liso', b=1, alt=0, sombra=0); c(''.join(tr([(30, -18+i*17), (42, -18+i*17)], 5) for i in range(3)), LAR, 'liso', b=1, alt=0, sombra=0)
    d_ = Cx(R, 586, 92); d_(ret(-50, -38, 7, 130, 3), CRE, b=3, cont=(OC, 2)); d_(F([(-43,-34,1), (0,-42), (46,-32,1), (46,30,1), (0,20), (-43,28,1)], '#000'), CRE, b=5, cont=(OC, 2.8), arte=''.join(ret(-43+i*18, -46+j*16, 18, 16, 0, OC) for i in range(5) for j in range(5) if (i+j) % 2))
def v7(R):
    raios(R, 7, 470, 120, 22); R.camada(F([(-20,300,1), (150,296), (356,300), (392,318,1), (372,360), (398,410), (380,470,1), (-20,470,1)], '#000'), '#b0713a', 'madeira', b=12, alt=8, cont=(OC, 3.4)); R.camada(F([(560,300,1), (600,294), (670,300,1), (670,470,1), (572,470,1), (584,410), (552,360)], '#000'), '#b0713a', 'madeira', b=12, alt=8, cont=(OC, 3.4)); R.tom(ret(392, 330, 166, 130), .45, 14)
    luz_(R, [(412+i*26, 306-math.sin((i+1)/6*math.pi)*34) for i in range(5)], 7, LAR); trilhos(R, [(90, 292), (110, 150), (250, 84), (420, 84), (570, 130), (606, 286)], 30, 8, 7, '#0a4c52'); luz_(R, [(x, y) for x, y, _ in ao_longo([(90, 292), (110, 150), (250, 84), (420, 84), (570, 130), (606, 286)], 42)], 6.5, CRE); bola(Cx(R, 0, 0), 424, 84, 17)
    ratao(R, 266, 318, .58, bola_=False, humor='preocupa', olhar=(5, 5), bracos=([(-70,-220), (-126,-226), (-168,-262)], [(70,-220), (126,-226), (168,-250)])); R.camada(estrela(610, 262, 24, 11), AMA, 'lampada', b=6, alt=4, cont=(OC, 2.6))
    for i in range(3): R.camada(F([(430+i*38, 440, 1), (446+i*38, 396, 1), (462+i*38, 440, 1)], '#000', n=2), '#dfe4e8', 'cromo', b=8, alt=3, cont=(OC, 2.6))
def v8(R):
    raios(R, 8, 380, 190, 24); Q = [[(250, 80+i*88) for i in range(4)], [(390, 52+i*72) for i in range(5)], [(530, 108+i*104) for i in range(3)]]
    R.camada(''.join(tr([a, b], 4) for u in (0, 1) for a in Q[u] for b in Q[u+1]), '#cfd6da', 'cromo', b=2, alt=2, cont=(OC, 1.2)); [halo(R, a, b, 24, cor, .35) for q, cor in zip(Q, (TUR, AMA, LAR)) for a, b in q]
    for q, cor in zip(Q, (TUR, AMA, LAR)): [bumper(R, a, b, 25, cor, est=False) for a, b in q]
    chao(R, 402); c = Cx(R, 0, 0); bola(c, 118, 352, 66); ratao(R, 118, 300, .52, bola_=False, humor='feliz', bracos=([(-70,-220), (-122,-220), (-150,-264)], [(70,-220), (126,-214), (172,-234)])); seta(R, 604, 108, 0, .9); seta(R, 604, 212, 90, .9); seta(R, 604, 316, 180, .9)
def v9(R):
    raios(R, 9, 380, 330, 24); R.camada(F([(372,338,1), (430,-10,1), (668,40,1), (668,180,1)], '#000', n=2), AMA, 'liso', b=3, alt=0, sombra=0, luz=.8); R.camada(F([(372,338,1), (500,-20,1), (640,-20,1), (668,80,1)], '#000', n=2), '#ffe08a', 'liso', b=3, alt=0, sombra=0)
    for a, l, w_, cor in ((8, 236, 20, CRE), (34, 300, 34, LAR), (60, 236, 20, CRE)): R.camada(g(F([(-w_*.4,-52,1), (-w_*.4,-l*.72,1), (-w_,-l*.72,1), (0,-l,1), (w_,-l*.72,1), (w_*.4,-l*.72,1), (w_*.4,-52,1)], '#000', n=2), 372, 346, 1, a), cor, 'lampada' if cor == LAR else 'aero', b=8, alt=5, cont=(OC, 3))
    chao(R, 404); c = Cx(R, 372, 346); c(ret(-196, -16, 130, 32, 6), '#8f979c', 'cromo', b=7, alt=3, cont=(OC, 2.6)); mola(c, [(-150, 0), (-46, 0)], 21, 13, 9); c(ret(-218, -9, 50, 18, 6), '#dfe4e8', 'cromo', b=6, alt=3, cont=(OC, 2.6)); c(el(-222, 0, 20), LAR, 'aero', b=14, alt=4, cont=(OC, 3)); bola(c, 0, 0, 38); ratao(R, 92, 436, .8, bola_=False, humor='normal', olhar=(6, 2), bracos=([(-70,-220), (-110,-186), (-92,-134)], [(70,-220), (110,-176), (92,-116)]))
def v10(R):
    raios(R, 10, 420, 150, 26); [R.camada(estrela(x, y, q, q*.42, 4), CRE, 'lampada', b=3, alt=0, sombra=0) for x, y, q in ((30,40,10), (90,110,7), (200,34,8), (620,40,11), (606,330,8), (250,120,6))]; nuvem(R, 428, 156, 1.14); [R.camada(el(x, y, q), BR, 'aero', b=q*.7, alt=4, cont=(OC, 3)) for x, y, q in ((238, 254, 17), (208, 282, 10))]
    grade(R, 340, 70, 4, 3, 46, {(0,2): (TUR2, 0), (0,1): (TUR2, 90), (1,1): (TUR2, 90), (2,1): (TUR2, 0), (2,0): (TUR2, 90), (3,0): (AMA, None), (3,2): (LAR, None), (1,2): (OC, None), (1,0): (OC, None)}, 4); R.camada(estrela(501, 93, 15, 7), CRE, 'lampada', b=4, cont=(OC, 1.6)); chao(R, 396); ratao(R, 140, 434, .72, humor='pisca'); bola(Cx(R, 0, 0), 470, 372, 26); tartaruga(R, 566, 430, .5)
def v11(R):
    raios(R, 11, 380, 170, 26); halo(R, 372, 150, 110); placar(R, 372, 166, 1.16, '9999', -7, 'vidrado'); chao(R, 398); bumper(R, 300, 396, 32, LAR); bumper(R, 444, 396, 32, TUR); c = Cx(R, 0, 0); R.camada(F([(344,372), (372,360), (400,372), (372,366)], '#000')+F([(344,410), (372,424), (400,410), (372,417)], '#000'), AMA, 'aero', b=3, alt=2, cont=(OC, 1.6)); bola(c, 372, 392, 17)
    ratao(R, 112, 434, .74, bola_=False, humor='feliz', bracos=([(-70,-220), (-120,-206), (-146,-256)], [(70,-220), (124,-210), (160,-254)])); tartaruga(R, 560, 434, .74)
def v12(R):
    raios(R, 12, 320, 150, 26); halo(R, 320, 50, 60); disco(R, 320, 178, 150, VIN, '#93283d'); chao(R, 410); R.camada(ret(226, 330, 188, 120, 8), LAR, 'aero', b=10, alt=8, cont=(OC, 3.4)); R.camada(ret(64, 372, 162, 90, 8), TUR, 'aero', b=10, alt=6, cont=(OC, 3.4)); R.camada(ret(414, 360, 162, 90, 8), AMA, 'aero', b=10, alt=6, cont=(OC, 3.4))
    for s_, x, y in (('1', 320, 410), ('2', 495, 424), ('3', 145, 430)): R.camada(letra(s_, x, y, 62), CRE, 'aero', b=4, alt=3, cont=(OC, 3))
    tartaruga(R, 498, 364, .62); beijaflor(R, 132, 238, .58); ratao(R, 320, 334, .56, bola_=False, humor='feliz', bracos=([(-70,-220), (-136,-236), (-118,-330)], [(70,-220), (136,-236), (118,-330)])); c = Cx(R, 320, 44, 1); c(estrela(0, 8, 40, 18), AMA, 'lampada', b=10, alt=6, cont=(OC, 3)); luz_(R, [(40+i*80, 20) for i in range(3)]+[(440+i*80, 20) for i in range(3)], 9)
def vidro(n, esc=2): R = Pilha(W, H, FUNDO[n][0], esc, None, n); globals()[f'v{n}'](R); return R.fim()[0]
if __name__ == '__main__':
    import sys; from concurrent.futures import ProcessPoolExecutor as Ex
    Ns = [int(a) for a in sys.argv[1:]] or range(1, 13)
    def um(n): grava(vidro(n, 1), f'/tmp/a/v{n:02d}.png')
    with Ex(4) as ex: list(ex.map(um, Ns))
