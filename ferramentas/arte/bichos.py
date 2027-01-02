"""Os bichos e as peças de pinball do Rat.rl: Rat, Dona Mola, Zip, O Placar, a bola, os bumpers, os trilhos e os doze ícones."""
from pilha import *; from letras import letra, largura
VIN, VIN2, TUR, TUR2, AMA, CRE, ROSA, CAST, CAST2, OC, LAR = '#7a1a2e', '#4a0f1d', '#1f9a9b', '#0f6a70', '#f7c43a', '#fbeed0', '#eea08f', '#8a5a38', '#b07d50', '#1d1216', '#e2622c'
def Cx(R, x, y, e=1., r=0): return lambda m, cor, mat='aero', arte='', **k: R.camada(g(m, x, y, e, r), cor, mat, arte=g(arte, x, y, e, r) if arte else '', **{**k, 'alt': k.get('alt', 2)*e, 'b': k.get('b', 10)*e, **({'cont': (k['cont'][0], k['cont'][1]*e)} if k.get('cont') else {})})
def bola(c, x, y, r_):
    c(el(x,y,r_), '#e9eef2', 'cromo', b=r_, alt=4, cont=(OC,2.4)); c(el(x-r_*.34,y-r_*.40,r_*.20,r_*.13,r=-35), '#ffffff', 'liso', alt=0, b=2, sombra=0)
def mola(c, pts, r_, passo=13, w=7.5):
    """Mola: voltas inclinadas de arame cromado."""
    c(''.join(g(el(0,0,w*.5,r_,r=16), x, y, 1, a) for x, y, a in ao_longo(pts, passo)), '#d9dee2', 'cromo', b=w*.5, alt=2, cont=(OC,1.5))
def mao(c, x, y, sg, L2):
    """Mão aberta de quatro dedos, para os braços soltos."""
    c(el(x, y, 13, 12)+''.join(F(tubo([(x, y), (x+math.cos(a)*14, y+math.sin(a)*14), (x+math.cos(a)*23, y+math.sin(a)*23)], 5.4, 3.8), '#000') for a in (math.radians(-90+sg*q) for q in (-52, -18, 16, 50))), ROSA, b=6, cont=L2)
