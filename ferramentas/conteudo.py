"""Rat.rl: peças para escrever o conteúdo das missões em Python (PT e EN lado a lado).
Os arquivos ato1.py … ato4.py usam estas funções; gerar_conteudo.py junta tudo em conteudo/jogo.json.

O código das missões é escrito uma vez, com nomes em português, dentro de cod(...). A versão em inglês sai do
glossário abaixo, palavra por palavra (distancia_exata vira distance_exact). Comentários e frases vão entre «português|inglês».
ferramentas/conferir_codigo.py roda os dois idiomas."""
import keyword, re, builtins

GLOSS = dict(x.split("=") for x in """
estado=state estados=states acao=action acoes=actions recompensa=reward recompensas=rewards mesa=table jogar=play partida=game partidas=games fim=done comecar=reset passo=step politica=policy cortou=truncated acabou=terminated
ajuda=help cautela=caution conhecidas=known duas=two final=final negativas=negatives recusa=rejects rede=net registros=records uma=one vantagens=advantages
avaliar=evaluate chega=arrives chegou=arrived cortada=cut_off fracao=fraction sorte=luck rede_alvo=target_net valor_final=final_value pot_antes=pot_before pot_depois=pot_after moldar=shape perto=near ida=going ganhar=win vitorias=wins iguais=equal sempre=always chance_de_ganhar=chance_of_winning
treino=training Esteira=Conveyor grande=large opcoes=options qlearning=qlearning repetir=repeat sarsa=sarsa vazia=empty volta=lap
agente=agent escolher=choose media=average medias=averages maquina=machine maquinas=machines vezes=counts valor=value valores=values melhor=best melhores=best_ones sorteio=rng chance=chance semente=seed sementes=seeds ficha=coin fichas=coins
atualizar=update erro=error alvo=target alvos=targets alfa=alpha gama=gamma proximo=next_state proxima=next_action proximos=next_states futuro=future retorno=ret retornos=returns casa=square casas=squares vistas=seen vista=seen visto=seen antes=before depois=after nova=new novo=new novos=new antiga=old
varredura=sweep transicoes=transitions transicao=transition bonus=bonus duvida=doubt total=total soma=total_sum resposta=answer lista=items maior=highest menor=lowest pior=worst quantas=how_many quantos=how_many resumo=summary finais=finals meio=middle erro_padrao=standard_error folga=margin
lote=batch pesos=weights peso=weight nota=score notas=scores base=baseline probabilidade=probability probabilidades=probs preferencias=prefs preferencia=preference treinar=train episodio=episode episodios=episodes laco=loop
ralo=drain saida=exit_ bola=ball direita=right esquerda=left cima=up baixo=down limite=limit contagem=counts minimo=minimum permitidas=allowed permitida=allowed moldar=shape potencial=potential distancia=distance perto=near longe=far molde=shaping extra=extra
de=of da=of do=of em=in no=in na=in por=per com=with sem=without e=and ou=or a=a primeiro=first ultimo=last todos=all_of cada=each outro=other um=one dois=two tres=three zero=zero caminho=path tamanho=size jogadas=moves jogada=move pontos=points pares=pairs par=pair
acaso=random_pick dez=ten guloso=greedy mil=thousand ponto=point primeira=first quinta=fifth ucb=ucb inicio=start meta=goal linha=row coluna=column lado=side razao=ratio corte=clip vantagem=advantage regra=rule simples=simple tabela=table numero=number numeros=numbers certo=right errado=wrong feito=done guardar=store chave=key mapa=map_ certa=right_one seguro=safe copia=copy parado=still
""".split())
# palavras que já valem nos dois idiomas
IGUAIS = set(keyword.kwlist) | set(dir(builtins)) | set("""append sort key reverse split join items keys values get copy pop insert remove extend update add index count setdefault random Random choice randrange seed gauss sqrt log exp log2 math statistics mean stdev isclose inf np numpy
array max axis min argmax x y z i j k n m d r s v p b c w u t g f e N Q V G S A B T R E H W self a o main import env step reset defaultdict collections approx eps epsilon py softmax q h sum abs len range enumerate zip dict list gym gymnasium make render observation reward info action_space sample terminated truncated
stable_baselines3 DQN PPO learn init model policy MlpPolicy""".split())
_ID = re.compile(r"[A-Za-zÀ-ÿ_][A-Za-zÀ-ÿ_0-9]*")
FALTAM = set()

