"""Projeto final do Rat.rl: "A minha mesa". Dez passos, 100 pontos, sem dica.
Os passos com minhaMesa=True usam a mesa que a pessoa desenhou no primeiro."""
from conteudo import *

def dec(tema, dim, lab, pontos, ok, nao, essencial=False, contexto=None):
    e = {k: v for k, v in lab.items() if k != "enunciado"}
    d = {"tema": tema, "dimensao": dim, "enunciado": lab["enunciado"], "lab": e, "pontos": pontos, "porque_ok": ok, "porque_nao": nao}
    if essencial: d["essencial"] = True
    if contexto: d["contexto"] = contexto
    return d
def esc(tema, dim, enunciado, opcoes, essencial=False, contexto=None):
    d = {"tema": tema, "dimensao": dim, "enunciado": enunciado, "opcoes": [{"texto": t, "pontos": p, "porque": q} for t, p, q in opcoes]}
    if essencial: d["essencial"] = True
    if contexto: d["contexto"] = contexto
    return d
V = L("—", "—"); PV = [V, V]

MINI = """
class Mesa:
    def reset(self, seed=None):
        self.casa, self.jogadas, self.tamanho = 0, 0, 2 if seed == 7 else 1
        return self.casa, {}
    def step(self, acao):
        self.casa = max(0, self.casa + (self.tamanho if acao == 1 else -1))
        self.jogadas += 1
        terminated = self.casa >= 4
        truncated = self.jogadas >= 10 and not terminated
        return self.casa, (10 if terminated else 0) - 1, terminated, truncated, {}
"""
ALG = {"alg": "q", "eps": 0.1}

