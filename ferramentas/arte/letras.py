"""Texto desenhado: as letras das fontes do jogo viram caminhos de SVG, para receber volume e luz como qualquer peça."""
from pathlib import Path
from fontTools.ttLib import TTFont; from fontTools.pens.svgPathPen import SVGPathPen; from fontTools.pens.transformPen import TransformPen
_D = Path(__file__).resolve().parents[2]/'fontes'
_F = {k: TTFont(_D/f'{a}.woff2') for k, a in (('titulo', 'shrikhand-latin-400-normal'), ('forte', 'rubik-latin-800-normal'))}
def largura(s, tam, fonte='titulo'): f = _F[fonte]; c = f.getBestCmap(); h = f['hmtx']; return sum(h[c[ord(a)]][0] for a in s)*tam/f['head'].unitsPerEm
def letra(s, x, y, tam, fonte='titulo', meio=True, cor='#000', esp=0):
    f = _F[fonte]; c = f.getBestCmap(); gs = f.getGlyphSet(); k = tam/f['head'].unitsPerEm; x -= (largura(s, tam, fonte)+esp*(len(s)-1))/2 if meio else 0; pen = SVGPathPen(gs)
    for a in s: n = c[ord(a)]; gs[n].draw(TransformPen(pen, (k, 0, 0, -k, x, y))); x += f['hmtx'][n][0]*k+esp
    return f'<path d="{pen.getCommands()}" fill="{cor}"/>'