def _palavra(w):

    if w in GLOSS: return GLOSS[w]
    if w.lower() in GLOSS: g = GLOSS[w.lower()]; return g.upper() if w.isupper() and len(w) > 1 else g[0].upper() + g[1:] if w[0].isupper() else g
    return None

def _nome(m, avisa=True):
    w = m.group(0)
    if w in IGUAIS: return w
    t = _palavra(w)
    if t: return t
    sai = []
    for p in re.split(r"(_|\d+)", w):
        if not p or p == "_" or p.isdigit(): sai.append(p); continue
        t = _palavra(p) if p not in ("test",) else p
        if t is None:
            if avisa and p not in IGUAIS and p.lower() not in IGUAIS: FALTAM.add(p)
            t = p
        sai.append(t)
    return "".join(sai)

def traduz(src, avisa=True):
    """Só o código; o que está em «pt|en» já vem escrito nos dois idiomas. O que está entre aspas fica como está."""
    partes = re.split(r"(«[^»]*»|\"[^\"\n]*\"|'[^'\n]*')", src)
    return "".join(p[1:-1].split("|")[1] if p.startswith("«") else p if p[:1] in "\"'" else _ID.sub(lambda m: _nome(m, avisa), p) for p in partes)

def cod(src):
    if isinstance(src, dict): return src
    src = src.strip("\n")
    return {"pt": re.sub(r"«([^|»]*)\|[^»]*»", r"\1", src), "en": traduz(src)}

def L(pt, en):
    """Texto nos dois idiomas. Dentro de `crases`, o código pode ficar em português nos dois: o inglês é traduzido pelo glossário."""
    return {"pt": pt, "en": re.sub(r"`([^`]+)`", lambda m: "`" + traduz(m.group(1), False) + "`", en)}

# ---------- contextos ----------
def codigo(arquivo, src): return {"tipo": "codigo", "arquivo": cod(arquivo), "codigo": cod(src)}
def saida(pt, en=None, titulo=None): return {"tipo": "saida", "texto": L(pt, en) if en else cod(pt), **({"titulo": titulo} if titulo else {})}
def tabela(colunas, linhas, legenda=None): return {"tipo": "tabela", "colunas": colunas, "linhas": linhas, **({"legenda": legenda} if legenda else {})}
def nota(texto, titulo=None): return {"tipo": "nota", "texto": texto, **({"titulo": titulo} if titulo else {})}

# ---------- exercícios ----------
def _base(tipo, enunciado, explica, pistas, contexto=None, **extra):
    assert len(pistas) == 2, enunciado
    d = {"tipo": tipo, "enunciado": enunciado, "explica": explica, "pistas": pistas}
    if contexto: d["contexto"] = contexto if isinstance(contexto, list) else [contexto]
    d.update({k: v for k, v in extra.items() if v is not None})
    return d

_giro = [0]

def _girar(opcoes):
    """Põe a certa numa posição que gira (A, B, C, A...), mantendo a ordem das erradas.
    Sem isso, quem escreve tende a pôr a certa sempre no começo."""
    certa = next(o for o in opcoes if o[1])
    erradas = [o for o in opcoes if not o[1]]
    alvo = _giro[0] % len(opcoes)
    _giro[0] += 1
    return erradas[:alvo] + [certa] + erradas[alvo:]