def ratao(R, x, y, e=1., bola_=True, humor='normal', bracos=(None, None), olhar=(0, 0)):
    """Rat de frente, em pé. Altura 440, base 0 nos pés. Sem bracos, abraça a bola de aço; bracos=(esq, dir) com a lista de pontos de cada braço solto.
    humor: normal, pisca, feliz, preocupa."""
    segura = bracos == (None, None)
    c = Cx(R, x, y, e); OL = (OC, 3.4); L2 = (OC, 2.6)
    # cauda comprida, com anéis
    cd = [(62,-34),(130,-16),(178,-44),(176,-104),(146,-138),(152,-188),(188,-214),(204,-206)]; c(afina(cd, 21, 4, '#000', 14)+el(204,-206,2), ROSA, b=9, cont=OL, arte=''.join(g(ret(-1, -11, 2, 22, 0, '#c9705f'), a, b, 1, z) for a, b, z in ao_longo(cd, 11)))
    # corpo e barriga
    pelo = lambda L, cor, w=2.4: ''.join(tr([(a,b),(a+dx*.5,b+dy*.5+1),(a+dx,b+dy)], w, c=cor) for a, b, dx, dy in L)
    c(F([(-56,-250),(-92,-176),(-112,-90),(-92,-26),(-40,-8),(40,-8),(92,-26),(112,-90),(92,-176),(56,-250)], '#000'), CAST, b=54, cont=OL, arte=pelo([(sg*(100-i*3), -50-i*30, sg*-6, 16) for i in range(6) for sg in (-1, 1)]+[(sg*(88-i*4), -68-i*30, sg*-5, 14) for i in range(5) for sg in (-1, 1)], '#5f3a22', 3))
    c(F([(-34,-240),(-58,-150),(-66,-80),(-46,-26),(0,-14),(46,-26),(66,-80),(58,-150),(34,-240)], '#000'), CRE, b=44, alt=0, sombra=0)
    # coxas e pés de trás, cinco dedos
    for sg in (-1, 1):
        c(F(P([(46,-92),(86,-98),(112,-66),(106,-24),(70,-10),(42,-26)], sg), '#000'), CAST, b=30, cont=OL)
        c(''.join(F(tubo([(sg*(44+j*13),-14),(sg*(40+j*15.5),0),(sg*(38+j*17),9-abs(j-2)*1.5)], 8, 5.6), '#000') for j in range(5))+el(sg*72,-18,36,14), ROSA, b=9, cont=OL); c(''.join(el(sg*(38+j*17),13-abs(j-2)*1.5,3,4) for j in range(5)), CRE, b=2, alt=0, cont=(OC,1.6))
    # cinto de mola
    mola(c, [(-115,-122),(-60,-100),(0,-92),(60,-100),(115,-122)], 16, 9.6, 10)
    # braços; bola; mãos de quatro dedos por cima
    solto = {-1: bracos[0], 1: bracos[1]}; desc = lambda sg: [(sg*70,-220),(sg*104,-186),(sg*92,-150),(sg*56,-150)]
    for sg in (-1, 1): c(braco(solto[sg] or desc(sg), 40, 25, 34), CAST, b=17, cont=OL, arte='' if solto[sg] else pelo([(sg*96,-196,sg*4,14),(sg*84,-212,sg*6,13),(sg*98,-176,sg*-2,13)], '#5f3a22', 3))
    if bola_ and segura: bola(c, 0, -166, 46)
    for sg in (-1, 1):
        if solto[sg]: mao(c, *solto[sg][-1][:2], sg, L2)
        else: c(el(sg*52,-151,15,13)+''.join(F(tubo([(sg*48,-159+j*7.6),(sg*33,-164+j*9.6),(sg*(23+abs(j-1.5)*3),-160+j*9.6)], 5.4, 3.8), '#000') for j in range(4)), ROSA, b=6, cont=L2)
    # orelhas, cabeça, focinho
    for sg in (-1, 1): c(F(P([(40,-368),(44,-416),(80,-436),(114,-412),(112,-370),(82,-346)], sg), '#000'), CAST, b=14, cont=OL); c(F(P([(56,-372),(60,-406),(82,-420),(102,-402),(98,-376),(80,-360)], sg), '#000'), ROSA, b=16, alt=0, tom=(90,.82,1.08))
    c(F([(-78,-330),(-66,-376),(0,-396),(66,-376),(78,-330),(66,-286),(34,-244),(0,-232),(-34,-244),(-66,-286)], '#000'), CAST, b=56, cont=OL, arte=pelo([(sg*(66-i*7),-300+i*13,sg*-8,10) for i in range(4) for sg in (-1, 1)]+[(a,-384+abs(a)*.12,a*.05,13) for a in (-24,-8,8,24)], '#5f3a22', 3))
    c(F([(-40,-290),(-20,-312),(0,-318),(20,-312),(40,-290),(38,-262),(20,-242),(0,-236),(-20,-242),(-38,-262)], '#000'), CAST2, b=28, alt=0, sombra=0)
    if humor == 'feliz': c(F([(-27,-258),(0,-262),(27,-258),(18,-230),(0,-219),(-18,-230)], '#000'), '#5a1420', 'liso', b=3, alt=0, cont=(OC,2.6)); c(el(0,-226,11,5), '#e2766d', 'liso', b=2, alt=0, sombra=0)
    dente = -250 if humor != 'preocupa' else -254
    c(ret(-10,dente,9.5,21,3)+ret(.5,dente,9.5,21,3), '#fff4c9', b=3, alt=1, cont=(OC,2)); c(F([(-34,-272),(-18,-284),(0,-276),(18,-284),(34,-272),(28,-252),(10,-247),(0,-253),(-10,-247),(-28,-252)], '#000'), CRE, b=15, cont=L2)
    c(F([(-15,-294),(0,-300),(15,-294),(9,-280),(0,-275),(-9,-280)], '#000'), '#e2766d', b=8, cont=L2)
    for sg in (-1, 1):
        if humor == 'pisca': c(tr([(sg*22,-324),(sg*37,-317),(sg*52,-324)], 6), OC, 'liso', b=2, alt=0, sombra=0); sob = [(sg*22,-355),(sg*38,-360),(sg*55,-351)]
        elif humor == 'feliz': c(tr([(sg*20,-318),(sg*37,-338),(sg*54,-318)], 7), OC, 'liso', b=2, alt=0, sombra=0); sob = [(sg*22,-365),(sg*38,-371),(sg*55,-360)]
        else:
            ox, oy = olhar; c(el(sg*37,-326,16,18), OC, 'liso', b=12, alt=0, sombra=0); c(el(sg*37-5+ox,-333+oy,5.6,6.4), '#ffffff', 'liso', b=2, alt=0, sombra=0); c(el(sg*37+5+ox,-318+oy,2.6), '#d9b08a', 'liso', b=2, alt=0, sombra=0)
            sob = [(sg*18,-368),(sg*36,-360),(sg*56,-348)] if humor == 'preocupa' else [(sg*22,-359),(sg*38,-364),(sg*55,-355)]
        c(tr(sob, 5), '#4c2d1a', 'liso', b=2, alt=0, sombra=0)
    R.tinta(g(''.join(afina([(sg*24,-266+i*5),(sg*76,-286+i*16),(sg*132,-292+i*26)], 2.6, .8, OC) for i in range(4) for sg in (-1, 1)), x, y, e)); return R
