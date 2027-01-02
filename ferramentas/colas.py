"""O quadro "Ferramentas deste exercício": o que cada exercício de Python usa além de listas, dicionários e funções.
Mostra a peça com um exemplo neutro; a montagem continua com a pessoa."""
from conteudo import L
C = {
 "m01c": [("a, b, c = (1, 2, 3)", "a, b, c = (1, 2, 3)", "guarda três valores de uma vez", "stores three values at once"), ("while True: …", "while True: …", "repete até encontrar um return ou um break", "repeats until it meets a return or a break")],
 "m02a": [("sorteio.random()", "rng.random()", "um número entre 0 e 1", "a number between 0 and 1"), ("sorteio.randrange(3)", "rng.randrange(3)", "0, 1 ou 2, com a mesma chance", "0, 1 or 2, equally likely"), ("[5, 9, 2].index(9)", "[5, 9, 2].index(9)", "dá 1: a posição do 9", "gives 1: the position of the 9")],
 "m02b": [("return a, b", "return a, b", "devolve dois valores juntos", "returns two values together")],
 "m03a": [("log(100)", "log(100)", "o logaritmo natural: 4,605", "the natural logarithm: 4.605"), ("sqrt(9)", "sqrt(9)", "a raiz quadrada: 3.0", "the square root: 3.0"), ("for a, b in zip([1, 2], [3, 4])", "for a, b in zip([1, 2], [3, 4])", "anda pelas duas listas juntas: (1, 3) e (2, 4)", "walks both lists together: (1, 3) and (2, 4)")],
 "m05b": [("x is None", "x is None", "verdadeiro quando x é None", "true when x is None"), ("max([3, 8, 5])", "max([3, 8, 5])", "dá 8", "gives 8"), ("a if teste else b", "a if test else b", "a quando o teste vale; senão, b", "a when the test holds; otherwise b")],
 "m06a": [("for x in reversed([1, 2, 3])", "for x in reversed([1, 2, 3])", "anda de trás para a frente: 3, 2, 1", "walks backwards: 3, 2, 1"), ("lista.reverse()", "items.reverse()", "inverte a própria lista", "reverses the list itself")],
 "m06c": [("d.get('x', 0)", "d.get('x', 0)", "o valor da chave, ou 0 se ela não existir", "the key's value, or 0 if it isn't there"), ("Q[(3, 'd')]", "Q[(3, 'd')]", "a chave é um par: o estado 3 e a ação 'd'", "the key is a pair: state 3 and action 'd'")],
 "m07a": [("max([2, 6])", "max([2, 6])", "dá 6", "gives 6"), ("Q[0][1]", "Q[0][1]", "no estado 0, a nota da ação 1", "in state 0, the score of action 1")],
 "m07c": [("d.setdefault('x', [0, 0])", "d.setdefault('x', [0, 0])", "devolve a linha de 'x'; se não existir, cria com zeros", "returns the row for 'x'; if missing, creates it with zeros"), ("sorteio.randrange(2)", "rng.randrange(2)", "0 ou 1, com a mesma chance", "0 or 1, equally likely"), ("[4, 9].index(9)", "[4, 9].index(9)", "dá 1: a posição do 9", "gives 1: the position of the 9")],
 "m08c": [("for r, s, fim in lote", "for r, s, done in batch", "separa os três itens de cada jogada", "unpacks the three items of each move"), ("max(rede_alvo(s))", "max(target_net(s))", "a maior nota que a rede dá no estado s", "the highest score the network gives in state s")],
 "m09b": [("[7, 8, 9][1:]", "[7, 8, 9][1:]", "do segundo em diante: [8, 9]", "from the second on: [8, 9]"), ("for a, b in zip(x, y)", "for a, b in zip(x, y)", "anda em duas listas ao mesmo tempo", "walks two lists at the same time")],
 "m10c": [("[a for a in range(3) if n[a] > 5]", "[a for a in range(3) if n[a] > 5]", "só os índices que passam no teste", "only the indices that pass the test"), ("max(lista, key=lambda a: notas[a])", "max(items, key=lambda a: scores[a])", "o item de maior nota", "the item with the highest score")],
 "m11b": [("if fim:", "if done:", "o bloco só roda quando fim é verdadeiro", "the block only runs when done is true"), ("x = 0", "x = 0", "troca o valor guardado em x", "replaces the value stored in x")],
 "m12b": [("for x in a:", "for x in a:", "com outro for dentro, passa por todos os pares", "with another for inside, it goes through every pair"), ("len(a) * len(b)", "len(a) * len(b)", "quantos pares existem", "how many pairs there are")],
}
COLAS = {k: [(p if p == e else L(p, e), L(a, b)) for p, e, a, b in v] for k, v in C.items()}