def escolha(enunciado, opcoes, explica, pistas, contexto=None, apoio=None):
    """opcoes = [(texto, certa, porque)]: exatamente uma certa; o porquê aparece quando a pessoa escolhe aquela ficha."""
    assert sum(1 for o in opcoes if o[1]) == 1, enunciado
    opcoes = _girar(opcoes)
    return _base("escolha", enunciado, explica, pistas, contexto, apoio=apoio,
                 opcoes=[{"texto": t, "certa": c, "porque": p} for t, c, p in opcoes])

def multipla(enunciado, opcoes, explica, pistas, contexto=None, apoio=None):
    """opcoes = [(texto, certa)]"""
    assert any(c for _, c in opcoes) and not all(c for _, c in opcoes), enunciado
    return _base("multipla", enunciado, explica, pistas, contexto, apoio=apoio, opcoes=[{"texto": t, "certa": c} for t, c in opcoes])

def classificar(enunciado, categorias, itens, explica, pistas, contexto=None, apoio=None):
    """categorias = [(id, nome)]; itens = [(texto, id)]"""
    ids = {c[0] for c in categorias}
    assert all(i[1] in ids for i in itens), enunciado
    return _base("classificar", enunciado, explica, pistas, contexto, apoio=apoio,
                 categorias=[{"id": i, "nome": n} for i, n in categorias], itens=[{"texto": t, "cat": c} for t, c in itens])

def ordenar(enunciado, itens, explica, pistas, contexto=None, apoio=None):
    """itens já na ordem certa; o jogo embaralha"""
    return _base("ordenar", enunciado, explica, pistas, contexto, apoio=apoio, itens=itens)

def numero(enunciado, resposta, explica, pistas, contexto=None, unidade=None, tolerancia=0.05, rotulo=None, dica_erro=None, apoio=None):
    return _base("numero", enunciado, explica, pistas, contexto, apoio=apoio, resposta=resposta, unidade=unidade, tolerancia=tolerancia,
                 rotulo=rotulo, dicaErro=dica_erro)


def cacar(enunciado, arquivo, src, alvos, explica, pistas, porques=None, contexto=None):
    """Marcar linhas do código. alvos = trechos (em português) que identificam cada linha certa; porques = {trecho: por que não é essa}."""
    c = cod(src); pt, en = c["pt"].split("\n"), c["en"].split("\n"); assert len(pt) == len(en)
    def onde(t):
        q = [i for i, l in enumerate(pt) if t in l]; assert len(q) == 1, (t, q); return q[0]
    return _base("cacar", enunciado, explica, pistas, contexto, arquivo=cod(arquivo), linhas=[a if a == b else {"pt": a, "en": b} for a, b in zip(pt, en)], alvos=sorted(onde(a) for a in alvos),
                 porques={str(onde(k)): v for k, v in (porques or {}).items()} or None)

def op(v, pt, en=None): return {"v": v, "t": L(pt, en or pt)}
def param(id, rot, ops, ini=None, nota=None, curto=None):
    d = {"id": id, "rot": rot, "ops": ops}
    if ini is not None: d["ini"] = ini
    if nota: d["nota"] = nota
    if curto: d["curto"] = curto
    return d
def meta(texto, m, op, x, porque=None, com=None):
    """com = em que configurações a última rodada vale: {"campo": ["valor", ...]}."""
    return {"t": texto, "m": m, "op": op, "x": x, **({"porque": porque} if porque else {}), **({"com": com} if com else {})}
def prever(q, ops, certa, fim, quando=None):
    """quando = a configuração em que a previsão se confere; sem ela, a conferência sai na primeira rodada."""
    return {"q": q, "ops": ops, "certa": certa, "fim": fim, **({"quando": quando} if quando else {})}
def bancada(enunciado, lab, campos, colunas, solucao, explica, pistas, metas=None, cobrir=None, cobrirTx=None, prever=None, fixos=None, contexto=None, nomes=None, curvaTx=None, minhaMesa=None):
    """solucao = lista de configurações para rodar, na ordem; a última precisa cumprir todas as metas."""
    assert metas or cobrir; assert not cobrir or cobrirTx
    return _base("bancada", enunciado, explica, pistas, contexto, lab=lab, campos=campos, colunas=colunas, solucao=solucao, metas=metas or [], cobrir=cobrir, cobrirTx=cobrirTx, prever=prever, fixos=fixos or {}, nomes=nomes, curvaTx=curvaTx, minhaMesa=minhaMesa)