def tartaruga(R, x, y, e=1.):
    """Dona Mola: tartaruga de frente, em pé, com chave de boca. Altura 400."""
    c = Cx(R, x, y, e); OL = (OC, 3.4); VE, VE2 = '#6f9b4a', '#89b45c'
    c(F([(0,-296),(84,-276),(132,-200),(134,-110),(96,-34),(0,-16),(-96,-34),(-134,-110),(-132,-200),(-84,-276)], '#000'), '#7a4a26', b=24, cont=OL, arte=''.join(g(tr([(0,-300),(0,60)], 4, c='#4a2a14'), 0, -156, 1, i*24) for i in range(15)))
    for sg in (-1, 1): c(F(P([(30,-60),(84,-66),(100,-26),(96,2,1),(26,2,1),(24,-28)], sg), '#000'), VE, b=20, cont=OL, arte=''.join(el(sg*a, b, 6, 5, '#527a34') for a, b in ((48,-42),(72,-46),(60,-24),(84,-26)))); c(''.join(F([(sg*(32+j*15),2,1),(sg*(33+j*15),-10),(sg*(42+j*15),-10),(sg*(45+j*15),2,1)], '#000') for j in range(4)), CRE, b=4, alt=0, cont=(OC,1.8))
    c(F([(-66,-256),(0,-270),(66,-256),(96,-190),(92,-100),(56,-40),(0,-30),(-56,-40),(-92,-100),(-96,-190)], '#000'), '#f0cf86', b=26, cont=OL, arte=tr([(0,-272),(0,-28)], 4, c='#b98a44')+''.join(tr([(-98,b),(0,b+8),(98,b)], 4, c='#b98a44') for b in (-216,-166,-116,-70)))
    # avental com bolso e chave
    c(F([(-52,-190,1),(52,-190,1),(66,-120),(58,-52),(0,-40),(-58,-52),(-66,-120)], '#000'), TUR, b=10, cont=OL); c(tr([(-52,-190),(-66,-236)], 9)+tr([(52,-190),(66,-236)], 9), TUR2, b=4, cont=(OC,2)); c(F([(-34,-118,1),(34,-118,1),(32,-70),(0,-62),(-32,-70)], '#000'), TUR2, b=6, cont=L_(2.6)); mola(c, [(-18,-138),(-14,-112)], 8, 8, 5); c(g(ret(-4, -34, 8, 40, 3), 14, -112, 1, 12), '#d9dee2', 'cromo', b=4, cont=(OC,1.6)); c(F([(-34,-104,1),(34,-104,1),(32,-70),(0,-62),(-32,-70)], '#000'), TUR2, b=6, alt=1)
    for sg in (-1, 1): c(braco([(sg*84,-222),(sg*132,-196),(sg*146,-150),(-112,-112)] if sg < 0 else [(84,-222),(120,-176),(146,-134),(168,-158),(172,-190)], 42, 28, 36), VE, b=18, cont=OL, arte=''.join(el(sg*a, b, 6, 5, '#527a34') for a, b in (((112,-208),(134,-182),(138,-156)) if sg < 0 else ((104,-200),(122,-174),(142,-146)))))
    c(''.join(F(tubo([(-112+j*2,-114+j*9),(-98+j*2,-108+j*9),(-88+j*2,-106+j*9)], 6.5, 5), '#000') for j in range(3)), VE2, b=5, cont=(OC,2.4))
    # chave de boca na mão direita
    c(g(f'<path d="M-9 60V-64L-26 -80L-28 -110L-10 -124V-96H10V-124L28 -110L26 -80L9 -64V60A9 9 0 0 1 -9 60Z"/>', 172, -206, 1, 10), '#e0e5e8', 'cromo', b=8, alt=4, cont=OL); c(''.join(F(tubo([(154,-208+j*13),(172,-212+j*13),(186,-206+j*13)], 7.5, 5.5), '#000') for j in range(3)), VE2, b=6, cont=(OC,2.4))
    c(F([(-34,-262),(-40,-300),(0,-316),(40,-300),(34,-262),(0,-250)], '#000'), VE, b=20, cont=OL, arte=''.join(tr([(-40,b),(0,b+7),(40,b)], 3.4, c='#527a34') for b in (-290,-276,-264)))
    c(F([(-66,-336),(-52,-384),(0,-402),(52,-384),(66,-336),(48,-300),(0,-288),(-48,-300)], '#000'), VE2, b=48, cont=OL, arte=''.join(el(a, b, r_, r_*.8, '#6f9b4a') for a, b, r_ in ((0,-388,9),(-20,-380,6),(20,-380,6),(-8,-374,5),(9,-373,5))))
    c(tr([(-34,-314),(0,-304),(34,-314)], 4.5), OC, 'liso', b=2, alt=0, sombra=0); c(el(-5,-324,2.2)+el(5,-324,2.2), OC, 'liso', b=1, alt=0, sombra=0)
    for sg in (-1, 1): c(el(sg*28,-346,21), CRE, b=8, alt=1, cont=(OC,2)); c(el(sg*27,-344,9.6,10.6), OC, 'liso', b=5, alt=0, sombra=0); c(el(sg*27-3,-348,3.6), '#ffffff', 'liso', b=1, alt=0, sombra=0)
    c(''.join(f'<path fill-rule="evenodd" d="M{sg*28-26} -346a26 26 0 1 0 52 0a26 26 0 1 0 -52 0ZM{sg*28-20} -346a20 20 0 1 1 40 0a20 20 0 1 1 -40 0Z"/>' for sg in (-1, 1))+tr([(-6,-350),(0,-353),(6,-350)], 6), AMA, b=3, alt=3, cont=(OC,1.6)); return R