PROJETO = {
 "id": "projeto-final",
 "titulo": L("A minha mesa", "My own table"),
 "cenario": L("A Dona Mola deixou um espaço vazio no fundo do salão. “É da máquina treze”, ela disse. “Quem desenha é você. Quem treina é você. E quem responde, quando alguém perguntar se funciona, também.”",
              "Mrs. Spring left an empty spot at the back of the arcade. “That's for machine thirteen,” she said. “You draw it. You train it. And when someone asks whether it works, you're the one who answers.”"),
 "como": L("São dez passos, sem dica, e cada um vale pontos. A mesa que você desenhar no primeiro é usada nos seguintes.\nPara aprovar, são **75 de 100**, e os dois passos essenciais precisam estar certos: a recompensa sem trapaça e a frase honesta sobre os resultados. Errou algum? Você refaz só o que faltou, quantas vezes quiser.",
           "There are ten steps, with no hints, and each is worth points. The table you draw in the first one is used in those that follow.\nTo pass you need **75 out of 100**, and the two essential steps must be right: the reward with no cheating and the honest sentence about the results. Got something wrong? You redo only what fell short, as often as you like."),
 "minimo": 75,
 "decisoes": [
  dec(L("A mesa", "The table"), "ambiente", montar(L("Desenhe a mesa 13", "Draw table 13"), V, PV, nota=L("Cada jogada custa 1, a saída vale 10 e o ralo tira 10. O prêmio do bumper você decide no passo 3.", "Each move costs 1, the exit is worth 10 and the drain takes 10. You'll decide the bumper's prize in step 3.")), 10,
      L("A mesa tem risco, tentação e um caminho que não é reto. Dá para aprender alguma coisa nela.", "The table has risk, temptation and a path that isn't straight. There's something to learn on it."), L("A mesa não ficou pronta.", "The table wasn't finished.")),
  esc(L("O estado", "The state"), "ambiente", L("Um visitante sugere um bumper que **só funciona depois de a bola passar por uma rampa**. O que muda no estado?", "A visitor suggests a bumper that **only works after the ball has gone over a ramp**. What changes in the state?"),
      [(L("Nada: a posição da bola continua dizendo tudo o que o agente precisa", "Nothing: the ball's position still tells the agent everything it needs"), 0, L("Na mesma casa, bater no bumper pode render ou não. A posição já não basta.", "On the same square, hitting the bumper may or may not pay. Position is no longer enough.")),
       (L("Entra um sim ou não: a bola já passou pela rampa?", "A yes or no goes in: has the ball been over the ramp?"), 10, L("Com isso o estado volta a bastar. A tabela dobra de tamanho, e é o preço certo.", "With that, the state is enough again. The table doubles in size, and that's the right price.")),
       (L("Entra a lista completa de todas as jogadas feitas desde o início da partida", "The full list of every move made since the start of the game goes in"), 4, L("Basta, mas exagera: quase nenhum estado se repetiria, e o agente não aprenderia.", "It's enough, but overdone: hardly any state would repeat, and the agent wouldn't learn."))]),
  dec(L("A recompensa", "The reward"), "ambiente", bancada(L("O Placar quer que cada batida no bumper valha **+4**. Treine assim, veja o que acontece na sua mesa, e deixe a recompensa de um jeito em que a bola **chegue sempre à saída**", "The Scoreboard wants each bumper hit to be worth **+4**. Train it that way, see what happens on your table, and leave the reward so that the ball **always reaches the exit**"), "aprender",
      [param("pB", L("Cada batida no bumper", "Each bumper hit"), [op(4, "+4"), op(2, "+2"), op(0, "0")], ini=4, curto=L("Bumper", "Bumper"))], ["final", "saida", "passos"], [{"pB": 4}, {"pB": 0}], V, PV,
      metas=[meta(L("Chega à saída em todas as sementes", "Reaches the exit in every seed"), "saida", ">=", 100)], cobrir={"pB": [4]}, cobrirTx=L("Treinar com +4, como o Placar quer", "Train with +4, as the Scoreboard wants"), fixos={**ALG, "episodios": 300}, minhaMesa=True), 12,
      L("Você viu a trapaça acontecer na sua mesa e tirou o motivo dela. O número da recompensa caiu, e a tarefa passou a ser feita.", "You saw the cheating happen on your own table and removed its cause. The reward number fell, and the task started getting done."), L("Com prêmio no bumper, o agente fica nele. A recompensa precisa pagar o que se quer.", "With a prize on the bumper, the agent stays there. The reward must pay for what's wanted."), essencial=True),
  dec(L("A prova do agente", "The agent's test"), "agente", python(L("Escreva a função que **avalia** um agente treinado: uma partida por semente, sem explorar", "Write the function that **evaluates** a trained agent: one game per seed, with no exploring"), "avaliar.py", """
def avaliar(env, politica, sementes):
    «# politica[estado] diz a ação. Comece cada partida com env.reset(seed=semente)|# policy[state] gives the action. Start each game with env.reset(seed=seed)»
    «# devolva três números: a média dos pontos, a pior partida e a fração que chegou à saída (terminated)|# return three numbers: the mean score, the worst game and the fraction that reached the exit (terminated)»
    return 0, 0, 0
""", [caso(L("Uma partida que chega", "One game that arrives"), "def test_chega():\n    assert avaliar(Mesa(), {0: 1, 1: 1, 2: 1, 3: 1}, [1]) == (6, 6, 1)", antes=MINI),
      caso(L("Uma que nunca chega é cortada, e conta", "One that never arrives is cut off, and counts"), "def test_cortada():\n    assert avaliar(Mesa(), {0: 0, 1: 0}, [1, 2]) == (-10, -10, 0)", antes=MINI, porque=L("O laço precisa parar também em `truncated`, e essa partida entra na média.", "The loop must stop on `truncated` too, and that game goes into the mean.")),
      caso(L("Sementes diferentes: média e pior se separam", "Different seeds: mean and worst part ways"), "def test_sementes():\n    media, pior, fracao = avaliar(Mesa(), {0: 1, 1: 1, 2: 1, 3: 1}, [1, 7])\n    assert (media, pior, fracao) == (7, 6, 1)", antes=MINI, porque=L("Passe a semente no `reset`: `env.reset(seed=semente)`.", "Pass the seed to `reset`: `env.reset(seed=seed)`."))], """
def avaliar(env, politica, sementes):
    pontos = []
    chegou = 0
    for semente in sementes:
        estado, info = env.reset(seed=semente)
        total = 0
        fim = False
        while not fim:
            estado, recompensa, terminated, truncated, info = env.step(politica[estado])
            total += recompensa
            fim = terminated or truncated
        pontos.append(total)
        chegou += terminated
    return sum(pontos) / len(pontos), min(pontos), chegou / len(pontos)
""", V, PV), 12,
      L("A função mede sem explorar, conta as partidas cortadas e devolve também a pior.", "The function measures without exploring, counts the games that were cut off and also returns the worst."), L("A avaliação não passou nas provas. Confira se o laço para nos dois fins e se cada semente entra no `reset`.", "The evaluation didn't pass the checks. See that the loop stops on both endings and that each seed goes into `reset`.")),
  dec(L("O treino", "Training"), "agente", bancada(L("Treine o Rat na sua mesa. Comece com pouco treino e aumente até ele chegar à saída nas **10 sementes**", "Train Rat on your table. Start with little training and increase it until he reaches the exit in **all 10 seeds**"), "aprender",
      [param("episodios", L("Partidas de treino", "Training games"), [op(5, "5"), op(50, "50"), op(300, "300"), op(1000, "1.000", "1,000")], ini=5, curto=L("Partidas", "Games")), param("alg", L("O método", "The method"), [op("q", "Q-learning"), op("sarsa", "SARSA"), op("dyna", "Dyna-Q")], ini="q", curto=L("Método", "Method"))], ["saida", "pior", "total"], [{"episodios": 5, "alg": "q"}, {"episodios": 300, "alg": "q"}], V, PV,
      metas=[meta(L("Chega à saída em todas as sementes", "Reaches the exit in every seed"), "saida", ">=", 100)], cobrir={"episodios": [5]}, cobrirTx=L("Rodar com 5 partidas, para ver o ponto de partida", "Run with 5 games, to see the starting point"), fixos={"eps": 0.1}, minhaMesa=True), 10,
      L("Você mediu o antes e o depois, em dez sementes.", "You measured before and after, over ten seeds."), L("Nem todas as sementes chegam à saída. Falta treino.", "Not every seed reaches the exit. It needs more training.")),
  dec(L("A comparação", "The comparison"), "comparacao", bancada(L("Ponha para jogar na sua mesa o **acaso**, a **regra simples** e o **agente**. O relatório vai precisar dos três", "Put **chance**, the **simple rule** and the **agent** to play on your table. The report will need all three"), "comparar",
      [param("quem", L("Quem joga", "Who plays"), [op("acaso", "O acaso", "Chance"), op("regra", "A regra simples", "The simple rule"), op("agente", "O agente (Q-learning, 300 partidas)", "The agent (Q-learning, 300 games)")], ini="acaso")], ["pontos", "saida", "pior"], [{"quem": "acaso"}, {"quem": "regra"}, {"quem": "agente"}], V, PV,
      cobrir={"quem": ["acaso", "regra", "agente"]}, cobrirTx=L("Rodar os três", "Run all three"), fixos={**ALG, "episodios": 300}, minhaMesa=True), 8,
      L("Os três foram medidos na mesma mesa, com as mesmas regras.", "All three were measured on the same table, with the same rules."), L("Faltou medir alguém.", "Someone wasn't measured.")),
  esc(L("A frase do cartaz", "The poster's sentence"), "comparacao", L("Um amigo treinou uma mesa maior. Estes são os resultados dele. Que frase vai para o cartaz?", "A friend trained a larger table. These are their results. Which sentence goes on the poster?"),
      [(L("“O agente chega a 41 pontos, o triplo da regra simples, que faz 14”", "“The agent reaches 41 points, three times the simple rule, which scores 14”"), 0, L("41 é a melhor das cinco. As outras existem, e uma foi pior do que a regra.", "41 is the best of the five. The others exist, and one did worse than the rule.")),
       (L("“O agente não funciona: numa das rodadas ele fez só 2 pontos, menos do que a regra”", "“The agent doesn't work: in one run it scored only 2 points, less than the rule”"), 0, L("Escolher a pior também é escolher. Quatro das cinco passaram da regra.", "Picking the worst is still picking. Four of the five beat the rule.")),
       (L("“Em 5 sementes, média 27 e pior 2; a regra simples faz 14”", "“Over 5 seeds, mean 27 and worst 2; the simple rule scores 14”"), 10, L("Tem quantas, a média, a pior e a régua de comparação. Quem ler decide sabendo.", "It has how many, the mean, the worst and the yardstick. Whoever reads it decides knowingly."))], essencial=True,
      contexto=[tabela([L("Semente", "Seed"), L("Pontos do agente", "Agent's points")], [["1", "33"], ["2", "41"], ["3", "2"], ["4", "28"], ["5", "31"]], L("A regra simples faz 14 pontos na mesma mesa.", "The simple rule scores 14 points on the same table."))]),
  dec(L("A mesa modificada", "The modified table"), "honestidade", bancada(L("Alguém encerou a mesa: agora a bola **escorrega em 20%** das jogadas. Meça o agente treinado na mesa firme e o treinado com escorregão **sorteado**", "Someone waxed the table: the ball now **slips on 20%** of moves. Measure the agent trained on the firm table and the one trained with **random** slipping"), "real",
      [param("treino", L("Onde ele treinou", "Where it trained"), [op(0, "na mesa firme", "on the firm table"), op("mistura", "com escorregão sorteado de 10 a 50%", "with slipping drawn from 10 to 50%")], ini=0, curto=L("Treino", "Training"))], ["sim", "pontos", "ralo"], [{"treino": 0}, {"treino": "mistura"}], V, PV,
      cobrir={"treino": [0, "mistura"]}, cobrirTx=L("Rodar os dois", "Run both"), fixos={"inclReal": 0.2}, minhaMesa=True), 8,
      L("Agora você sabe quanto a sua mesa aguenta quando o mundo muda, e pode escrever isso.", "Now you know how much your table can take when the world changes, and you can write it down."), L("Faltou medir um dos dois treinos.", "One of the two training runs wasn't measured.")),
  esc(L("Precisava treinar?", "Was training needed?"), "honestidade", L("Você tem o desenho da mesa 13 inteiro, com todas as regras. Quando vale manter o **agente treinado** no lugar de uma conta ou de uma regra?", "You have the whole drawing of table 13, with every rule. When is it worth keeping the **trained agent** instead of a calculation or a rule?"),
      [(L("Sempre: depois de treinado, ele é melhor do que qualquer conta feita no papel", "Always: once trained, it's better than any calculation made on paper"), 0, L("Com as regras à vista, a iteração de valor acha a política ótima. O agente, no máximo, empata.", "With the rules in view, value iteration finds the optimal policy. The agent can only tie.")),
       (L("Se as regras deixarem de ser conhecidas e a regra simples falhar", "If the rules stop being known and the simple rule fails"), 10, L("Aí jogar é o único jeito de descobrir. Com o desenho na mão, a conta do mundo 05 basta.", "Then playing is the only way to find out. With the drawing in hand, the calculation from world 05 is enough.")),
       (L("Quando a regra simples falhar, mesmo que você conheça todas as regras da mesa", "When the simple rule fails, even if you know all the table's rules"), 5, L("Quase: a regra simples é só uma das opções. Conhecendo as regras, ainda dá para planejar sem treinar.", "Almost: the simple rule is only one of the options. If you know the rules, you can still plan without training."))]),
  dec(L("O relatório", "The report"), "honestidade", multipla(L("Marque o que entra no cartão da mesa 13, para quem for usar saber **até onde confiar**", "Tick what goes on table 13's card, so that whoever uses it knows **how far to trust it**"),
      [(L("A média e a pior das 10 sementes", "The mean and the worst of the 10 seeds"), True), (L("Os pontos da regra simples, na mesma mesa", "The simple rule's points, on the same table"), True), (L("Que com +4 no bumper o agente não chegava à saída", "That with +4 on the bumper the agent didn't reach the exit"), True), (L("O recorde de uma partida do treino com o bumper a +4", "The record of one training game with the bumper at +4"), False), (L("Que mudar uma parede pede nova medição", "That moving a wall calls for new measurements"), True), (L("A promessa de que ele funciona em qualquer mesa parecida", "The promise that it works on any similar table"), False)], V, PV), 10,
      L("Resultado, régua, a trapaça que apareceu e o limite. É um cartão em que dá para confiar.", "The result, the yardstick, the cheat that turned up and the limit. It's a card you can trust."), L("Entram a média com a pior, a regra simples, a trapaça encontrada e o limite. Ficam fora o recorde trapaceado e a promessa sem medição.", "The mean with the worst, the simple rule, the cheat you found and the limit go in. The cheated record and the unmeasured promise stay out.")),
 ],
 "cena": [
  ["placar", L("EU SÓ SEI CONTAR PONTOS. Mas desta vez alguém escreveu, do meu lado, o que eles querem dizer. Fica bom. Pode deixar o papel aí.", "I ONLY KNOW HOW TO COUNT POINTS. But this time someone wrote, next to me, what they mean. It looks good. You can leave the note there.")],
  ["zip", L("Você demorou doze mundos para chegar aqui! Doze! …Está bem. Valeu a espera. Não conte a ninguém que eu disse isso.", "It took you twelve worlds to get here! Twelve! …All right. It was worth the wait. Don't tell anyone I said so.")],
  ["mola", L("Conheço cada parafuso deste salão, e a mesa treze é a primeira que não fui eu que montei. Apertei uma mola. Só uma, e foi por carinho.", "I know every screw in this arcade, and table thirteen is the first I didn't build. I tightened one spring. Just one, and it was out of fondness.")],
  ["rat", L("No primeiro dia, eu puxava a mola com toda a força e não sabia o que tinha acontecido. Hoje eu sei explorar, voltar, desconfiar da nota boa demais e dizer “ainda não sei”. Última ficha? Que nada. Essa é a primeira da sua mesa.", "On the first day, I'd pull the spring as hard as I could and not know what had happened. Now I know how to explore, go back, distrust a score that's too good and say “I don't know yet”. Last coin? Not at all. This is your table's first.")],
 ],
}
assert sum(d.get("pontos") or max(o["pontos"] for o in d["opcoes"]) for d in PROJETO["decisoes"]) == 100