# ---------- exercícios da mesa (js/jogo/mesas.js) ----------
def mesa(*mapa, passo=-1, E=10, R=-10, B=0, P=3, incl=0, max=None):
    """S partida · E saída · P prêmio pequeno · R ralo · B bumper · # parede · . livre"""
    assert len({len(l) for l in mapa}) == 1, mapa
    return {"mapa": list(mapa), "premio": {"passo": passo, "E": E, "R": R, "B": B, "P": P}, **({"incl": incl} if incl else {}), **({"max": max} if max else {})}
def ctx_mesa(m, **k): return {"tipo": "mesa", "mesa": m, **k}
def maquinas(enunciado, ps, fichas, minimo, semente, explica, pistas, pergunta=None, contexto=None):
    return _base("maquinas", enunciado, explica, pistas, contexto, ps=ps, fichas=fichas, minimo=minimo, semente=semente, pergunta=pergunta)
def jogar(enunciado, m, meta, explica, pistas, queria=None, semente=1, contexto=None):
    """meta = {t, fim: 'E'|'R', pontos, passos, semFim}"""
    return _base("jogar", enunciado, explica, pistas, contexto, mesa=m, meta=meta, queria=queria, semente=semente)
SETA = {"^": 0, ">": 1, "v": 2, "<": 3}
def setas(*linhas):
    """Uma política desenhada com ^ > v <; o resto vira None."""
    return [SETA.get(c) for l in linhas for c in l]
def politica(enunciado, m, explica, pistas, gama=0.95, todas=None, inicial=None, fixas=None, contexto=None):
    return _base("politica", enunciado, explica, pistas, contexto, mesa=m, gama=gama, todas=todas, inicial=inicial, fixas=fixas)
def valores(enunciado, m, casas, explica, pistas, gama=0.9, voltas=None, pol=None, mostra=None, tolerancia=0.06, dica_erro=None, contexto=None):
    return _base("valores", enunciado, explica, pistas, contexto, mesa=m, casas=casas, gama=gama, voltas=voltas, pol=pol, mostra=mostra, tolerancia=tolerancia, dicaErro=dica_erro)
def conta(rot, v, porque, tol=0.006, unidade=None): return {"rot": rot, "v": v, "tol": tol, "porque": porque, **({"unidade": unidade} if unidade else {})}
def contas(enunciado, linhas, explica, pistas, contexto=None): return _base("contas", enunciado, explica, pistas, contexto, linhas=linhas)
def preferir(enunciado, partidas, nomes, pares, topo, msg, explica, pistas, acima=None, contexto=None, mesa=None, cams=None, vezes=None):
    """partidas = [(texto, [características])]; pares = [(i, j)]; topo = a partida que deve ficar em primeiro; acima = quantas do começo da lista precisam vencer todas as outras; mesa, cams e vezes desenham cada partida em miniatura (caminho da bola e quantas vezes ela repetiu a última batida)."""
    return _base("preferir", enunciado, explica, pistas, contexto, partidas=[{"t": t, "x": x, **({"cam": cams[i]} if cams else {}), **({"vezes": vezes[i]} if vezes and vezes[i] else {})} for i, (t, x) in enumerate(partidas)], mesa={"mapa": mesa, "premio": {"passo": -1, "E": 10, "R": -10, "B": 4}} if mesa else None, nomes=nomes, pares=pares, topo=topo, acima=acima, msg=msg)
def montar(enunciado, explica, pistas, nota=None, contexto=None): return _base("montar", enunciado, explica, pistas, contexto, nota=nota)