def L_(w): return (OC, w)
def beijaflor(R, x, y, e=1.):
    """Zip: beija-flor pairando, de perfil para a direita. Centro no peito; 400 x 380."""
    c = Cx(R, x, y, e); OL = (OC, 3.2); VE, VE2 = '#2f9a5b', '#1c6e44'
    # cauda em leque
    for i, a in enumerate((34, 20, 6, -8)): c(g(F([(0,0),(-13,40),(-14,104),(0,122),(14,104),(13,40)], '#000'), -42, 76, 1, a+18), [TUR2, TUR, TUR2, TUR][i], b=9, cont=OL, arte=g(el(0,112,14,14,CRE), -42, 76, 1, a+18))
    # asa de trás
    pena = lambda a, l, w, cor: c(g(F([(-w*.25,8),(-w*.55,-l*.45),(-w*.42,-l*.86),(0,-l,1),(w*.42,-l*.84),(w*.5,-l*.45),(w*.25,8)], '#000'), -8, -36, 1, a), cor, b=6, alt=2, cont=(OC,2.4), arte=g(tr([(0,0),(0,-l*.9)], 2, c=TUR2), -8, -36, 1, a))
    for i in range(6): pena(-3-i*8, 196-i*9, 27, ['#7fc1bb', '#6fb5b0'][i % 2])
    c(F([(20,-86),(56,-58),(58,-8),(34,48),(-10,92),(-46,98),(-54,74),(-40,20),(-26,-40)], '#000'), VE, b=44, cont=OL, arte=''.join(el(a, b, 7, 5, VE2, 40) for a, b in ((-18,0),(-28,24),(-36,48),(-10,20),(-20,44),(-28,68),(-6,-20),(2,2)))); c(F([(48,-44),(58,-8),(34,48),(0,84),(-18,84),(16,40),(30,-6)], '#000'), CRE, b=18, alt=0, sombra=0)
    c(''.join(tr([(a,b),(a+8,b+16),(a+18,b+18)], 5) for a, b in ((8,76),(22,62))), '#3a2a20', b=2.4, cont=(OC,1))
    # cabeça, garganta e bico longo
    c(F([(96,-116),(150,-128),(232,-138,1),(152,-116),(96,-104)], '#000'), '#2b2024', b=5, cont=(OC,2)); c(F([(14,-92),(24,-138),(64,-156),(100,-136),(106,-108),(84,-76),(44,-64)], '#000'), VE, b=34, cont=OL, arte=''.join(el(a, b, 7, 5, VE2, 10) for a, b in ((40,-138),(56,-144),(36,-122),(52,-130),(70,-140))))
    c(F([(98,-106),(84,-76),(58,-46),(30,-56),(40,-84),(70,-98)], '#000'), LAR, b=16, cont=(OC,2.6), arte=''.join(el(a, b, 7, 4.5, AMA, 30) for a, b in ((82,-96),(68,-86),(80,-80),(54,-76),(66,-70),(50,-62))))
    c(el(76,-118,10.500,11.500), OC, 'liso', b=8, alt=0, sombra=0); c(el(73,-123,4), '#ffffff', 'liso', b=1, alt=0, sombra=0);
    # asa da frente, penas longas
    for i in range(9): pena(-108+i*6.6, 118+i*11, 27, [TUR, '#58b9b2'][i % 2])
    for i in range(7): pena(-110+i*9, 66+i*4, 24, ['#3fae6c', VE][i % 2])
    c(F([(16,-44),(4,-66),(-22,-72),(-42,-56),(-44,-32),(-20,-18),(8,-22)], '#000'), VE, b=16, cont=OL, arte=''.join(tr([(-6-i*14,-58+j*14),(-13-i*14,-51+j*14),(-6-i*14,-44+j*14)], 3, c=VE2) for i in range(3) for j in range(2)))
    return R
