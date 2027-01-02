"""Rat.rl: roda o código da pessoa contra cada caso do exercício. O mesmo arquivo roda no navegador (Pyodide) e no CI (ferramentas/conferir_codigo.py).

Um caso é um programa montado em três pedaços: antes (o que o exercício já traz pronto), o que a pessoa escreveu, e depois (a prova do jogo).
Todas as funções test_* são chamadas, uma a uma, como faria um executor de testes.
"""
import ast
import contextlib
import io
import json
import sys
import traceback

SISTEMA, SEU, PROVA = "sistema.py", "seu_codigo.py", "prova.py"


class MuitaSaida(BaseException):
    """O texto passou do limite: quase sempre um print dentro de um laço sem fim."""


class _Saida(io.StringIO):
    def write(self, s):
        if self.tell() + len(s) > 20_000:
            raise MuitaSaida("print")
        return super().write(s)


def _curto(v):
    r = repr(v)
    return r if len(r) <= 90 else r[:87] + "..."


def _valor(no, q):
    """O valor de um pedaço do assert, sem np.float64(...) e sem rabo de casas decimais."""
    v = eval(compile(ast.Expression(no), "<valor>", "eval"), q.f_globals, q.f_locals)
    if hasattr(v, "tolist") and type(v).__module__ == "numpy":
        v = v.tolist()
    return _curto(float(f"{v:.6g}") if isinstance(v, float) else v)


def _lados(t):
    """De `f(x) == 3`, `abs(f(x) - 3) < eps` ou `np.allclose(f(x), 3)`, separa o que veio do código e o que se esperava."""
    if isinstance(t, ast.Compare) and len(t.ops) == 1:
        e = t.left
        if isinstance(t.ops[0], ast.Lt) and isinstance(e, ast.Call) and getattr(e.func, "id", "") == "abs" and isinstance(e.args[0], ast.BinOp) and isinstance(e.args[0].op, ast.Sub):
            return e.args[0].left, e.args[0].right
        return e, (t.comparators[0] if isinstance(t.ops[0], ast.Eq) else None)
    if isinstance(t, ast.Call) and getattr(t.func, "attr", "") == "allclose":
        return t.args[0], t.args[1]
    return None, None


def _explica(e, fontes):
    """Para um assert que falhou: a linha, o valor que apareceu e, quando dá para saber, o esperado."""
    tb = e.__traceback__
    ultimo = None
    while tb:
        if tb.tb_frame.f_code.co_filename in fontes:
            ultimo = tb
        tb = tb.tb_next
    if ultimo is None:
        return None, None, None, None, None
    arq, n, q = ultimo.tb_frame.f_code.co_filename, ultimo.tb_lineno, ultimo.tb_frame
    linha = fontes[arq].split("\n")[n - 1].strip()
    deu = quer = None
    if isinstance(e, AssertionError):
        try:
            no = ast.parse(linha).body[0]
            partes = no.test.values if isinstance(no.test, ast.BoolOp) else [no.test]
            falsa = next(p for p in partes if not eval(compile(ast.Expression(p), "<valor>", "eval"), q.f_globals, q.f_locals))
            veio, certo = _lados(falsa)
            if veio is not None:
                deu = _valor(veio, q)
                quer = _valor(certo, q) if certo is not None else None
        except Exception:
            deu = quer = None
    return arq, n, linha, deu, quer


class SemTeclado(Exception):
    """Não há onde digitar: input() avisa em vez de dar erro de sistema."""


def _sem_teclado(*_):
    raise SemTeclado("input()")


def _caso(c, aluno):
    fontes = {SISTEMA: c.get("antes") or "", SEU: aluno, PROVA: c.get("depois") or ""}
    ns = {"__name__": "oficina", "input": _sem_teclado}
    try:
        for arq in (SISTEMA, SEU, PROVA):
            if fontes[arq].strip():
                exec(compile(fontes[arq], arq, "exec"), ns)
        testes = [(k, v) for k, v in ns.items() if k.startswith("test") and callable(v)]
        if not testes:
            return {"estado": "semteste"}
        for _, t in testes:
            t()
        return {"estado": "passou", "testes": len(testes)}
    except (Exception, MuitaSaida, SystemExit) as e:
        if isinstance(e, SyntaxError):
            return {"estado": "erro", "tipo": type(e).__name__, "msg": str(e.msg), "linha": e.lineno, "arq": e.filename}
        arq, n, linha, deu, quer = _explica(e, fontes)
        return {"estado": "falhou" if isinstance(e, AssertionError) else "erro", "tipo": type(e).__name__, "msg": str(e)[:200], "linha": n, "arq": arq, "codigo": linha, "deu": deu, "quer": quer}


def _espera(c, r):
    """O caso saiu como o exercício pede? Um teste só reprova de verdade quando o assert falha ou quando o próprio sistema quebra."""
    if c["espera"] == "passa":
        return r["estado"] == "passou"
    return r["estado"] == "falhou" or (r["estado"] == "erro" and r.get("arq") == SISTEMA)


def rodar(pedido):
    p = json.loads(pedido)
    saida, casos = _Saida(), []
    sys.setrecursionlimit(1000)
    with contextlib.redirect_stdout(saida), contextlib.redirect_stderr(io.StringIO()):
        for c in p["casos"]:
            r = _caso(c, p["codigo"])
            r["ok"] = _espera(c, r)
            casos.append(r)
    return json.dumps({"ok": all(c["ok"] for c in casos), "casos": casos, "saida": saida.getvalue()[:2000]}, ensure_ascii=False)