def caso(nome, depois="", antes="", espera="passa", porque=None):
    return {"nome": nome, "antes": cod(antes), "depois": cod(depois), "espera": espera, **({"porque": porque} if porque else {})}

def python(enunciado, arquivo, inicial, casos, solucao, explica, pistas, fixo=None, contexto=None, pacotes=None):
    """A pessoa escreve Python de verdade. fixo = (arquivo, código) só para ler; se o caso precisar dele, vai em `antes`."""
    return _base("codigo", enunciado, explica, pistas, contexto, arquivo=cod(arquivo), inicial=cod(inicial), casos=casos, solucao=cod(solucao),
                 fixo={"arquivo": cod(fixo[0]), "codigo": cod(fixo[1])} if fixo else None, pacotes=pacotes)

def termo(t, d): return {"t": t, "d": d}

def missao(id, titulo, quem, abertura, ideia, termos, etapas, transf, regra, revisao, desafio=False):
    assert quem in ("rat", "mola", "zip", "placar")
    assert len(etapas) == 2 and all(r["tipo"] == "escolha" for r in revisao) and revisao, id
    d = {"id": id, "mundo": int(id[1:3]), "titulo": titulo, "quem": quem, "abertura": abertura, "ideia": ideia, "termos": termos,
         "etapas": etapas, "transf": transf, "regra": regra, "revisao": revisao}
    if desafio: d["desafio"] = True
    return d

# ---------- mundos e atos (a ordem e os atos vêm do GDD e de conteudo/site.json) ----------
ATOS = [
    {"nome": L("Ficha", "Coin"), "frase": L("Escolher sem saber, e medir o que se deixou de ganhar.", "Choose without knowing, and measure what you missed.")},
    {"nome": L("Mesa", "Table"), "frase": L("Pensar à frente, aprender com partidas e achar o atalho.", "Think ahead, learn from games and find the shortcut.")},
    {"nome": L("Rampa", "Ramp"), "frase": L("Trocar a tabela por redes, ajustar o jeito e imaginar jogadas.", "Swap the table for networks, tune the style and imagine moves.")},
    {"nome": L("Placar", "Score"), "frase": L("Premiar o que se quer e entregar um resultado honesto.", "Reward what you want and deliver an honest result.")},
]
MUNDOS = [
    (1, "First Coin", L("Agente, ambiente, estado, ação, recompensa e episódio", "Agent, environment, state, action, reward and episode")),
    (2, "Two Machines", L("Multi-armed bandit, epsilon-greedy e arrependimento", "Multi-armed bandit, epsilon-greedy and regret")),
    (3, "Smart Doubt", L("UCB, Thompson Sampling, contexto e mudança com o tempo", "UCB, Thompson Sampling, context and change over time")),
    (4, "Table Map", L("Processo de decisão de Markov (MDP), política e desconto", "Markov decision process (MDP), policy and discount")),
    (5, "Looking Ahead", L("Equação de Bellman, iteração de valor e de política", "Bellman equation, value and policy iteration")),
    (6, "After the Game", L("Monte Carlo, diferença temporal (TD) e SARSA", "Monte Carlo, temporal difference (TD) and SARSA")),
    (7, "Shortcut", L("Q-learning e a comparação com SARSA no penhasco", "Q-learning, and how it compares with SARSA on the cliff")),
    (8, "Big Table", L("Aproximação de valores e Deep Q-Network (DQN)", "Value approximation and Deep Q-Network (DQN)")),
    (9, "Style", L("REINFORCE, ator-crítico e PPO", "REINFORCE, actor-critic and PPO")),
    (10, "Imagined Games", L("Dyna-Q, MCTS, self-play e dados gravados", "Dyna-Q, MCTS, self-play and recorded data")),
    (11, "Crooked Score", L("Recompensa trapaceável, simulação e realidade, RLHF", "Reward hacking, simulation versus reality, RLHF")),
    (12, "High Table", L("Avaliar com sementes, comparar e entregar", "Evaluate with seeds, compare and deliver")),
]