def bumper(R, x, y, r_, cor, txt=None, est=True):
    c = Cx(R, x, y, r_/60); c(el(0,0,60), '#dfe4e8', 'cromo', b=9, alt=9, cont=(OC,2.4)); c(el(0,0,49), cor, 'lampada', b=22, alt=3, cont=(OC,2)); 
    if est: c(estrela(0, 0, 34, 15, 8)+'', AMA if cor != AMA else VIN, 'lampada', b=6, alt=3, cont=(OC,2)); c(el(0,0,11), CRE, 'lampada', b=8, alt=2, cont=(OC,1.6))
def seta(R, x, y, r, e=1., cor=AMA): Cx(R, x, y, e, r)(F([(0,-34,1),(26,6,1),(11,6,1),(11,34,1),(-11,34,1),(-11,6,1),(-26,6,1)], '#000', n=2), cor, 'lampada', b=6, alt=0, sombra=0, cont=(OC,3))
def luz_(R, L, r_=9, cor=AMA): R.camada(''.join(el(a, b, r_) for a, b in L), cor, 'lampada', b=r_*.8, alt=0, sombra=0, cont=(OC,2))
def trilhos(R, pts, larg=30, w=9, alt=9, piso=None):
    if piso: R.camada(tr(pts, larg+w), piso, 'liso', b=2, alt=1, cont=(OC,2))
    for sg in (-1, 1): Q = [(x, y) for x, y, _ in ao_longo(pts, 7, sg*larg*.5)]; R.camada(f'<path d="{d(Q)}" fill="none" stroke="#000" stroke-width="{w}" stroke-linejoin="round"/>', '#dfe4e8', 'cromo', alt=alt, b=w*.5, cont=(OC,1.4))
