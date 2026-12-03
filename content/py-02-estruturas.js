/* PYTHON — Módulo 6: estruturas de dados */

M('python', 'p6', '🗂️', 'Estruturas de dados', 'Listas, tuplas, conjuntos e dicionários — a base de qualquer análise', [
  L('listas1', 'Listas: criar, ler e alterar', r`
## Uma lista guarda vários valores
Entre colchetes, separados por vírgula. Pode misturar tipos, e o índice começa em 0 (igual às strings).

@py
frutas = ["maçã", "uva", "pera"]
print(frutas[0])        # maçã
print(frutas[-1])       # pera
print(len(frutas))      # 3
frutas[1] = "kiwi"      # listas são MUTÁVEIS
print(frutas)
@
---
## Adicionar e remover
@py
nums = [10, 20]
nums.append(30)          # adiciona no fim
nums.insert(0, 5)        # adiciona na posição 0
print(nums)              # [5, 10, 20, 30]
nums.remove(20)          # remove o valor 20
ultimo = nums.pop()      # remove e devolve o último
print(ultimo, nums)      # 30 [5, 10]
print(10 in nums)        # True
@

~append~ muda a lista **no lugar** e devolve ~None~ — não faça ~x = x.append(1)~!
`, [
    Q('Com ~l = [3, 6, 9]~, o que é ~l[-1]~?', ['3', '9', '6', 'Erro'], 1, 'Índice -1 é o último elemento.'),
    P(r`Crie a lista ~cores~ com ~"azul"~, ~"verde"~, ~"vermelho"~ e mostre o **segundo** item.`, '', r`cores = ["azul", "verde", "vermelho"]
print(cores[1])`),
    P(r`Adicione ~40~ ao final de ~nums = [10, 20, 30]~ e mostre a lista.`, 'nums = [10, 20, 30]\n', r`nums = [10, 20, 30]
nums.append(40)
print(nums)`),
    P(r`Troque o primeiro valor de ~l = [1, 2, 3]~ por ~99~ e mostre a lista.`, 'l = [1, 2, 3]\n', r`l = [1, 2, 3]
l[0] = 99
print(l)`),
    P(r`Remova o valor ~"b"~ de ~["a", "b", "c"]~ e mostre o resultado.`, 'x = ["a", "b", "c"]\n', r`x = ["a", "b", "c"]
x.remove("b")
print(x)`),
    P(r`Use ~pop()~ para tirar o último item de ~[1, 2, 3, 4]~. Mostre o item removido e depois a lista restante (duas linhas).`, 'x = [1, 2, 3, 4]\n', r`x = [1, 2, 3, 4]
ult = x.pop()
print(ult)
print(x)`),
    P(r`Mostre quantos elementos tem ~[5, 3, 8, 1]~ e se o número 8 está na lista (duas linhas).`, '', r`l = [5, 3, 8, 1]
print(len(l))
print(8 in l)`),
    Q('Qual o valor de ~x~ depois de ~x = [1, 2].append(3)~?', ['[1, 2, 3]', 'None', '3', 'Erro'], 1, 'append devolve None (altera a lista original e não retorna nada).'),
  ]),

  L('listas2', 'Fatias, ordenação e laços em listas', r`
## Fatias funcionam igual às strings
@py
n = [10, 20, 30, 40, 50]
print(n[1:4])    # [20, 30, 40]
print(n[:2])     # [10, 20]
print(n[-2:])    # [40, 50]
print(n[::-1])   # invertida
@
---
## Funções úteis
@py
n = [4, 1, 9, 2]
print(sum(n), min(n), max(n), len(n))
print(sorted(n))                 # nova lista ordenada
print(sorted(n, reverse=True))   # decrescente
n.sort()                         # ordena NO LUGAR
print(n)
n.reverse()
print(n)
@
---
## Percorrendo
@py
nomes = ["Ana", "Bia", "Caio"]
for nome in nomes:
    print(nome)
for i, nome in enumerate(nomes, start=1):
    print(i, nome)
for a, b in zip(nomes, [10, 20, 30]):
    print(a, b)
@

~enumerate~ dá o índice junto; ~zip~ percorre duas listas em paralelo.
`, [
    Q('Com ~n = [10, 20, 30, 40]~, o que é ~n[1:3]~?', ['[10, 20]', '[20, 30]', '[20, 30, 40]', '[10, 20, 30]'], 1, 'Do índice 1 até o 2.'),
    P(r`Mostre os **três primeiros** itens de ~[5, 6, 7, 8, 9]~.`, '', r`print([5, 6, 7, 8, 9][:3])`),
    P(r`Mostre a soma, o menor e o maior valor de ~[4, 1, 9, 2]~ (três linhas).`, '', r`n = [4, 1, 9, 2]
print(sum(n))
print(min(n))
print(max(n))`),
    P(r`Mostre ~[4, 1, 9, 2]~ ordenada do maior para o menor.`, '', r`print(sorted([4, 1, 9, 2], reverse=True))`),
    P(r`Calcule a **média** da lista ~[7, 8, 6, 9]~ usando ~sum~ e ~len~.`, '', r`n = [7, 8, 6, 9]
print(sum(n) / len(n))`),
    P(r`Percorra ~["Ana", "Bia", "Caio"]~ com ~enumerate~ começando de 1 e mostre ~1 Ana~, ~2 Bia~, ~3 Caio~.`, '', r`for i, nome in enumerate(["Ana", "Bia", "Caio"], start=1):
    print(i, nome)`),
    P(r`Use ~zip~ para mostrar ~Ana tirou 9~ e ~Bia tirou 7~ a partir das listas de nomes e notas.`, 'nomes = ["Ana", "Bia"]\nnotas = [9, 7]\n', r`nomes = ["Ana", "Bia"]
notas = [9, 7]
for n, t in zip(nomes, notas):
    print(f"{n} tirou {t}")`),
    P(r`Mostre apenas os números **maiores que 10** de ~[5, 12, 8, 20, 15]~, um por linha.`, '', r`for n in [5, 12, 8, 20, 15]:
    if n > 10:
        print(n)`),
    P(r`Leia 3 números (**4**, **9**, **2**) e mostre a lista deles ordenada.`, '', r`nums = []
for _ in range(3):
    nums.append(int(input()))
print(sorted(nums))`, 'Comece com [] e use append dentro do for.', '4\n9\n2\n'),
  ]),

  L('comprehension', 'List comprehensions', r`
## Criar listas em uma linha
Em vez de laço + append, use a forma compacta ~[expressão for item in sequência]~:

@py
quadrados = [n ** 2 for n in range(1, 6)]
print(quadrados)
@

Equivale a:

@py
quadrados = []
for n in range(1, 6):
    quadrados.append(n ** 2)
print(quadrados)
@
---
## Com filtro
Acrescente ~if~ no final para filtrar:

@py
pares = [n for n in range(10) if n % 2 == 0]
print(pares)
nomes = ["ana", "bruno", "bia"]
print([n.upper() for n in nomes if n.startswith("b")])
@

Com ~if/else~ **antes** do ~for~ (transformação condicional):

@py
print(["par" if n % 2 == 0 else "ímpar" for n in range(4)])
@

> 💡 Se ficar difícil de ler, use um laço normal. Clareza vence esperteza.
`, [
    Q('O que ~[n * 2 for n in range(3)]~ gera?', ['[0, 2, 4]', '[2, 4, 6]', '[0, 1, 2]', '[0, 2, 4, 6]'], 0, 'range(3) = 0, 1, 2 → dobros: 0, 2, 4.'),
    P(r`Gere e mostre a lista dos quadrados de 1 a 10 com list comprehension.`, '', r`print([n ** 2 for n in range(1, 11)])`),
    P(r`Gere a lista dos números **ímpares** de 1 a 15.`, '', r`print([n for n in range(1, 16) if n % 2 == 1])`),
    P(r`Dada ~nomes = ["ana", "bia", "caio"]~, gere uma lista com os nomes em MAIÚSCULAS.`, 'nomes = ["ana", "bia", "caio"]\n', r`nomes = ["ana", "bia", "caio"]
print([n.upper() for n in nomes])`),
    P(r`Dada ~palavras = ["sol", "lua", "estrela", "mar"]~, gere a lista com o **tamanho** de cada palavra.`, 'palavras = ["sol", "lua", "estrela", "mar"]\n', r`palavras = ["sol", "lua", "estrela", "mar"]
print([len(p) for p in palavras])`),
    P(r`Dada ~notas = [4, 9, 6, 7, 3]~, gere apenas as notas **aprovadas** (≥ 6).`, 'notas = [4, 9, 6, 7, 3]\n', r`notas = [4, 9, 6, 7, 3]
print([n for n in notas if n >= 6])`),
    P(r`Para ~n in range(5)~, gere ~"par"~ ou ~"ímpar"~ (comprehension com if/else) e mostre.`, '', r`print(["par" if n % 2 == 0 else "ímpar" for n in range(5)])`),
    P(r`Gere uma "matriz" 3×3 com a tabuada: ~[[1,2,3],[2,4,6],[3,6,9]]~ usando comprehension dentro de comprehension.`, '', r`print([[i * j for j in range(1, 4)] for i in range(1, 4)])`, '[[... for j in ...] for i in ...]'),
  ]),

  L('tuplas', 'Tuplas e conjuntos (sets)', r`
## Tupla: lista que não muda
Entre parênteses. É **imutável**; ótima para dados fixos (coordenadas, registros).

@py
ponto = (3, 5)
print(ponto[0])
x, y = ponto          # desempacotamento
print(x + y)
# ponto[0] = 1  -> TypeError
um = (7,)             # com 1 elemento precisa da vírgula
print(type(um))
@
---
## Set: valores únicos, sem ordem
@py
nums = {3, 1, 3, 2, 1}
print(nums)                  # duplicados somem
print(2 in nums)             # busca muito rápida
nums.add(9)
nums.discard(1)
print(sorted(nums))
print(set([1, 1, 2, 2, 3]))  # remover duplicados de uma lista
@
---
## Operações de conjuntos
@py
a = {1, 2, 3, 4}
b = {3, 4, 5}
print(a | b)   # união
print(a & b)   # interseção
print(a - b)   # só em a
print(a ^ b)   # em um ou outro, mas não nos dois
@

Isso espelha o que veremos em SQL: ~UNION~, ~INTERSECT~, ~EXCEPT~.
`, [
    Q('Qual é a principal diferença entre lista e tupla?', ['Tupla é mais lenta', 'Tupla não pode ser alterada depois de criada', 'Lista não aceita números', 'Tupla usa colchetes'], 1, 'Tuplas são imutáveis.'),
    Q('Quantos elementos tem ~{1, 1, 2, 2, 3}~?', ['5', '3', '2', 'Erro'], 1, 'Sets descartam duplicados: {1, 2, 3}.'),
    P(r`Desempacote a tupla ~(10, 20)~ em ~a~ e ~b~ e mostre ~a + b~.`, '', r`a, b = (10, 20)
print(a + b)`),
    P(r`Remova os duplicados de ~[3, 1, 3, 2, 1]~ e mostre a lista **ordenada** resultante.`, '', r`print(sorted(set([3, 1, 3, 2, 1])))`),
    P(r`Mostre a **união** e a **interseção** de ~{1, 2, 3}~ e ~{2, 3, 4}~ (ordenadas, uma por linha).`, '', r`a = {1, 2, 3}
b = {2, 3, 4}
print(sorted(a | b))
print(sorted(a & b))`),
    P(r`Quais clientes compraram em janeiro mas **não** em fevereiro? ~jan = {"Ana","Bia","Caio"}~, ~fev = {"Bia","Dani"}~. Mostre a lista ordenada.`, 'jan = {"Ana", "Bia", "Caio"}\nfev = {"Bia", "Dani"}\n', r`jan = {"Ana", "Bia", "Caio"}
fev = {"Bia", "Dani"}
print(sorted(jan - fev))`),
    P(r`Quantas **palavras diferentes** existem em ~"o rato roeu o rei e o rato fugiu"~? (~split~ + ~set~ + ~len~)`, '', r`print(len(set("o rato roeu o rei e o rato fugiu".split())))`),
  ]),

  L('dict1', 'Dicionários: chave → valor', r`
## Um dicionário associa chaves a valores
Perfeito para representar "uma linha" de dados (um cliente, um produto).

@py
cliente = {"nome": "Ana", "idade": 30, "cidade": "Recife"}
print(cliente["nome"])
cliente["idade"] = 31          # altera
cliente["email"] = "a@x.com"   # cria nova chave
print(cliente)
print(len(cliente))
@
---
## Lendo com segurança
~d[chave]~ dá ~KeyError~ se não existir. Use ~get~ para um valor padrão:

@py
d = {"a": 1}
print(d.get("a"))
print(d.get("z"))          # None
print(d.get("z", 0))       # 0
print("a" in d)            # testa CHAVES
del d["a"]
print(d)
@
---
## Contagem: o uso mais comum
@py
texto = "banana"
cont = {}
for letra in texto:
    cont[letra] = cont.get(letra, 0) + 1
print(cont)
@

Esse padrão (contar/somar por categoria) é o ~GROUP BY~ do Python!
`, [
    Q('Com ~d = {"a": 1, "b": 2}~, o que é ~d["b"]~?', ['1', '2', '"b"', 'KeyError'], 1, 'Acessa o valor associado à chave "b".'),
    P(r`Crie o dicionário ~produto~ com ~"nome": "Caneta"~ e ~"preco": 2.5~ e mostre o preço.`, '', r`produto = {"nome": "Caneta", "preco": 2.5}
print(produto["preco"])`),
    P(r`Adicione a chave ~"estoque"~ com valor 100 em ~p = {"nome": "Lápis"}~ e mostre o dicionário.`, 'p = {"nome": "Lápis"}\n', r`p = {"nome": "Lápis"}
p["estoque"] = 100
print(p)`),
    P(r`Mostre o valor da chave ~"desconto"~ de ~p = {"preco": 10}~ usando ~get~ com padrão 0.`, 'p = {"preco": 10}\n', r`p = {"preco": 10}
print(p.get("desconto", 0))`),
    P(r`Conte quantas vezes cada letra aparece em ~"abracadabra"~ e mostre o dicionário.`, '', r`cont = {}
for l in "abracadabra":
    cont[l] = cont.get(l, 0) + 1
print(cont)`, 'cont[l] = cont.get(l, 0) + 1'),
    P(r`Dada a lista de compras ~["pão","leite","pão","café","leite","pão"]~, mostre o dicionário com a quantidade de cada item.`, 'compras = ["pão", "leite", "pão", "café", "leite", "pão"]\n', r`compras = ["pão", "leite", "pão", "café", "leite", "pão"]
q = {}
for c in compras:
    q[c] = q.get(c, 0) + 1
print(q)`),
    P(r`Some o total de vendas por cidade: ~vendas = [("SP", 100), ("RJ", 50), ("SP", 30)]~. Mostre o dicionário.`, 'vendas = [("SP", 100), ("RJ", 50), ("SP", 30)]\n', r`vendas = [("SP", 100), ("RJ", 50), ("SP", 30)]
t = {}
for cidade, v in vendas:
    t[cidade] = t.get(cidade, 0) + v
print(t)`, 'Acumule com t.get(cidade, 0) + v.'),
  ]),

  L('dict2', 'Percorrendo e transformando dicionários', r`
## keys, values e items
@py
notas = {"Ana": 9, "Bia": 7, "Caio": 5}
for nome in notas:                 # percorre as chaves
    print(nome)
print(list(notas.values()))
for nome, nota in notas.items():   # chave e valor juntos
    print(f"{nome}: {nota}")
@
---
## Dict comprehension e ordenação
@py
notas = {"Ana": 9, "Bia": 7, "Caio": 5}
dobro = {n: v * 2 for n, v in notas.items()}
print(dobro)
aprov = {n: v for n, v in notas.items() if v >= 6}
print(aprov)
# ranking: ordena pelos valores
rank = sorted(notas.items(), key=lambda par: par[1], reverse=True)
print(rank)
print(max(notas, key=notas.get))   # chave do maior valor
@
---
## Juntando dicionários
@py
a = {"x": 1}
b = {"y": 2, "x": 99}
print({**a, **b})     # o último vence
a.update(b)
print(a)
@
`, [
    Q('~for x in d~ (sendo d um dicionário) percorre...', ['os valores', 'as chaves', 'os pares', 'os índices'], 1, 'Por padrão percorre as chaves. Use .values() ou .items() para os outros.'),
    P(r`Para ~estoque = {"caneta": 10, "lápis": 0, "borracha": 4}~ mostre cada par como ~caneta: 10~, uma linha por item.`, 'estoque = {"caneta": 10, "lápis": 0, "borracha": 4}\n', r`estoque = {"caneta": 10, "lápis": 0, "borracha": 4}
for item, q in estoque.items():
    print(f"{item}: {q}")`),
    P(r`Some todos os valores de ~{"a": 10, "b": 20, "c": 5}~.`, '', r`print(sum({"a": 10, "b": 20, "c": 5}.values()))`),
    P(r`Com ~notas = {"Ana": 9, "Bia": 7, "Caio": 5}~, crie (comprehension) um dicionário só com os **aprovados** (≥ 6) e mostre.`, 'notas = {"Ana": 9, "Bia": 7, "Caio": 5}\n', r`notas = {"Ana": 9, "Bia": 7, "Caio": 5}
print({n: v for n, v in notas.items() if v >= 6})`),
    P(r`Mostre o **nome do aluno com maior nota** em ~{"Ana": 9, "Bia": 7, "Caio": 5}~ usando ~max~ com ~key~.`, '', r`notas = {"Ana": 9, "Bia": 7, "Caio": 5}
print(max(notas, key=notas.get))`),
    P(r`Mostre o **ranking** (lista de pares ordenada da maior para a menor nota) de ~{"Ana": 7, "Bia": 9, "Caio": 5}~.`, '', r`notas = {"Ana": 7, "Bia": 9, "Caio": 5}
print(sorted(notas.items(), key=lambda p: p[1], reverse=True))`, 'sorted(..., key=lambda p: p[1], reverse=True)'),
    P(r`Inverta ~{"a": 1, "b": 2}~ para ~{1: "a", 2: "b"}~ com comprehension.`, '', r`d = {"a": 1, "b": 2}
print({v: k for k, v in d.items()})`),
  ]),

  L('aninhados', 'Estruturas aninhadas (tabelas em Python)', r`
## Listas de dicionários = uma tabela
É exatamente assim que os dados chegam de APIs e arquivos JSON.

@py
clientes = [
    {"nome": "Ana", "cidade": "SP", "compras": 3},
    {"nome": "Bia", "cidade": "RJ", "compras": 5},
    {"nome": "Caio", "cidade": "SP", "compras": 1},
]
print(clientes[1]["nome"])
for c in clientes:
    print(c["nome"], c["compras"])
@
---
## Consultando como se fosse SQL
@py
clientes = [
    {"nome": "Ana", "cidade": "SP", "compras": 3},
    {"nome": "Bia", "cidade": "RJ", "compras": 5},
    {"nome": "Caio", "cidade": "SP", "compras": 1},
]
# WHERE cidade = 'SP'
sp = [c for c in clientes if c["cidade"] == "SP"]
# SELECT nome
print([c["nome"] for c in sp])
# ORDER BY compras DESC
print(sorted(clientes, key=lambda c: c["compras"], reverse=True)[0]["nome"])
# SUM(compras)
print(sum(c["compras"] for c in clientes))
@

Guarde essa analogia: mais tarde, no SQL, você fará tudo isso em uma linha só.
`, [
    Q('Com ~lista = [{"n": 1}, {"n": 2}]~, como acessar o 2?', ['~lista[1]["n"]~', '~lista["n"][1]~', '~lista[2]["n"]~', '~lista.n[1]~'], 0, 'Primeiro o índice da lista (1), depois a chave do dicionário ("n").'),
    P(r`Para a lista de produtos abaixo mostre o **nome** de cada um, uma linha por produto.`, 'produtos = [\n    {"nome": "Caneta", "preco": 2.5},\n    {"nome": "Caderno", "preco": 15},\n    {"nome": "Mochila", "preco": 90},\n]\n', r`produtos = [
    {"nome": "Caneta", "preco": 2.5},
    {"nome": "Caderno", "preco": 15},
    {"nome": "Mochila", "preco": 90},
]
for p in produtos:
    print(p["nome"])`),
    P(r`Mostre a lista com os **nomes** dos produtos com preço **maior que 10** (comprehension).`, 'produtos = [\n    {"nome": "Caneta", "preco": 2.5},\n    {"nome": "Caderno", "preco": 15},\n    {"nome": "Mochila", "preco": 90},\n]\n', r`produtos = [
    {"nome": "Caneta", "preco": 2.5},
    {"nome": "Caderno", "preco": 15},
    {"nome": "Mochila", "preco": 90},
]
print([p["nome"] for p in produtos if p["preco"] > 10])`),
    P(r`Mostre o **valor total** do estoque: soma de ~preco * qtd~ de todos os itens.`, 'itens = [\n    {"preco": 10, "qtd": 3},\n    {"preco": 5, "qtd": 10},\n    {"preco": 100, "qtd": 1},\n]\n', r`itens = [
    {"preco": 10, "qtd": 3},
    {"preco": 5, "qtd": 10},
    {"preco": 100, "qtd": 1},
]
print(sum(i["preco"] * i["qtd"] for i in itens))`),
    P(r`Mostre o nome do produto **mais caro**.`, 'produtos = [\n    {"nome": "Caneta", "preco": 2.5},\n    {"nome": "Caderno", "preco": 15},\n    {"nome": "Mochila", "preco": 90},\n]\n', r`produtos = [
    {"nome": "Caneta", "preco": 2.5},
    {"nome": "Caderno", "preco": 15},
    {"nome": "Mochila", "preco": 90},
]
print(max(produtos, key=lambda p: p["preco"])["nome"])`),
    P(r`Agrupe (como um ~GROUP BY~) o total de ~valor~ por ~cidade~ e mostre o dicionário.`, 'vendas = [\n    {"cidade": "SP", "valor": 100},\n    {"cidade": "RJ", "valor": 50},\n    {"cidade": "SP", "valor": 30},\n    {"cidade": "RJ", "valor": 20},\n]\n', r`vendas = [
    {"cidade": "SP", "valor": 100},
    {"cidade": "RJ", "valor": 50},
    {"cidade": "SP", "valor": 30},
    {"cidade": "RJ", "valor": 20},
]
tot = {}
for v in vendas:
    tot[v["cidade"]] = tot.get(v["cidade"], 0) + v["valor"]
print(tot)`),
    P(r`Mostre a **matriz transposta** de ~[[1, 2, 3], [4, 5, 6]]~ (linhas viram colunas) usando ~zip~: ~[[1, 4], [2, 5], [3, 6]]~.`, '', r`m = [[1, 2, 3], [4, 5, 6]]
print([list(c) for c in zip(*m)])`, 'zip(*m) "desempacota" as linhas.'),
  ]),
]);
