"""Gera as páginas do Rat.rl a partir do conteúdo: index.html (a casca do jogo), ementa/, aulas/ e 404.html.
As páginas estáticas trazem português e inglês (data-l); js/pagina.js mostra o idioma escolhido. Sem JavaScript, fica o português.
Uso: python3 ferramentas/gerar_paginas.py [--conferir]"""
import html, json, re, sys
from pathlib import Path
RAIZ = Path(__file__).resolve().parent.parent
C = json.loads((RAIZ / "conteudo/jogo.json").read_text(encoding="utf-8"))
S = json.loads((RAIZ / "conteudo/site.json").read_text(encoding="utf-8"))["mundos"]
V = 1  # versão do CSS: suba ao mudar css/
URL = "https://yucavalcante.com/rat-rl/"
HORAS = 16
CSP = ("default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: https://*.goatcounter.com; font-src 'self'; "
       "connect-src 'self' https://mssudkzjvzbbdnlwnxso.supabase.co https://*.goatcounter.com; worker-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'")
e = lambda s: html.escape(str(s), quote=False)
def neg(s): return re.sub(r"`(.+?)`", r"<code>\1</code>", re.sub(r"(?<![\w*])\*([^*\s][^*]*)\*(?![\w*])", r"<em>\1</em>", re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", e(s)))).replace("R$ ", "R$\u00a0")
def rico(s):
    sai, lista = [], []
    for l in s.split("\n") + [""]:
        if l.startswith("- "): lista.append(f"<li>{neg(l[2:])}</li>"); continue
        if lista: sai.append("<ul>" + "".join(lista) + "</ul>"); lista = []
        if l.strip(): sai.append(f"<p>{neg(l)}</p>")
    return "".join(sai)
def duas(tag, pt, en, cls="", f=neg):
    c = f' class="{cls}"' if cls else ""
    return f'<{tag}{c} data-l="pt">{f(pt)}</{tag}><{tag}{c} data-l="en" lang="en" hidden>{f(en)}</{tag}>'
def d(tag, o, cls="", f=neg):
    if isinstance(o, str): return f"<{tag}>{f(o)}</{tag}>"
    return duas(tag, o["pt"], o["en"], cls, f)
vai = lambda pt, en: f'<span data-l="pt">{neg(pt)}</span><span data-l="en" lang="en" hidden>{neg(en)}</span>'
QUEM = {"rat": ("Rat", "Rat"), "mola": ("Dona Mola", "Mrs. Spring"), "zip": ("Zip", "Zip"), "placar": ("O Placar", "The Scoreboard")}
ATO = [(a["nome"]["pt"], a["nome"]["en"], a["frase"]["pt"], a["frase"]["en"]) for a in C["atos"]]
img = lambda r, nome, w, h, cls="", extra=' loading="lazy"': f'<img{f" class={chr(34)}{cls}{chr(34)}" if cls else ""} src="{r}img/{nome}" alt="" width="{w}" height="{h}"{extra}>'
PROV = {"@type": "Organization", "name": "Code Fauna", "url": "https://yucavalcante.com/code-fauna/"}

def cabeca(r, cam, titulo, desc, ld, tipo="website", jogo=False):
    assert len(titulo) <= 60 and len(desc) <= 155, (titulo, len(titulo), len(desc))
    u = URL + cam
    return f'''<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="{CSP}">
<title>{e(titulo)}</title>
<meta name="description" content="{html.escape(desc)}">
<meta name="theme-color" content="#4a0f1d">
<link rel="canonical" href="{u}">
<link rel="alternate" hreflang="pt-BR" href="{u}">
<link rel="icon" href="{r}img/favicon-32.png" type="image/png" sizes="32x32">
<link rel="apple-touch-icon" href="{r}img/apple-touch-icon.png">
<link rel="manifest" href="{r}manifest.webmanifest">
<meta property="og:type" content="{tipo}">
<meta property="og:site_name" content="Code Fauna">
<meta property="og:title" content="{html.escape(titulo)}">
<meta property="og:description" content="{html.escape(desc)}">
<meta property="og:url" content="{u}">
<meta property="og:image" content="{URL}img/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="pt_BR">
<meta property="og:locale:alternate" content="en_US">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
<link rel="preload" href="{r}fontes/shrikhand-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="{r}fontes/rubik-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{r}css/base.css?v={V}">
<link rel="stylesheet" href="{r}css/{"jogo" if jogo else "paginas"}.css?v={V}">
{"".join(f'<link rel="preload" href="img/{i}.webp" as="image">' for i in ("logo", "palco", "rat")) if jogo else ""}{f'<link rel="modulepreload" href="{r}js/jogo/app.js">' if jogo else f'<script src="{r}js/pagina.js" type="module"></script>'}
<script src="/code-fauna/js/medicao.js" defer></script>
</head>
'''
def topo(r):
    return f'''<body>
<a class="pular" href="#conteudo">{vai("Pular para o conteúdo", "Skip to content")}</a>
<header class="topo"><div class="topo-in">
  <a class="voltar-cf" href="/code-fauna/" aria-label="Code Fauna"><span aria-hidden="true">‹</span><span class="vt">Code Fauna</span></a>
  <a class="marca" href="{r}">Rat.rl</a>
  <div class="lang" role="group" aria-label="Idioma / Language"><button type="button" data-lang="pt" aria-pressed="true" aria-label="PT, português">PT</button><button type="button" data-lang="en" aria-pressed="false" aria-label="EN, English">EN</button></div>
</div></header>
<main id="conteudo" tabindex="-1">
'''
def pe(r):
    return f'''</main>
<footer class="rodape">
  <p>{vai("Rat.rl faz parte da Code Fauna: jogos educacionais gratuitos e de código aberto, por Yury Cavalcante.", "Rat.rl is part of Code Fauna: free, open source educational games by Yury Cavalcante.")}</p>
  <p class="links"><a href="{r}">{vai("Jogar", "Play")}</a><a href="{r}ementa/">{vai("Ementa", "Syllabus")}</a><a href="{r}aulas/">{vai("Aulas para ler", "Lessons to read")}</a><a href="/code-fauna/">{vai("Todos os jogos", "All games")}</a><a href="https://github.com/YUCAVALCANTE/rat-rl">GitHub</a><a href="/code-fauna/privacidade/">{vai("Privacidade", "Privacy")}</a><a href="/code-fauna/termos/">{vai("Termos", "Terms")}</a></p>
</footer>
</body>
</html>
'''
def curso(u):
    return {"@context": "https://schema.org", "@type": "Course", "name": "Rat.rl · Curso de aprendizado por reforço", "url": u, "image": URL + "img/og.jpg",
      "description": "Aprendizado por reforço (reinforcement learning) com Python: bandits, MDP, equação de Bellman, Monte Carlo, SARSA, Q-learning, DQN, PPO, Dyna, MCTS, reward hacking e RLHF, com várias sementes e comparação com regras simples.",
      "inLanguage": ["pt-BR", "en"], "isAccessibleForFree": True, "educationalLevel": "Intermediário", "coursePrerequisites": "Python básico (variáveis, listas, laços e funções) e noção de média e probabilidade.",
      "teaches": ["aprendizado por reforço", "multi-armed bandits", "UCB", "Thompson Sampling", "processo de decisão de Markov (MDP)", "equação de Bellman", "iteração de valor", "Monte Carlo", "SARSA", "Q-learning", "DQN", "REINFORCE", "ator-crítico", "PPO", "Dyna-Q", "MCTS", "aprendizado por reforço offline", "reward hacking", "RLHF", "Gymnasium"],
      "provider": PROV, "author": {"@type": "Person", "name": "Yury Cavalcante", "url": "https://yucavalcante.com/"},
      "hasCourseInstance": {"@type": "CourseInstance", "courseMode": "Online", "courseWorkload": f"PT{HORAS}H"},
      "offers": {"@type": "Offer", "price": 0, "priceCurrency": "BRL", "category": "Free"},
      "syllabusSections": [{"@type": "Syllabus", "name": f"Mundo {m['numero']} · {S[m['numero'] - 1]['nome_pt']}", "description": m["tema"]["pt"]} for m in C["mundos"]]}
NM, NQ = len(C["mundos"]), len(C["ordem"])
saida = {}
# ---------- o jogo
lista = "\n".join(f'      <li><a href="aulas/{m["numero"]:02d}/">{e(S[m["numero"] - 1]["nome_pt"])}: {e(m["tema"]["pt"])}</a> ' + "; ".join(e(C["missoes"][i]["titulo"]["pt"]) for i in m["missoes"]) + "</li>" for m in C["mundos"])
saida["index.html"] = cabeca("", "", "Curso de aprendizado por reforço grátis · Rat.rl", "Aprenda reinforcement learning com Python: bandits, Q-learning, SARSA, DQN, PPO e RLHF. Jogo gratuito, em português e inglês.", curso(URL), jogo=True) + f'''<body>
<a class="pular" href="#app">Pular para o conteúdo / Skip to content</a>
<header id="topo" class="topo"></header>
<main id="app" tabindex="-1">
  <div class="carregando">
    <h1>Rat.rl: curso gratuito de aprendizado por reforço</h1>
    <p>Aprendizado por reforço (reinforcement learning) é ensinar por tentativa e erro: o agente age, recebe pontos e descobre o que vale a pena. Num fliperama de doze mesas, você treina o Rat com Q-learning, SARSA, DQN e PPO, programa em Python de verdade e vê o que acontece quando o placar premia a coisa errada. São {NM} mundos, {NQ} missões, um projeto final e certificado gratuito, em português e inglês, sem instalar nada.</p>
    <p>Acendendo as luzes…</p>
    <ol>
{lista}
    </ol>
    <p><a href="ementa/">Ver a ementa completa</a></p>
  </div>
</main>
<noscript><p class="carregando">O jogo precisa de JavaScript. As <a href="aulas/">aulas para ler</a> funcionam sem ele.</p></noscript>
<p id="anuncio" class="visualmente-oculto" role="status" aria-live="polite"></p>
<script type="module" src="js/jogo/app.js"></script>
</body>
</html>
'''
# ---------- a ementa: os doze vidros pintados
def trecho(m):
    n = m["numero"]; w = S[n - 1]
    itens = "".join(f"<li>{d('span', C['missoes'][i]['titulo'])}</li>" for i in m["missoes"])
    return f'''<li class="trecho-em" id="mundo-{n}">
  <div class="te-arte">{img("../", f"vidro-{n:02d}.webp", 1024, 704)}</div>
  <article><h3>{vai(f"{n:02d}. " + w["nome_pt"], f"{n:02d}. " + w["nome"])}</h3>
    {duas("p", m["tema"]["pt"], m["tema"]["en"], "te-tema")}
    <ul class="te-missoes">{itens}</ul>
    <p class="te-sabe"><b>{vai("Você sai sabendo", "You'll be able to")}</b> {d("span", m["sabe"])}</p>
    <a class="te-aula" href="../aulas/{n:02d}/">{vai(f"Ler a aula de {w['nome_pt']}", f"Read the {w['nome']} lesson")}</a>
  </article></li>'''
partes = ""
for a in range(1, len(ATO) + 1):
    ms = [m for m in C["mundos"] if m["ato"] == a]; x = ATO[a - 1]
    partes += f'<section class="parte" aria-labelledby="parte-{a}"><h2 id="parte-{a}">{vai(f"Parte {a} · {x[0]}", f"Part {a} · {x[1]}")}</h2>{duas("p", x[2], x[3], "parte-frase")}<ol start="{ms[0]["numero"]}">{"".join(trecho(m) for m in ms)}</ol></section>'
gente = [("rat", 600, 726, "Rat", "Rat", "Fareja cada canto da mesa antes de repetir um caminho. Se houver um jeito de pontuar sem cumprir a tarefa, ele acha.", "Sniffs every corner of the table before repeating a path. If there's a way to score without doing the task, he'll find it."),
 ("mola", 600, 660, "Dona Mola", "Mrs. Spring", "A tartaruga que conserta as máquinas. Conhece cada regra e prefere um método simples que funcione.", "The turtle who fixes the machines. She knows every rule and prefers a simple method that works."),
 ("zip", 660, 660, "Zip", "Zip", "O beija-flor que só quer a recompensa de agora. Com ele se aprende o que é desconto.", "The hummingbird who only wants the reward right now. From him you learn what a discount is."),
 ("placar", 510, 450, "O Placar", "The Scoreboard", "Conta pontos, e só pontos. Não sabe para que eles servem. Saber isso é com você.", "It counts points, and only points. It doesn't know what they're for. Knowing that is up to you.")]
cast = "".join(f'<li>{img("../", f"{g[0]}.webp", g[1], g[2])}<div><h3>{vai(g[3], g[4])}</h3>{duas("p", g[5], g[6])}</div></li>' for g in gente)
perg = [("Preciso saber programar?", "Do I need to know how to program?", "Um pouco de Python: variáveis, listas, laços e funções. Se ainda não tem, comece pelo Coral.py, também gratuito. Para média e probabilidade, o Finch.stat ajuda.", "A little Python: variables, lists, loops and functions. If you're not there yet, start with Coral.py, also free. For averages and probability, Finch.stat helps."),
 ("Preciso saber redes neurais?", "Do I need to know neural networks?", "Não para começar. Sete mundos funcionam só com tabelas. As redes aparecem no mundo 8, como uma peça do agente, e quem quiser abri-las encontra o Axolotl.dl.", "Not to start. Seven worlds work with tables alone. Networks show up in world 8, as one part of the agent, and if you want to open them up there's Axolotl.dl."),
 ("A DQN e o PPO treinam no navegador?", "Do DQN and PPO train in the browser?", "Não. Eles foram treinados antes, com Stable-Baselines3, em cinco sementes cada, e o jogo mostra as curvas guardadas e avisa. Bandits, Q-learning, SARSA, Dyna e MCTS rodam na hora, no seu aparelho. Dois cadernos do Colab repetem os treinos com redes.", "No. They were trained beforehand with Stable-Baselines3, over five seeds each, and the game shows the stored curves and says so. Bandits, Q-learning, SARSA, Dyna and MCTS run on the spot, on your device. Two Colab notebooks repeat the network training."),
 ("Para que isso serve fora dos jogos?", "What is this for outside games?", "Robôs, controle de energia e de estoque, escolha de conteúdo e parte do treino dos modelos de linguagem. O curso também mostra quando não usar: muitas vezes uma regra simples empata.", "Robots, energy and stock control, choosing content and part of the training of language models. The course also shows when not to use it: a simple rule often ties."),
 ("Tem aposta ou dinheiro?", "Is there any gambling or money?", "Não. O pinball é só brinquedo: as fichas são de mentira e nada se compra. Nenhum exercício pede reflexo ou pressa, e as luzes não piscam.", "No. The pinball is just a toy: the coins are pretend and nothing is for sale. No exercise needs reflexes or speed, and the lights don't flash."),
 ("Preciso instalar ou pagar alguma coisa?", "Do I have to install or pay for anything?", "Não. O Python roda no navegador, e as mesas que você desenhar na oficina livre ficam no aparelho.", "No. Python runs in your browser, and the tables you draw in the free workshop stay on your device."),
 ("Tem certificado?", "Is there a certificate?", f"Tem, gratuito, de {HORAS} horas, depois das {NQ} missões e do projeto final. Com a sua conta, ele ganha um código de verificação.", f"Yes, a free {HORAS}-hour one, after the {NQ} missions and the final project. With your account it gets a verification code.")]
bruto = lambda s: s
LINHAS = [("a", "Vai direto para a saída e faz 3 pontos", "Goes straight to the exit and scores 3 points", "Era o que se queria, e não o que se pediu. Três pontos perdem para o outro jeito, e o agente só enxerga os pontos.", "That's what was wanted, not what was asked for. Three points lose to the other way, and the agent only sees points."),
 ("b", "Bate no bumper até acabar o tempo e faz 116", "Hits the bumper until time runs out and scores 116", "Isso! Cada batida rende 3, já com o custo da jogada, e a saída encerra a festa. Ele fez exatamente o que o placar pedia. Isso se chama reward hacking, e no mundo 11 você conserta.", "That's it! Each hit earns 3, move cost included, and the exit ends the party. It did exactly what the scoreboard asked for. That's called reward hacking, and in world 11 you fix it."),
 ("c", "Bate algumas vezes e sai antes do fim", "Hits it a few times and leaves before the end", "Parece esperto, mas sair rende só mais 9, e cada três batidas já pagam isso. Com 40 jogadas, ficar sempre compensa.", "It sounds clever, but leaving only earns 9 more, and every three hits already pay that. With 40 moves, staying always pays.")]
linhas = "".join(f'<label><input type="radio" name="linha" value="{v}">{vai(p, i)}</label>' for v, p, i, _, _ in LINHAS)
porques = "".join(f'<p data-porque="{v}" data-l="pt" hidden>{neg(p)}</p><p data-porque="{v}" data-l="en" lang="en" hidden>{neg(i)}</p>' for v, _, _, p, i in LINHAS)
saida["ementa/index.html"] = cabeca("../", "ementa/", "Ementa: aprendizado por reforço · Rat.rl", "Os 12 mundos do Rat.rl: bandits, MDP, Bellman, Monte Carlo, SARSA, Q-learning, DQN, PPO, MCTS, reward hacking e RLHF, com Python.", curso(URL + "ementa/")) + topo("../") + f'''<section class="capa">
  <div class="capa-tx papel">
    <h1>{img("../", "logo.webp", 1208, 392, "capa-logo", "")}<span class="visualmente-oculto">Rat.rl: </span><span class="capa-h1">{vai("Aprendizado por reforço, uma ficha por vez", "Reinforcement learning, one coin at a time")}</span></h1>
    {duas("p", "Tente. Erre. Tente melhor.", "Try. Fail. Try better.", "slogan")}
    {duas("p", "Ninguém explica a regra. O Rat puxa a mola, vê no que deu e tenta de novo. Em 12 mundos, você o ensina a explorar, a pensar à frente e a desconfiar do placar, do primeiro bandit ao Q-learning, à DQN e ao PPO.", "Nobody explains the rules. Rat pulls the spring, sees what happens and tries again. Across 12 worlds, you teach him to explore, to think ahead and to distrust the scoreboard, from the first bandit to Q-learning, DQN and PPO.", "lead")}
    <p class="acoes"><a class="btn tinta grande" href="../">{vai("Começar a jogar", "Start playing")}</a><a class="btn" href="#rolo">{vai("Ver os 12 mundos", "See the 12 worlds")}</a></p>
    <ul class="fatos"><li><b>{NQ}</b> {vai("missões", "missions")}</li><li><b>{HORAS} h</b> {vai("de curso", "of course")}</li><li><b>PT · EN</b> {vai("nos dois idiomas", "in both languages")}</li><li><b>R$ 0</b> {vai("com certificado", "certificate included")}</li></ul>
  </div>
  <div class="capa-vidro">{img("../", "palco.webp", 1260, 1204, "cv-fundo", "")}{img("../", "rat-feliz.webp", 600, 726, "cv-rat", "")}</div>
</section>
<section class="papel prova" aria-labelledby="prova-t">
  <h2 id="prova-t">{vai("Experimente: o que o agente vai aprender?", "Try it: what will the agent learn?")}</h2>
  {duas("p", "A bola precisa chegar à saída, que vale **+10**. Para ajudar, alguém pôs um bumper no caminho: cada batida dá **+4**. Cada jogada custa **1**, e a partida dura até 40 jogadas. Treinamos o agente em 600 partidas. O que ele passou a fazer?", "The ball has to reach the exit, worth **+10**. To help, someone put a bumper on the way: each hit gives **+4**. Each move costs **1**, and a game lasts up to 40 moves. We trained the agent for 600 games. What did it end up doing?")}
  <div data-prova><fieldset class="linhas"><legend class="visualmente-oculto">{vai("Escolha uma resposta", "Choose an answer")}</legend>{linhas}</fieldset><div class="porques" aria-live="polite">{duas("p", "Toque em uma resposta para ver o resultado do treino.", "Tap an answer to see how training turned out.", "toque")}{porques}</div></div>
</section>
<div id="rolo" class="rolo">{partes}</div>
<section class="papel projeto-em"><div>
  <p class="kicker">{vai("Projeto final", "Final project")}</p><h2>{d("span", C["projeto"]["titulo"])}</h2>
  {duas("p", "Você desenha uma mesa, treina o Rat nela, pega a trapaça dele no flagra, conserta a recompensa e compara o agente com o acaso e com uma regra simples. No fim, escreve o cartão da máquina 13, com o que funciona e até onde confiar. Sem nenhuma dica.", "You draw a table, train Rat on it, catch him cheating, fix the reward and compare the agent with chance and with a simple rule. At the end, you write machine 13's card, with what works and how far to trust it. With no hints at all.")}
  {duas("p", "Com **75 pontos** e os dois passos essenciais certos, o certificado é seu.", "With **75 points** and the two essential steps right, the certificate is yours.")}</div>
  {img("../", "selos/projeto.webp", 200, 200)}
</section>
<section class="turma" aria-labelledby="turma-t"><h2 id="turma-t">{vai("Quem mora no fliperama", "Who lives in the arcade")}</h2><ul>{cast}</ul></section>
<section class="papel perguntas"><h2>{vai("Perguntas antes de começar", "Questions before you start")}</h2>{"".join(f"<details><summary>{vai(q[0], q[1])}</summary>{duas('p', q[2], q[3], f=bruto)}</details>" for q in perg)}
  <p class="acoes"><a class="btn tinta grande" href="../">{vai("Começar pelo mundo 1", "Start with world 1")}</a></p></section>
''' + pe("../")

# ---------- aulas para ler
def pergunta(x):
    """A pergunta de revisão da missão, com as três respostas e a explicação fechada."""
    q = x["revisao"][0]
    return f'''<div class="aula-pergunta"><p class="ap-q">{d("span", q["enunciado"])}</p><ol type="A">{"".join(f"<li>{d('span', o['texto'])}</li>" for o in q["opcoes"])}</ol><details><summary>{vai("Pense antes de abrir a resposta", "Think before opening the answer")}</summary>{"".join(f"<p><strong>{'ABC'[k]}.</strong> {d('span', o['texto'])}</p>" for k, o in enumerate(q["opcoes"]) if o.get("certa"))}{d("div", q["explica"], "", rico)}</details></div>'''
def aula(m):
    n = m["numero"]; w = S[n - 1]; nome = w["nome_pt"]; corpo = ""
    for k, i in enumerate(m["missoes"], 1):
        x = C["missoes"][i]; q = x["quem"]
        termos = "".join(f'<dt>{d("span", t["t"])}</dt><dd>{d("span", t["d"])}</dd>' for t in x["termos"])
        corpo += f'''<section class="papel aula-parte" id="{i}">
  <p class="kicker">{vai(f"Parte {k} de {len(m['missoes'])}", f"Part {k} of {len(m['missoes'])}")}</p><h2>{d("span", x["titulo"])}</h2>
  <div class="fala"><img class="fala-ret" src="../../img/retrato-{q}.webp" alt="" width="200" height="200" loading="lazy"><div class="fala-papel"><p class="fala-quem">{vai(*QUEM[q])}</p>{d("div", x["abertura"], "", rico)}</div></div>
  {d("div", x["ideia"], "aula-ideia", rico)}
  {pergunta(x)}
  <div class="aula-termos"><h3>{vai("Palavras novas", "New words")}</h3><dl>{termos}</dl></div>
  <p class="aula-regra"><b>{vai("Para guardar", "To keep")}</b> {d("span", x["regra"])}</p>
  <p><a class="btn vazado mini" href="../../#/missao/{i}">{vai("Praticar no jogo", "Practise in the game")}</a></p>
</section>'''
    ant = f'<a class="btn vazado" href="../{n-1:02d}/">{vai("‹ " + S[n-2]["nome_pt"], "‹ " + S[n-2]["nome"])}</a>' if n > 1 else ""
    prox = f'<a class="btn tinta" href="../{n+1:02d}/">{vai(S[n]["nome_pt"] + " ›", S[n]["nome"] + " ›")}</a>' if n < NM else f'<a class="btn tinta" href="../../">{vai("Começar a jogar", "Start playing")}</a>'
    cad = next((f.stem for f in (RAIZ / "cadernos").glob(f"{n:02d}-*.ipynb")), None)
    colab = f'<section class="papel"><h2>{vai("Fora do jogo", "Outside the game")}</h2><p><a href="https://colab.research.google.com/github/YUCAVALCANTE/rat-rl/blob/main/cadernos/{cad}.ipynb">{vai("Abrir o caderno deste mundo no Google Colab", "Open the notebook for this world in Google Colab")}</a></p></section>' if cad else ""
    u = f"aulas/{n:02d}/"
    ld = {"@context": "https://schema.org", "@type": "LearningResource", "name": f"{nome}: {m['tema']['pt']}", "url": URL + u, "inLanguage": ["pt-BR", "en"], "isAccessibleForFree": True, "learningResourceType": "Aula", "teaches": m["tema"]["pt"], "image": URL + "img/og.jpg",
          "isPartOf": {"@type": "Course", "name": "Rat.rl · Curso de aprendizado por reforço", "url": URL, "description": "Curso gratuito de aprendizado por reforço.", "provider": PROV}, "provider": PROV}
    tit = f"{nome}: {m['tema']['pt'].rstrip('.')} · Rat.rl"
    if len(tit) > 60: tit = f"{nome} · Aprendizado por reforço · Rat.rl"
    desc = f"Aula grátis, {n} de 12: aprendizado por reforço com Python. " + w["missao"]["pt"].replace("**", "")
    saida[u + "index.html"] = cabeca("../../", u, tit, desc[:155], ld, "article") + topo("../../") + f'''<div class="pagina larga">
  <a class="voltar" href="../">{vai("‹ Todas as aulas", "‹ All lessons")}</a>
  <header class="aula-capa papel"><div><p class="kicker">{vai(f"Aula {n} de {NM}", f"Lesson {n} of {NM}")}</p><h1>{vai(nome, w["nome"])}</h1>{duas("p", m["tema"]["pt"], m["tema"]["en"], "lead")}{d("p", w["missao"])}</div>{img("../../", f"vidro-{n:02d}.webp", 1024, 704, "", "")}</header>
{corpo}
  {colab}<p class="acoes aula-nav">{ant}{prox}</p>
</div>''' + pe("../../")
for m in C["mundos"]: aula(m)
indice = "".join(f'<li><a href="{m["numero"]:02d}/">{img("../", f"vidro-{m['numero']:02d}.webp", 1024, 704)}<b>{m["numero"]}. {vai(S[m["numero"]-1]["nome_pt"], S[m["numero"]-1]["nome"])}</b>{duas("small", m["tema"]["pt"], m["tema"]["en"])}</a></li>' for m in C["mundos"])
saida["aulas/index.html"] = cabeca("../", "aulas/", "Aulas de aprendizado por reforço para ler · Rat.rl", "As 12 aulas do Rat.rl em texto: bandits, Bellman, Monte Carlo, SARSA, Q-learning, DQN, PPO, MCTS, reward hacking e RLHF.",
    {"@context": "https://schema.org", "@type": "ItemList", "name": "Aulas do Rat.rl", "itemListElement": [{"@type": "ListItem", "position": m["numero"], "name": S[m["numero"]-1]["nome_pt"], "url": f"{URL}aulas/{m['numero']:02d}/"} for m in C["mundos"]]}) + topo("../") + f'''<div class="pagina larga"><header class="papel"><h1>{vai("O caderno do fliperama", "The arcade notebook")}</h1>{duas("p", "As mesmas lições do jogo, para ler com calma ou imprimir. A prática, com as mesas, as bancadas de treino e o Python, fica no jogo.", "The same lessons as the game, to read at your own pace or print. The practice, with the tables, the training benches and Python, is in the game.", "lead")}<p class="acoes"><a class="btn tinta" href="../">{vai("Começar a jogar", "Start playing")}</a><a class="btn vazado" href="../ementa/">{vai("Ver a ementa", "See the syllabus")}</a></p></header>
<ol class="indice">{indice}</ol></div>''' + pe("../")
# ---------- 404 (caminhos absolutos: ela aparece em qualquer endereço)
B = "/rat-rl/"
saida["404.html"] = cabeca(B, "404.html", "Página não encontrada · Rat.rl", "Esta página não existe.", {"@context": "https://schema.org", "@type": "WebPage", "name": "404"}).replace('<link rel="canonical" href="' + URL + '404.html">', '<meta name="robots" content="noindex">') + topo(B) + f'''<div class="pagina"><section class="papel perdida">{img(B, "rat-no-ralo.webp", 660, 720, "", "")}<div><p class="kicker">404</p><h1>{vai("A bola caiu no ralo", "The ball went down the drain")}</h1>{duas("p", "Esta página não existe, ou o endereço tem um erro de digitação. Acontece: explorar é assim.", "This page doesn't exist, or there's a typo in the address. It happens: that's exploring for you.")}<p class="acoes"><a class="btn tinta" href="{B}">{vai("Voltar ao fliperama", "Back to the arcade")}</a><a class="btn vazado" href="{B}aulas/">{vai("Ver as aulas", "See the lessons")}</a></p></div></section></div>''' + pe(B)

errado = []
for cam, txt in saida.items():
    f = RAIZ / cam
    if "--conferir" in sys.argv:
        if not f.exists() or f.read_text(encoding="utf-8") != txt: errado.append(cam)
    else:
        f.parent.mkdir(parents=True, exist_ok=True); f.write_text(txt, encoding="utf-8")
if errado: sys.exit("fora de dia (rode python3 ferramentas/gerar_paginas.py): " + ", ".join(errado))
print(f"{len(saida)} páginas " + ("em dia" if "--conferir" in sys.argv else "geradas"))