def flipper(R, x, y, r, e=1.):
    c = Cx(R, x, y, e, r); c(F([(-20,0),(0,-21),(70,-14),(136,-9),(146,0),(136,9),(70,14),(0,21)], '#000'), LAR, 'aero', b=8, alt=10, cont=(OC,3)); c(F([(-13,0),(0,-13),(70,-7),(132,-3.5),(132,3.5),(70,7),(0,13)], '#000'), CRE, 'aero', b=6, alt=3, cont=(OC,1.6)); c(el(0,0,8), '#dfe4e8', 'cromo', b=6, alt=3, cont=(OC,1.4))
def ic(R, n):
    c = Cx(R, 0, 0, .86); OL = (OC, 2.8); O2 = (OC, 2)
    if n == 1: c(el(0,0,34), AMA, 'metal', b=6, cont=OL); c(el(0,0,25), '#e0a628', 'metal', b=4, alt=0); c(estrela(0, 1, 18, 8), AMA, 'aero', b=4, cont=O2)
    if n == 2:
        for a, cor in ((-21, TUR), (21, LAR)): c(ret(a-17, -32, 34, 64, 7), cor, b=6, cont=OL); c(ret(a-11, -23, 22, 20, 3), CRE, b=2, alt=0, cont=O2); c(ret(a-11, 10, 22, 7, 2), OC, 'liso', b=1, alt=0, sombra=0); c(el(a,-13,6), cor, 'lampada', b=4, alt=0, sombra=0)
    if n == 3: c(tr([(-17,-16),(-10,-32),(8,-34),(18,-20),(10,-6),(0,2),(0,12)], 12), AMA, 'lampada', b=6, cont=OL); c(el(0,30,7.500), AMA, 'lampada', b=6, cont=OL)
    if n == 4: c(tr([(-30,24,1),(0,-24,1),(30,24,1)], 7, n=2)+tr([(-30,24),(30,24)], 7), CRE, b=3, cont=O2); c(el(0,-24,14)+el(30,24,14), TUR, 'lampada', b=10, cont=OL); c(el(-30,24,14), LAR, 'lampada', b=10, cont=OL)
    if n == 5: c(g(ret(-42,-9,30,18,3)+ret(-14,-13,28,26,3)+ret(12,-17,26,34,4), 0, -8, 1, -22), AMA, 'metal', b=8, cont=OL); c(tr([(0,2),(-16,36)], 6)+tr([(0,2),(16,36)], 6), '#6a3a20', b=3, cont=O2)
    if n == 6: c(ret(-30, -38, 7, 78, 3), CRE, b=3, cont=O2); c(F([(-22,-34,1),(6,-38),(36,-30,1),(36,6,1),(6,0),(-22,6,1)], '#000'), CRE, b=4, cont=OL, arte=''.join(ret(-22+i*14.500, -40+j*13, 14.500, 13, 0, OC) for i in range(4) for j in range(4) if (i+j) % 2))
    if n == 7: c(tr([(-32,32),(-34,-6),(-10,-14),(8,-14)], 10)+F([(4,-32,1),(34,-14,1),(4,4,1)], '#000', n=2), AMA, 'lampada', b=5, cont=OL); c(tr([(-16,32),(10,30),(30,24)], 7), TUR, b=3, cont=O2)
    if n == 8:
        L = [(-30,-20),(-30,20)], [(0,-32),(0,0),(0,32)], [(30,-14),(30,14)]; c(''.join(tr([a, b], 3.4) for u, v in ((0,1),(1,2)) for a in L[u] for b in L[v]), CRE, b=1.6, cont=(OC,1.2), alt=1)
        for q, cor in zip(L, (TUR, AMA, LAR)): c(''.join(el(a, b, 9.500) for a, b in q), cor, 'lampada', b=7, cont=O2)
    if n == 9:
        for a, l, w, cor in ((-52,44,8,CRE),(0,60,18,AMA),(52,44,8,CRE)): c(g(F([(-w*.4,0,1),(-w*.4,-l*.6,1),(-w,-l*.6,1),(0,-l,1),(w,-l*.6,1),(w*.4,-l*.6,1),(w*.4,0,1)], '#000', n=2), 0, 24, 1, a), cor, 'lampada' if w > 9 else 'aero', b=4, cont=O2)
        bola(c, 0, 24, 14)
    if n == 10:
        c(F([(-42,-12),(-36,-36),(0,-42),(36,-36),(43,-10),(36,14),(0,20),(-36,14)], '#000')+el(-24,29,7.5)+el(-37,41,4), CRE, b=10, cont=OL); c(F([(-15,-34,1),(15,-34,1),(23,12,1),(-23,12,1)], '#000', n=2), TUR2, b=4, alt=1, cont=O2); c(el(0,-26,4.6), AMA, 'lampada', b=4, alt=1, cont=(OC,1.4)); c(el(-9,-14,4.6)+el(9,-14,4.6), LAR, 'lampada', b=4, alt=1, cont=(OC,1.4)); c(tr([(-17,-1),(-5,7)], 4)+tr([(17,-1),(5,7)], 4), CRE, b=2, alt=1, cont=(OC,1.2)); bola(c, 1, -3, 4)
    if n == 11: c(g(ret(-38,-22,76,44,6), 0, 0, 1, -14), OC, b=5, cont=(AMA,3)); R.tinta(g(g('<path d="'+''.join(f'M{x} -11h14v22h-14v-6h8v-4h-8zM{x+5} -7v3h4v-3z' for x in (-28,-7,14))+'" fill="#ff8a3c" fill-rule="evenodd"/>', 0, 0, 1, -14), 0, 0, .86))
    if n == 12: c(ret(-42,10,28,26,2)+ret(14,18,28,18,2), TUR, b=4, cont=OL); c(ret(-14,-4,28,40,2), LAR, b=4, cont=OL); c(estrela(0, -24, 19, 8.500), AMA, 'lampada', b=5, cont=OL)
    return R

