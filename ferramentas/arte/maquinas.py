"""As doze máquinas do salão, em três estados: pano (ainda coberta), traco (acesa pela metade) e pronto (o vidro inteiro aceso)."""
from vidros import *
MW, MH = 300, 540; COR = {1: (LAR, VIN), 2: (TUR, '#a5411a'), 3: (AMA, ROX), 4: (TUR2, VIN), 5: (AMA, '#1b2f5c'), 6: (VIN, TUR2), 7: (LAR, TUR2), 8: (TUR, ROX), 9: (VIN, '#a5411a'), 10: (LAR, '#1b2f5c'), 11: (AMA, VIN), 12: (LAR, TUR2)}
def pernas(R):
    c = Cx(R, 0, 0); OL = (OC, 3)
    for sg in (-1, 1): c(ret(150+sg*70-6, 372, 12, 96, 3), '#9aa3a9', 'cromo', b=4, alt=1, cont=(OC, 2.4)); c(ret(150+sg*112-10, 400, 20, 128, 4), '#dfe4e8', 'cromo', b=7, cont=OL); c(ret(150+sg*112-14, 520, 28, 12, 5), OC, 'liso', b=4, alt=2)
def cola(R, im, x, y, w, h):
    """Cola uma imagem pronta dentro da folha (o vidro dentro da moldura)."""
    k = R.k; a = np.asarray(Image.fromarray((im*255).astype(np.uint8)).resize((round(w*k), round(h*k)), Image.LANCZOS)).astype(np.float32)/255; i, j = round((y-R.vb[1])*k), round((x-R.vb[0])*k); m = nd.gaussian_filter(raster(a.shape[1], a.shape[0], ret(0, 0, a.shape[1], a.shape[0], 8*k), 1)[..., 3], .6); q = R.c[i:i+a.shape[0], j:j+a.shape[1]]; q[:] = mistura(q, a, m)
def maquina(n, estado, v=None, esc=2):
    R = Pilha(MW, MH, '#fff', esc, None, n, True); c = Cx(R, 0, 0); OL = (OC, 3.4); a, b = COR[n]; pernas(R)
    if estado == 'pano':
        t = ('#c9b48c', '#b79a86', '#a9b0a0')[n % 3]; r = random.Random(n)
        c(F([(30,26), (90,12), (210,12), (270,26), (276,120), (270,220), (292,300), (296,410), (262,426), (226,410), (186,430), (150,414), (110,430), (72,410), (36,426), (4,410), (8,300), (30,220), (24,120)], '#000'), t, 'aero', b=26, cont=OL, arte=''.join(afina([(x, 30+r.random()*20), (x+r.uniform(-6, 6), 200), (x+(x-150)*.16+r.uniform(-6, 6), 418)], 2, 9, '#000', 5, 'opacity=".16"')+afina([(x+9, 40+r.random()*30), (x+9+r.uniform(-6, 6), 200), (x+9+(x-150)*.16, 414)], 2, 7, '#fff', 4, 'opacity=".22"') for x in range(44, 262, 24)))
        c(tr([(26, 214), (150, 236), (274, 214)], 7), VIN, b=3, alt=3, cont=(OC, 2)); c(el(150, 234, 9), AMA, 'metal', b=5, alt=3, cont=(OC, 2)); c(ret(112, 252, 76, 54, 8), CRE, 'aero', b=5, alt=4, cont=(OC, 2.4)); R.tinta(letra(f'{n}', 150, 294, 42, cor=VIN)); return R.fim()
    meia = estado == 'traco'; escuro = lambda cor: '#'+''.join(f'{int(255*min(1, x)):02x}' for x in (hexa(cor)*.55+hexa('#3a2c30')*.3))
    c(Z([(48,222), (252,222), (292,392), (8,392)]), b, b=10, cont=OL); c(Z([(60,232), (240,232), (272,378), (28,378)]), '#0a4c52' if not meia else '#12363a', 'liso', b=6, alt=0, cont=(OC, 2.4))
    def luz(cor, lado): ac = not meia or lado < 150; return (cor if ac else '#6a5b5f'), ('lampada' if ac else 'liso')
    for x, y, q, cor in ((112, 268, 17, a), (188, 268, 17, AMA if a != AMA else LAR), (150, 300, 18, CRE)): k, m = luz(cor, x); c(el(x, y, q+4, (q+4)*.72), '#dfe4e8', 'cromo', b=4, alt=5, cont=(OC, 2)); c(el(x, y-2, q, q*.72), k, m, b=9, alt=2, cont=(OC, 1.6))
    for x, y in ((66, 262), (60, 292), (53, 322), (234, 262), (240, 292), (247, 322)): k, m = luz(AMA, x); c(el(x, y, 6, 4.6), k, m, b=4, alt=0, sombra=0, cont=(OC, 1.4))
    for sg in (-1, 1): c(tr([(150+sg*66, 342), (150+sg*20, 362)], 14), luz(LAR, 150+sg*66)[0], b=5, alt=4, cont=(OC, 2.4)); c(tr([(150+sg*64, 343), (150+sg*22, 361)], 6), CRE, b=3, alt=1)
    c(ret(0, 384, 300, 44, 9), a, b=12, alt=5, cont=OL); c(ret(124, 391, 52, 30, 5), '#dfe4e8', 'cromo', b=5, alt=2, cont=(OC, 2.4)); c(ret(146, 397, 8, 18, 3), OC, 'liso', b=2, alt=0, sombra=0); R.tinta(letra(f'{n}', 62, 419, 34, cor=CRE if a not in (AMA,) else VIN)); c(el(262, 406, 11), LAR if a != LAR else VIN, 'aero', b=8, alt=4, cont=(OC, 2.4))
    c(ret(6, 20, 288, 212, 16), b, b=12, alt=7, cont=OL); c(ret(15, 29, 270, 192, 11), '#dfe4e8', 'cromo', b=5, alt=1, cont=(OC, 2)); im = (v if v is not None else vidro(n, 1))
    if meia:
        cz = im.mean(-1, keepdims=True)*.9+im*.1; h_, w_ = im.shape[:2]; xx = np.linspace(0, 1, w_)[None, :]; yy = np.linspace(0, 1, h_)[:, None]; f = suave(.40, .60, xx+(.5-yy)*.16)[..., None]; im = im*(1-f)+(cz*np.array((.36, .31, .36))+.03)*f
    R.tinta(f'<path d="M31 45H118L62 205H31Z" fill="#fff" opacity=".10"/>'); q = [(20+i*37.2, 12) for i in range(8)]
    for x, y in q: k, m = luz(AMA, x); c(el(x, y, 8.5), k, m, b=6, alt=2, cont=(OC, 2))
    return R.fim()
if __name__ == '__main__':
    X = [(n, e) for n, e in ((1,'pano'), (2,'pano'), (3,'traco'), (4,'traco'), (7,'pronto'), (11,'pronto'))]; R = Pilha(1800, 560, VIN, 1); raios(R, 1, 900, 200, 24, 1800, 560); q = R.fim()[0]
    for i, (n, e) in enumerate(X): a, al = maquina(n, e, esc=1); q[10:550, i*300:i*300+300] = mistura(q[10:550, i*300:i*300+300], a, al)
    grava(q, '/tmp/a/maq.png')
