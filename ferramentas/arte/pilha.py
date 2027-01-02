"""Peças empilhadas com volume: cada camada vira uma chapa com altura, luz, brilho e sombra. Materiais: lata, cromo, lampada, aero (aerógrafo), madeira, liso, metal."""
from kit import *; from traco import *
def _n(v): v = np.array(v, np.float32); return v/np.linalg.norm(v)
LUZ = _n((-.46, -.62, .64)); MEIO = _n(LUZ+np.array((0, 0, 1)))
RAMPA = (np.array([0, .30, .46, .52, .60, .78, 1.]), np.array([[.36,.42,.50],[.66,.73,.80],[.96,.98,1.],[.99,.99,.98],[.30,.29,.31],[.60,.57,.55],[.93,.89,.82]]))
class Pilha:
    def __init__(s, w, h, cor='#efe7d6', esc=2, vb=None, seed=1, alfa=False):
        s.w, s.h, s.e, s.vb = w, h, esc, vb or (0, 0, w, h); s.k = w*esc/s.vb[2]; s.H, s.W = round(h*esc), round(w*esc); s.seed = seed; s.n = 0
        s.gr = ruido((s.H+400, s.W+400), 3, seed+3, 2)-.5; s.gl = ruido((s.H+400, s.W+400), 60*esc/2, seed+4, 3)-.5
        s.A = np.zeros((s.H, s.W), np.float32) if alfa else np.ones((s.H, s.W), np.float32); s.c = np.ones((s.H, s.W, 3), np.float32)*hexa(cor)
        s.sh = np.zeros((s.H, s.W), np.float32)
    def _r(s, svg): return raster(s.w, s.h, svg, s.e, ' '.join(map(str, s.vb)))
    def _box(s, m, g_):
        ys, xs = np.where(m > .02)
        if not len(ys): return None
        g_ = int(g_); return slice(max(0, ys.min()-g_), min(s.H, ys.max()+g_+1)), slice(max(0, xs.min()-g_), min(s.W, xs.max()+g_+1))
    def _janela(s, svg, folga):
        """Acha a região ocupada numa versão pequena, para só trabalhar nela."""
        q = 8; W, H = -(-s.W//q), -(-s.H//q); vb = (s.vb[0], s.vb[1], W*q/s.k, H*q/s.k); m = raster(W, H, svg, 1, ' '.join(map(str, vb)))[..., 3]; ys, xs = np.where(m > 0)
        if not len(ys): return None
        f = int(folga)+q; return slice(max(0, int(ys.min())*q-f), min(s.H, int(ys.max()+1)*q+f)), slice(max(0, int(xs.min())*q-f), min(s.W, int(xs.max()+1)*q+f))
    def _rj(s, svg, J):
        y0, y1, x0, x1 = J[0].start, J[0].stop, J[1].start, J[1].stop; return raster(x1-x0, y1-y0, svg, 1, f'{s.vb[0]+x0/s.k} {s.vb[1]+y0/s.k} {(x1-x0)/s.k} {(y1-y0)/s.k}')
    def camada(s, svg, cor, mat='lata', alt=4, b=7, sombra=.45, arte='', tom=None, cont=None, desl=0, gasto=.5, veio=0, luz=1.):
        """svg = silhueta; arte = desenho impresso sobre ela; b = raio da borda arredondada; cont = (cor, largura) do contorno; tom = (ângulo, a, b)."""
        k = s.k; J = s._janela(svg, (alt*4+(cont[1] if cont else 0)+6)*k+10)
        if J is None: return s
        m0 = s._rj(svg, J)[..., 3]
        if cont: ext = np.clip(cont[1]*k+.5-nd.distance_transform_edt(m0 < .5), 0, 1).astype(np.float32); ext = np.maximum(np.clip((nd.gaussian_filter(ext, .55*k)-.5)*1.7*k*.7+.5, 0, 1), m0)
        else: ext = m0
        bx = J; s.n += 1; m, e_ = m0, ext; dx, dy = .5*alt*k, .8*alt*k
        if sombra:
            for sg, f, q in ((alt*k*.8+.5, sombra, 1), (alt*k*.22+.6, sombra*.55, .35)):
                z = nd.shift(nd.gaussian_filter(e_, sg), (dy*q, dx*q), order=1, mode='nearest'); s.c[bx] *= (1-f*z*(1-e_))[..., None]
        if cont: s.c[bx] = mistura(s.c[bx], np.ones_like(s.c[bx])*hexa(cont[0]), e_); s.A[bx] = np.maximum(s.A[bx], e_)
        q = np.ones(m.shape+(3,), np.float32)*hexa(cor)
        if arte: r = s._rj(g(arte, desl, desl*.6), J); q = mistura(q, r[..., :3], r[..., 3])
        if tom:
            a, t0, t1 = tom; yy, xx = np.mgrid[0:m.shape[0], 0:m.shape[1]]; p_ = xx*math.cos(math.radians(a))+yy*math.sin(math.radians(a)); on = m > .5
            lo, hi = (p_[on].min(), p_[on].max()) if on.any() else (0, 1); q = q*(t0+(t1-t0)*np.clip((p_-lo)/(hi-lo+1e-6), 0, 1))[..., None]
        B = max(1.2, b*k); dist = nd.distance_transform_edt(m > .5).astype(np.float32); D = np.clip(dist/B, 0, 1); hh = np.sqrt(np.clip(1-(1-D)**2, 0, 1))*B*.8; rng = np.random.default_rng(s.seed*100+s.n)
        oy, ox = (int(v) for v in rng.integers(0, 400, 2)); jj = slice(bx[0].start+oy, bx[0].stop+oy), slice(bx[1].start+ox, bx[1].stop+ox); gr, gl = s.gr[jj], s.gl[jj]
        if mat in ('lata', 'cromo', 'metal'): hh = hh+gl*(3.2 if mat == 'lata' else 1.6)*k
        hh = nd.gaussian_filter(hh, max(.7, B*.10)); gy, gx = np.gradient(hh); nz = 1/np.sqrt(gx*gx+gy*gy+1); nx, ny = -gx*nz, -gy*nz
        df = np.clip(nx*LUZ[0]+ny*LUZ[1]+nz*LUZ[2], 0, 1); sp = np.clip(nx*MEIO[0]+ny*MEIO[1]+nz*MEIO[2], 0, 1); dn = df/LUZ[2]
        if mat == 'lata':
            o = q*(.50+.50*dn*luz)[..., None]*(1+gr*.05)[..., None]; o += (.42*suave(.955, 1, sp)*(D < 1)+.10*suave(.93, 1, sp))[..., None]
            fio = np.clip(1.5*k*.55-dist, 0, 1)*gasto; o = mistura(o, np.ones_like(o)*(hexa('#cfcabd')*(dn*.9)[..., None]), fio*(gr*2.2+.7).clip(0, 1))
        elif mat in ('cromo', 'metal'):
            t = np.clip(.5+ny*.50+nx*.16+gr*.02, 0, 1); ch = np.stack([np.interp(t, RAMPA[0], RAMPA[1][:, i]) for i in range(3)], -1); o = ch*(q*.5+.5) if mat == 'cromo' else (q*(.55+.45*dn)[..., None]*(1+gr*.10)[..., None]*.62+ch*q*.38); o += (.5*suave(.96, 1, sp))[..., None]*(1 if mat == 'cromo' else .4)
        elif mat == 'lampada':
            yy, xx = np.mgrid[0:m.shape[0], 0:m.shape[1]]; ce = nd.gaussian_filter(D, B*.4); o = q*(.72+.34*ce)[..., None]+(.30*ce**2)[..., None]*np.array([1, .95, .75]); o = o*(.8+.2*dn)[..., None]+(.6*suave(.965, 1, sp)*(D < 1))[..., None]
        elif mat == 'aero':
            o = q*(.46+.54*dn*luz)[..., None]; o = o+(1-o)*(.34*suave(.93, 1, sp))[..., None]; o *= (1+gr*.10)[..., None]
        elif mat == 'madeira':
            yy, xx = np.mgrid[0:m.shape[0], 0:m.shape[1]].astype(np.float32); a = math.radians(veio); u = (xx*math.cos(a)+yy*math.sin(a))/k; v = (-xx*math.sin(a)+yy*math.cos(a))/k; fa = rng.random()*50
            w_ = v*.55+gl*9+np.sin(u*.011+fa)*3; an = .5+.5*np.sin(w_*1.3+np.sin(w_*.37+fa)*2.2); fi = nd.gaussian_filter1d(gr, 9*k*.5, axis=1 if abs(math.cos(a)) > .7 else 0); o = q*(.80+.16*an+fi*.9)[..., None]*(.55+.45*dn)[..., None]; o += (.10*suave(.95, 1, sp))[..., None]
        else: o = q*(1+(dn-1)*.7*luz)[..., None]*(1+gr*.06)[..., None]
        s.c[bx] = mistura(s.c[bx], np.clip(o, 0, 1).astype(np.float32), m); s.A[bx] = np.maximum(s.A[bx], m); return s
    def tinta(s, svg, f=1.):
        """Impressão lisa por cima de tudo."""
        r = s._r(svg); a = r[..., 3]*f; s.c = mistura(s.c, r[..., :3], a); s.A = np.maximum(s.A, a); return s
    def tom(s, svg, f, borra=6):
        m = nd.gaussian_filter(s._r(svg)[..., 3], borra*s.k); s.c *= (1+(f-1)*m)[..., None]; return s
    def brilho(s, svg, f=.5, borra=14):
        """Halo de luz (soma)."""
        r = s._r(svg); a = np.stack([nd.gaussian_filter(r[..., i]*r[..., 3], borra*s.k) for i in range(3)], -1); s.c = 1-(1-np.clip(s.c, 0, 1))*(1-np.clip(a*f, 0, 1)); return s
    def riscos(s, n=60, f=.25):
        r = random.Random(s.seed); x0, y0, w, h = s.vb; sv = ''
        for _ in range(n): x, y, a, l = x0+r.random()*w, y0+r.random()*h, r.uniform(-.6, .6)+(1.5 if r.random() < .3 else 0), r.uniform(6, 46); sv += f'<path d="M{x:.1f} {y:.1f}l{math.cos(a)*l:.1f} {math.sin(a)*l:.1f}" stroke="#fff" stroke-width="{r.uniform(.4,1.1):.2f}" stroke-linecap="round"/>'
        a = s._r(sv)[..., 3]*f*(s.A > .9); s.c = mistura(s.c, np.ones_like(s.c)*hexa('#e6e0d2'), a); return s
    def fim(s): return np.clip(s.c, 0, 1), s.A
class Desl:
    """A mesma folha, com a origem deslocada (para pranchas de conferência)."""
    def __init__(s, R, x, y): s.R, s.x, s.y = R, x, y
    def camada(s, m, cor, mat='lata', arte='', **k): s.R.camada(g(m, s.x, s.y), cor, mat, arte=g(arte, s.x, s.y) if arte else '', **k)
    def tinta(s, m, f=1.): s.R.tinta(g(m, s.x, s.y), f)
def P(L, sg=1): return [(sg*a[0], a[1])+tuple(a[2:]) for a in L]
def braco(pts, w0, w1, wm=None):
    """Membro que afina, com as pontas redondas."""
    return afina(pts, w0, w1, '#000', wm)+el(pts[0][0], pts[0][1], w0*.5)+el(pts[-1][0], pts[-1][1], w1*.5)
def Z(L, n=2): return F([p[:2]+(1,) for p in L], '#000', n=n)
def ret(x, y, w, h, r=0, c='#000', extra=''): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{c}" {extra}/>'
def tr(pts, w, fechada=False, n=14, c='#000', ponta='round', extra=''): return f'<path d="{d(curva(pts, fechada, n), fechada)}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="{ponta}" stroke-linejoin="round" {extra}/>'
def arc(x, y, r, a0, a1, w, c='#000', ponta='round'):
    a0, a1 = math.radians(a0), math.radians(a1); return f'<path d="M{x+r*math.cos(a0):.1f} {y+r*math.sin(a0):.1f}A{r} {r} 0 {int(abs(a1-a0) > math.pi)} {int(a1 > a0)} {x+r*math.cos(a1):.1f} {y+r*math.sin(a1):.1f}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="{ponta}"/>'
def estrela(x, y, R1, R2, n=5, c='#000', r=-90): return '<path d="M'+'L'.join(f'{x+(R1 if i%2==0 else R2)*math.cos(math.radians(r+i*180/n)):.1f} {y+(R1 if i%2==0 else R2)*math.sin(math.radians(r+i*180/n)):.1f}' for i in range(2*n))+f'Z" fill="{c}"/>'
def engrenagem(x, y, r, n=10, dente=.22, furo=.35, c='#000'):
    q = []
    for i in range(n): a = 2*math.pi*i/n; q += [(x+math.cos(a+b*2*math.pi/n)*R_, y+math.sin(a+b*2*math.pi/n)*R_) for b, R_ in ((-.30, r*(1-dente)), (-.20, r), (.20, r), (.30, r*(1-dente)))]
    f = r*furo; return f'<path fill-rule="evenodd" fill="{c}" d="{d(q, True)}M{x-f} {y}a{f} {f} 0 1 0 {2*f} 0a{f} {f} 0 1 0 {-2*f} 0Z"/>'