def placar(R, x, y, e=1., txt='999', torto=0, humor='normal'):
    """O Placar: o painel dos pontos, com duas lâmpadas como olhos. Centro no meio; 300 x 250."""
    c = Cx(R, x, y, e, torto); OL = (OC, 3.4)
    c(ret(-44, 96, 88, 40, 6), '#8f979c', 'cromo', b=8, cont=OL); c(ret(-150, -112, 300, 220, 26), '#dfe4e8', 'cromo', b=12, alt=6, cont=OL); c(ret(-136, -98, 272, 192, 18), VIN, b=14, alt=1, cont=(OC, 2.4), arte=''.join(f'<path d="M0 0L{400*math.cos(a):.0f} {400*math.sin(a):.0f}L{400*math.cos(a+.13):.0f} {400*math.sin(a+.13):.0f}Z" fill="#93283d"/>' for a in (2*math.pi*i/24 for i in range(24))))
    for sg in (-1, 1): c(el(sg*58, -50, 33), '#dfe4e8', 'cromo', b=7, alt=3, cont=OL); c(el(sg*58, -50, 25), AMA, 'lampada', b=18, alt=1, cont=(OC, 2)); c(el(sg*58+(6 if humor == 'vidrado' else 0), -46, 8, 10), OC, 'liso', b=4, alt=0, sombra=0)
    c(ret(-112, 4, 224, 74, 10), OC, 'liso', b=6, alt=3, cont=(AMA, 3)); w = 224/len(txt)
    for i, ch in enumerate(txt): c(ret(-108+i*w, 9, w-6, 64, 5), CRE, 'aero', b=8, alt=1, arte=letra(ch, -108+i*w+(w-6)/2, 60, 52, 'forte', cor=OC)+ret(-108+i*w, 40, w-6, 2, 0, '#b9a98a'))
    luz = [(-120+i*40, -128) for i in range(7)]; c(''.join(el(a, b, 10) for a, b in luz), AMA, 'lampada', b=7, alt=2, cont=(OC, 2)); return R
def ratinho(R, x, y, e=1., passo=0):
    """Rat correndo de lado, para a direita. Base 0 nos pés; 260 x 120."""
    c = Cx(R, x, y, e); OL = (OC, 4)
    cd = [(-84,-44),(-128,-34),(-160,-58),(-190,-50)] if not passo else [(-84,-44),(-126,-56),(-160,-40),(-192,-62)]
    c(afina(cd, 14, 4, '#000', 9)+el(*cd[-1], 2), ROSA, b=6, cont=OL)
    pe = lambda a, b, dx: c(braco([(a,-30),(a+dx*.5,-16),(a+dx,-6)], 20, 11, 15)+el(a+dx+7,-5,12,6), b, b=8, cont=OL)
    for a, dx in ((-52, -16), (40, 18)) if not passo else ((-52, 20), (40, -14)): pe(a, '#6f4629', dx)
    c(F([(-92,-46),(-70,-90),(-14,-102),(44,-88),(62,-60),(48,-26),(-20,-16),(-76,-22)], '#000'), CAST, b=34, cont=OL, arte=el(-10,-20,62,16,CRE))
    for a, dx in ((-62, 22), (30, -12)) if not passo else ((-62, -14), (30, 20)): pe(a, CAST, dx)
    c(el(34,-106,19,21), CAST, b=8, cont=OL); c(el(35,-104,12,14), ROSA, b=8, alt=0, sombra=0)
    c(F([(34,-92),(62,-108),(96,-92),(128,-62),(122,-48),(84,-38),(48,-44)], '#000'), CAST, b=30, cont=OL); c(el(127,-60,7.5), '#e2766d', b=5, cont=(OC, 3)); c(el(84,-76,8,9), OC, 'liso', b=5, alt=0, sombra=0); c(el(82,-80,3), '#fff', 'liso', b=1, alt=0, sombra=0)
    c(el(56,-112,19,21,r=14), CAST, b=8, cont=OL); c(el(57,-110,12,14,r=14), ROSA, b=8, alt=0, sombra=0)
    R.tinta(g(''.join(afina([(116,-54+i*3),(134,-50+i*9),(150,-50+i*13)], 2.6, .8, OC) for i in range(3)), x, y, e)); return R
