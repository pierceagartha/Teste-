/* PYTHON — Módulos 10 a 12: avançado, Python para dados e boas práticas */

M('python', 'p10', '⚡', 'Python avançado', 'Geradores, decoradores, collections, itertools e idiomas modernos', [
  L('geradores', 'Iteradores e geradores', r`
## yield: produzir valores sob demanda
Um **gerador** devolve um valor por vez, sem guardar tudo na memória. Ideal para arquivos enormes.

@py
def contagem(n):
    i = 1
    while i <= n:
        yield i
        i += 1

for x in contagem(3):
    print(x)
print(sum(contagem(100)))
@

A função "pausa" no ~yield~ e continua de onde parou na próxima volta.
---
## Expressões geradoras
Igual à list comprehension, mas com parênteses e **preguiçosa**:

@py
g = (n ** 2 for n in range(1_000_000))
print(next(g), next(g), next(g))
print(sum(n for n in range(10) if n % 2))
@

> 💡 Regra: se só vai percorrer uma vez (somar, filtrar, gravar), use gerador. Se precisa indexar ou percorrer várias vezes, use lista.
`, [
    Q('Qual a vantagem de um gerador sobre uma lista?', ['É mais rápido para indexar', 'Produz valores sob demanda, usando pouca memória', 'Permite alterar valores', 'Nenhuma'], 1, 'Gera um item por vez; nada é guardado inteiro na memória.'),
    PT(r`Crie o gerador ~pares(limite)~ que produz (~yield~) os pares de 0 até ~limite~ (inclusive).`, 'def pares(limite):\n    pass\n', r`def pares(limite):
    for n in range(0, limite + 1, 2):
        yield n`, 'assert list(pares(6)) == [0, 2, 4, 6]\nassert list(pares(0)) == [0]'),
    PT(r`Crie o gerador infinito ~fibonacci()~. Teste pega só os 8 primeiros.`, 'def fibonacci():\n    pass\n', r`def fibonacci():
    a, b = 0, 1
    while True:
        yield a
        a, b = b, a + b`, 'g = fibonacci()\nassert [next(g) for _ in range(8)] == [0, 1, 1, 2, 3, 5, 8, 13]'),
    P(r`Some os quadrados dos números de 1 a 10 usando uma **expressão geradora** (sem criar lista) e mostre.`, '', r`print(sum(n ** 2 for n in range(1, 11)))`),
    PT(r`Crie o gerador ~palavras_longas(texto, n)~ que produz as palavras com mais de ~n~ letras.`, 'def palavras_longas(texto, n):\n    pass\n', r`def palavras_longas(texto, n):
    for p in texto.split():
        if len(p) > n:
            yield p`, 'assert list(palavras_longas("eu amo programar em python", 3)) == ["programar", "python"]'),
    PT(r`Crie o gerador ~lotes(lista, tamanho)~ que produz pedaços da lista com até ~tamanho~ itens (útil para processar dados em blocos).`, 'def lotes(lista, tamanho):\n    pass\n', r`def lotes(lista, tamanho):
    for i in range(0, len(lista), tamanho):
        yield lista[i:i + tamanho]`, 'assert list(lotes([1, 2, 3, 4, 5], 2)) == [[1, 2], [3, 4], [5]]\nassert list(lotes([], 3)) == []'),
    P(r`Use ~next(g, "fim")~ com um gerador de 2 elementos ~(x for x in "ab")~ para mostrar 3 chamadas seguidas: ~a~, ~b~, ~fim~ (uma por linha).`, '', r`g = (x for x in "ab")
print(next(g, "fim"))
print(next(g, "fim"))
print(next(g, "fim"))`),
  ]),

  L('decoradores', 'Decoradores', r`
## Funções que envolvem funções
Um decorador recebe uma função e devolve outra, acrescentando comportamento (log, cronômetro, cache...).

@py
def anunciar(func):
    def embrulho(*args, **kwargs):
        print("→ chamando", func.__name__)
        resultado = func(*args, **kwargs)
        print("← resultado:", resultado)
        return resultado
    return embrulho

@anunciar
def somar(a, b):
    return a + b

somar(2, 3)
@

O ~@anunciar~ é só um atalho para ~somar = anunciar(somar)~.
---
## Já vem pronto
@py
from functools import lru_cache

@lru_cache(maxsize=None)
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)

print(fib(80))   # instantâneo graças ao cache
@
`, [
    Q('O que o código ~@meu_dec~ acima de ~def f()~ faz?', ['Cria um comentário', 'Equivale a f = meu_dec(f)', 'Executa f duas vezes', 'Importa meu_dec'], 1, 'O decorador substitui f pela função devolvida pelo decorador.'),
    PT(r`Crie o decorador ~dobrar_resultado~ que multiplica por 2 o retorno da função decorada.`, 'def dobrar_resultado(func):\n    pass\n', r`def dobrar_resultado(func):
    def interna(*args, **kwargs):
        return func(*args, **kwargs) * 2
    return interna`, '@dobrar_resultado\ndef soma(a, b):\n    return a + b\nassert soma(2, 3) == 10\n@dobrar_resultado\ndef um():\n    return 1\nassert um() == 2'),
    PT(r`Crie o decorador ~contar_chamadas~ que guarda no atributo ~chamadas~ da função quantas vezes ela foi chamada.`, 'def contar_chamadas(func):\n    pass\n', r`def contar_chamadas(func):
    def interna(*args, **kwargs):
        interna.chamadas += 1
        return func(*args, **kwargs)
    interna.chamadas = 0
    return interna`, '@contar_chamadas\ndef oi():\n    return "oi"\noi(); oi(); oi()\nassert oi.chamadas == 3'),
    PT(r`Crie o decorador ~somente_positivos~ que lança ~ValueError~ se algum argumento posicional for negativo.`, 'def somente_positivos(func):\n    pass\n', r`def somente_positivos(func):
    def interna(*args, **kwargs):
        if any(a < 0 for a in args):
            raise ValueError("negativo não permitido")
        return func(*args, **kwargs)
    return interna`, '@somente_positivos\ndef raiz(x):\n    return x ** 0.5\nassert raiz(9) == 3\ntry:\n    raiz(-1)\n    assert False, "deveria lançar ValueError"\nexcept ValueError:\n    pass'),
    P(r`Use ~functools.lru_cache~ para calcular ~fib(90)~ rapidamente com a função recursiva e mostre o valor.`, '', r`from functools import lru_cache

@lru_cache(maxsize=None)
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)

print(fib(90))`),
    PT(r`Crie o decorador com parâmetro ~repetir(n)~ que executa a função ~n~ vezes e retorna o resultado da **última**.`, 'def repetir(n):\n    pass\n', r`def repetir(n):
    def decorador(func):
        def interna(*args, **kwargs):
            r = None
            for _ in range(n):
                r = func(*args, **kwargs)
            return r
        return interna
    return decorador`, 'lista = []\n@repetir(3)\ndef add():\n    lista.append(1)\n    return len(lista)\nassert add() == 3\nassert len(lista) == 3', 'Decorador com parâmetro = função que devolve um decorador (3 níveis).'),
  ]),

  L('colecoes', 'collections, itertools e functools', r`
## collections
@py
from collections import Counter, defaultdict, deque

c = Counter("abracadabra")
print(c.most_common(2))             # os mais frequentes

grupos = defaultdict(list)          # dict que cria o padrão sozinho
for nome, cidade in [("Ana", "SP"), ("Bia", "RJ"), ("Caio", "SP")]:
    grupos[cidade].append(nome)
print(dict(grupos))

fila = deque([1, 2, 3])
fila.append(4); fila.popleft()
print(fila)
@
---
## itertools e functools
@py
from itertools import groupby, accumulate, combinations, product
from functools import reduce

print(list(accumulate([1, 2, 3, 4])))             # soma acumulada
print(list(combinations("ABC", 2)))
print(list(product([1, 2], "ab")))
print(reduce(lambda a, b: a * b, [1, 2, 3, 4]))

dados = sorted([("SP", 1), ("RJ", 2), ("SP", 3)])
for chave, itens in groupby(dados, key=lambda x: x[0]):   # exige ordenar antes!
    print(chave, [v for _, v in itens])
@

~accumulate~ é o "running total" que você fará em SQL com ~SUM() OVER~.
`, [
    Q('Qual classe conta ocorrências de itens automaticamente?', ['defaultdict', 'Counter', 'deque', 'namedtuple'], 1, 'Counter(iterável) devolve um dicionário de contagens.'),
    P(r`Use ~Counter~ para mostrar as **3 palavras mais comuns** (~most_common(3)~) de ~"a b a c b a d a b"~.`, '', r`from collections import Counter
print(Counter("a b a c b a d a b".split()).most_common(3))`),
    P(r`Com ~defaultdict(list)~ agrupe ~[("SP","Ana"),("RJ","Bia"),("SP","Caio")]~ por cidade e mostre ~dict(grupos)~.`, '', r`from collections import defaultdict
grupos = defaultdict(list)
for cidade, nome in [("SP", "Ana"), ("RJ", "Bia"), ("SP", "Caio")]:
    grupos[cidade].append(nome)
print(dict(grupos))`),
    P(r`Mostre o **total acumulado** de ~[100, 50, 70, 30]~ com ~itertools.accumulate~.`, '', r`from itertools import accumulate
print(list(accumulate([100, 50, 70, 30])))`),
    P(r`Mostre todas as combinações de 2 itens de ~["A","B","C","D"]~ e a **quantidade** delas (duas linhas).`, '', r`from itertools import combinations
c = list(combinations(["A", "B", "C", "D"], 2))
print(c)
print(len(c))`),
    P(r`Use ~functools.reduce~ para calcular o **produto** de ~[1, 2, 3, 4, 5]~.`, '', r`from functools import reduce
print(reduce(lambda a, b: a * b, [1, 2, 3, 4, 5]))`),
    P(r`Use ~deque(maxlen=3)~ e adicione 1,2,3,4,5 em sequência; mostre o deque final (só os 3 últimos ficam).`, '', r`from collections import deque
d = deque(maxlen=3)
for i in range(1, 6):
    d.append(i)
print(d)`, 'Janela deslizante: base de médias móveis.'),
  ]),

  L('moderno', 'Idiomas modernos: tipagem, walrus, desempacotamento', r`
## Type hints
Anotações de tipo **não** mudam a execução, mas documentam e ajudam editores e ferramentas (mypy).

@py
def total(precos: list[float], desconto: float = 0.0) -> float:
    return sum(precos) * (1 - desconto)

print(total([10.0, 20.0], 0.1))

from typing import Optional
def achar(nome: str, base: dict[str, int]) -> Optional[int]:
    return base.get(nome)
print(achar("x", {}))
@
---
## Desempacotamento e walrus
@py
primeiro, *meio, ultimo = [1, 2, 3, 4, 5]
print(primeiro, meio, ultimo)

# := atribui e usa ao mesmo tempo
if (n := len("python")) > 5:
    print("longo:", n)

# ** e * ao montar coleções
a = {"x": 1}; b = {"y": 2}
print({**a, **b}, [*range(3), 99])
@
---
## Boas práticas de pythonic
- ~for x in lista~ em vez de ~range(len(lista))~
- ~enumerate~ e ~zip~ em vez de contadores manuais
- ~with~ para recursos; ~get~ para chaves ausentes
- Nomes descritivos; funções pequenas (uma responsabilidade)
`, [
    Q('Anotações de tipo (~x: int~) fazem o Python recusar valores de outro tipo?', ['Sim, sempre', 'Não, são só documentação/ferramentas', 'Só em funções', 'Só com import typing'], 1, 'O Python não verifica em tempo de execução; ferramentas como mypy sim.'),
    P(r`Desempacote ~[10, 20, 30, 40]~ em ~inicio, *resto~ e mostre ~inicio~ e ~resto~ (duas linhas).`, '', r`inicio, *resto = [10, 20, 30, 40]
print(inicio)
print(resto)`),
    PT(r`Crie ~media(valores: list[float]) -> float~ (com anotações) que retorna a média.`, 'def media(valores):\n    pass\n', r`def media(valores: list[float]) -> float:
    return sum(valores) / len(valores)`, 'assert media([2, 4]) == 3\nassert "valores" in media.__annotations__ and "return" in media.__annotations__, "use anotações de tipo"'),
    P(r`Una os dicionários ~{"a": 1, "b": 2}~ e ~{"b": 99, "c": 3}~ com ~**~ (o último vence) e mostre.`, '', r`print({**{"a": 1, "b": 2}, **{"b": 99, "c": 3}})`),
    P(r`Use o operador walrus: ~if (n := len(texto)) > 3:~ para mostrar ~longo: 6~ com ~texto = "python"~.`, 'texto = "python"\n', r`texto = "python"
if (n := len(texto)) > 3:
    print(f"longo: {n}")`),
    P(r`Mostre uma lista com ~[0, 1, 2]~ seguida dos elementos de ~"ab"~ usando ~*~ ao montar a lista: ~[0, 1, 2, 'a', 'b']~.`, '', r`print([*range(3), *"ab"])`),
    P(r`Escreva uma função ~f(*, x, y)~ (parâmetros **somente por nome**) que retorna ~x - y~ e mostre ~f(x=10, y=3)~.`, '', r`def f(*, x, y):
    return x - y

print(f(x=10, y=3))`, 'O * sozinho obriga o uso de nomes.'),
  ]),
]);

M('python', 'p11', '📈', 'Python para dados (sem bibliotecas)', 'Estatística, limpeza, agregação, regex e mini-projetos — os fundamentos de Análise de Dados', [
  L('estatistica', 'Estatística descritiva com Python', r`
## Resumindo dados
Medidas de **tendência central** e de **dispersão**:

@py
import statistics as st
vendas = [120, 150, 90, 200, 150, 300, 110]
print("média  ", round(st.mean(vendas), 2))
print("mediana", st.median(vendas))
print("moda   ", st.mode(vendas))
print("desvio ", round(st.stdev(vendas), 2))
print("amplitude", max(vendas) - min(vendas))
@

A **mediana** resiste a valores extremos (outliers); a média não. Compare: se média ≫ mediana, há valores muito altos puxando.
---
## Quartis e outliers
@py
import statistics as st
d = [10, 12, 13, 15, 16, 18, 19, 21, 95]
q1, q2, q3 = st.quantiles(d, n=4)
iqr = q3 - q1
print(q1, q2, q3)
print([x for x in d if x < q1 - 1.5 * iqr or x > q3 + 1.5 * iqr])   # outliers
@

Regra de Tukey: fora de ~[Q1 − 1,5·IQR, Q3 + 1,5·IQR]~ é outlier.
---
## Correlação e normalização
@py
import statistics as st
x = [1, 2, 3, 4, 5]
y = [2, 4, 5, 4, 5]
print(round(st.correlation(x, y), 3))
mn, mx = min(y), max(y)
print([round((v - mn) / (mx - mn), 2) for v in y])   # min-max: escala 0-1
@
`, [
    Q('Em dados com valores extremos muito altos, qual medida representa melhor o "típico"?', ['Média', 'Mediana', 'Soma', 'Amplitude'], 1, 'A mediana não é puxada pelos extremos.'),
    P(r`Mostre a média e a mediana de ~[10, 20, 30, 40, 1000]~ (duas linhas) e perceba a diferença.`, '', r`import statistics as st
d = [10, 20, 30, 40, 1000]
print(st.mean(d))
print(st.median(d))`),
    P(r`Mostre o **desvio padrão amostral** (~stdev~) de ~[2, 4, 4, 4, 5, 5, 7, 9]~ arredondado a 2 casas.`, '', r`import statistics as st
print(round(st.stdev([2, 4, 4, 4, 5, 5, 7, 9]), 2))`),
    P(r`Calcule o **coeficiente de variação** (desvio ÷ média, em %) de ~[10, 12, 14, 16]~ com ~pstdev~, formatado com 1 casa. Ex.: ~Variação: 21.3%~.`, '', r`import statistics as st
d = [10, 12, 14, 16]
print(f"Variação: {st.pstdev(d) / st.mean(d):.1%}")`),
    P(r`Detecte os **outliers** (regra do IQR) de ~[10, 12, 13, 15, 16, 18, 19, 21, 95]~ e mostre a lista.`, '', r`import statistics as st
d = [10, 12, 13, 15, 16, 18, 19, 21, 95]
q1, _, q3 = st.quantiles(d, n=4)
iqr = q3 - q1
print([x for x in d if x < q1 - 1.5 * iqr or x > q3 + 1.5 * iqr])`),
    P(r`Padronize (z-score) a lista ~[2, 4, 6]~: ~(x - média) / desvio~ com ~pstdev~. Mostre arredondado a 2 casas.`, '', r`import statistics as st
d = [2, 4, 6]
m, s = st.mean(d), st.pstdev(d)
print([round((x - m) / s, 2) for x in d])`),
    P(r`Mostre a correlação (arredondada a 2 casas) entre ~horas = [1,2,3,4,5]~ e ~nota = [52,58,65,70,78]~.`, '', r`import statistics as st
print(round(st.correlation([1, 2, 3, 4, 5], [52, 58, 65, 70, 78]), 2))`),
  ]),

  L('limpeza', 'Limpeza e transformação de dados', r`
## Dados reais são sujos
Espaços sobrando, maiúsculas misturadas, números como texto, valores vazios, duplicatas. Antes de analisar, **limpe**.

@py
bruto = ["  Ana ", "BIA", "caio", "Ana", ""]
limpo = [n.strip().title() for n in bruto if n.strip()]
print(limpo)
unicos = list(dict.fromkeys(limpo))   # remove duplicatas mantendo a ordem
print(unicos)
@
---
## Convertendo e tratando faltantes
@py
precos = ["10,50", "20", "", "abc", "7,25"]
def para_float(s):
    try:
        return float(s.replace(",", "."))
    except ValueError:
        return None            # equivalente ao NULL do SQL

nums = [para_float(p) for p in precos]
print(nums)
validos = [n for n in nums if n is not None]
print(sum(validos) / len(validos))
@
---
## Expressões regulares (re)
Para extrair padrões de textos:

@py
import re
texto = "Pedido 123 em 05/03/2024, valor R$ 1.250,90"
print(re.findall(r"\d+", texto))
print(re.search(r"(\d{2})/(\d{2})/(\d{4})", texto).groups())
print(re.sub(r"\s+", " ", "a    b   c"))
print(bool(re.fullmatch(r"[\w.]+@[\w.]+", "ana@email.com")))
@
`, [
    Q('Em análise de dados, qual o melhor tratamento para um valor ausente ao somar?', ['Tratar como zero sempre', 'Decidir conscientemente: ignorar, preencher (média/zero) ou investigar', 'Apagar o dataset', 'Ignorar o problema'], 1, 'Cada caso pede uma decisão; preencher com 0 pode distorcer médias.'),
    P(r`Limpe ~["  ana ", "BIA", " caio"]~ (strip + title) e mostre a lista.`, '', r`print([n.strip().title() for n in ["  ana ", "BIA", " caio"]])`),
    P(r`Remova duplicatas de ~["a", "b", "a", "c", "b"]~ **mantendo a ordem** (~dict.fromkeys~) e mostre.`, '', r`print(list(dict.fromkeys(["a", "b", "a", "c", "b"])))`),
    PT(r`Crie ~para_float(s)~ que converte textos como ~"10,50"~ para ~10.5~ e retorna ~None~ se não for possível.`, 'def para_float(s):\n    pass\n', r`def para_float(s):
    try:
        return float(s.replace(",", "."))
    except ValueError:
        return None`, 'assert para_float("10,50") == 10.5\nassert para_float("3") == 3.0\nassert para_float("abc") is None\nassert para_float("") is None'),
    P(r`Calcule a média dos valores **válidos** de ~["10,5", "", "20", "x", "5,5"]~ ignorando os inválidos. Mostre o resultado.`, 'dados = ["10,5", "", "20", "x", "5,5"]\n', r`dados = ["10,5", "", "20", "x", "5,5"]
v = []
for s in dados:
    try:
        v.append(float(s.replace(",", ".")))
    except ValueError:
        pass
print(sum(v) / len(v))`),
    P(r`Com ~re.findall~, extraia todos os números inteiros de ~"Comprei 3 canetas e 12 lápis por 45 reais"~ e mostre a lista de ~int~ (use ~map~ ou comprehension).`, '', r`import re
print([int(n) for n in re.findall(r"\d+", "Comprei 3 canetas e 12 lápis por 45 reais")])`),
    P(r`Extraia o **domínio** do e-mail ~"ana.silva@empresa.com.br"~ com ~split("@")~ e mostre.`, '', r`print("ana.silva@empresa.com.br".split("@")[1])`),
    P(r`Valide com ~re.fullmatch~ se ~"12345-678"~ é um CEP (~\d{5}-\d{3}~) e mostre ~True~/~False~.`, '', r`import re
print(bool(re.fullmatch(r"\d{5}-\d{3}", "12345-678")))`),
    P(r`Padronize os telefones: deixe só os dígitos de ~"(11) 98765-4321"~ com ~re.sub~ e mostre.`, '', r`import re
print(re.sub(r"\D", "", "(11) 98765-4321"))`, '\\D = qualquer coisa que não é dígito.'),
  ]),

  L('agregacao', 'Agrupar, agregar e pivotar', r`
## O trio filtrar → agrupar → resumir
É o coração da análise: o ~WHERE~ + ~GROUP BY~ + ~SUM/AVG~ do SQL.

@py
vendas = [
    {"cat": "A", "valor": 100}, {"cat": "B", "valor": 50},
    {"cat": "A", "valor": 70},  {"cat": "B", "valor": 30}, {"cat": "C", "valor": 10},
]
from collections import defaultdict
grupos = defaultdict(list)
for v in vendas:
    grupos[v["cat"]].append(v["valor"])

for cat, vals in sorted(grupos.items()):
    print(cat, len(vals), sum(vals), sum(vals) / len(vals))
@
---
## Participação e ranking
@py
tot = {"A": 170, "B": 80, "C": 10}
soma = sum(tot.values())
for cat, v in sorted(tot.items(), key=lambda p: -p[1]):
    print(f"{cat}: {v / soma:.1%}")
@

Isso é o "% do total" que faremos com window functions em SQL.
`, [
    Q('Qual conceito do SQL corresponde a agrupar valores por chave em um dict de listas?', ['ORDER BY', 'GROUP BY', 'JOIN', 'LIMIT'], 1, 'GROUP BY agrupa linhas por chave e permite agregar cada grupo.'),
    P(r`Some o valor por categoria e mostre o dicionário.`, 'vendas = [("A", 100), ("B", 50), ("A", 70), ("B", 30), ("C", 10)]\n', r`vendas = [("A", 100), ("B", 50), ("A", 70), ("B", 30), ("C", 10)]
t = {}
for c, v in vendas:
    t[c] = t.get(c, 0) + v
print(t)`),
    P(r`Calcule a **média por categoria** (arredondada a 1 casa) e mostre o dicionário.`, 'vendas = [("A", 100), ("B", 50), ("A", 70), ("B", 30), ("C", 10)]\n', r`from collections import defaultdict
vendas = [("A", 100), ("B", 50), ("A", 70), ("B", 30), ("C", 10)]
g = defaultdict(list)
for c, v in vendas:
    g[c].append(v)
print({c: round(sum(v) / len(v), 1) for c, v in g.items()})`),
    P(r`Mostre o **top 2 categorias** por total vendido (lista de pares ordenada).`, 'vendas = [("A", 100), ("B", 50), ("A", 70), ("B", 30), ("C", 10)]\n', r`vendas = [("A", 100), ("B", 50), ("A", 70), ("B", 30), ("C", 10)]
t = {}
for c, v in vendas:
    t[c] = t.get(c, 0) + v
print(sorted(t.items(), key=lambda p: -p[1])[:2])`),
    P(r`Mostre a participação de cada categoria no total, no formato ~A: 60.7%~ (uma por linha, da maior para a menor).`, 'tot = {"A": 170, "B": 80, "C": 30}\n', r`tot = {"A": 170, "B": 80, "C": 30}
soma = sum(tot.values())
for c, v in sorted(tot.items(), key=lambda p: -p[1]):
    print(f"{c}: {v / soma:.1%}")`),
    P(r`Faça um **pivot**: para ~[("SP","jan",10),("SP","fev",20),("RJ","jan",5)]~ monte ~{cidade: {mês: valor}}~ e mostre.`, '', r`dados = [("SP", "jan", 10), ("SP", "fev", 20), ("RJ", "jan", 5)]
p = {}
for cidade, mes, v in dados:
    p.setdefault(cidade, {})[mes] = v
print(p)`, 'setdefault cria o dict interno se faltar.'),
    P(r`Calcule o **total acumulado** (running total) das vendas diárias ~[5, 3, 8, 2]~ sem bibliotecas e mostre a lista.`, '', r`v = [5, 3, 8, 2]
acc, tot = [], 0
for x in v:
    tot += x
    acc.append(tot)
print(acc)`),
    P(r`Calcule a **média móvel de 3 dias** de ~[10, 20, 30, 40, 50]~: lista com a média de cada janela de 3 (3 valores).`, '', r`v = [10, 20, 30, 40, 50]
print([sum(v[i:i + 3]) / 3 for i in range(len(v) - 2)])`),
  ]),

  L('projeto-vendas', 'Mini projeto: análise de vendas', r`
## Juntando tudo
Você vai analisar um pequeno conjunto de vendas — como faria um analista júnior. As etapas são sempre as mesmas:

1. **Entender** os dados (colunas, tipos)
2. **Limpar** (faltantes, duplicados, tipos)
3. **Transformar** (novas colunas)
4. **Agregar** e responder perguntas
5. **Comunicar** o resultado

Os dados já estão no código de cada exercício (uma lista de dicionários, como vimos). Responda as perguntas de negócio com código!
---
## Dados do projeto
@py
vendas = [
    {"id": 1, "produto": "Notebook", "cat": "Eletrônicos", "qtd": 1, "preco": 3500.0, "mes": "jan"},
    {"id": 2, "produto": "Mouse", "cat": "Eletrônicos", "qtd": 3, "preco": 80.0, "mes": "jan"},
    {"id": 3, "produto": "Livro SQL", "cat": "Livros", "qtd": 2, "preco": 90.0, "mes": "fev"},
    {"id": 4, "produto": "Notebook", "cat": "Eletrônicos", "qtd": 2, "preco": 3400.0, "mes": "fev"},
    {"id": 5, "produto": "Livro Python", "cat": "Livros", "qtd": 5, "preco": 85.0, "mes": "mar"},
    {"id": 6, "produto": "Mouse", "cat": "Eletrônicos", "qtd": 4, "preco": 75.0, "mes": "mar"},
]
for v in vendas:
    v["receita"] = v["qtd"] * v["preco"]
print(vendas[0])
@
`, (() => {
    const D = r`vendas = [
    {"id": 1, "produto": "Notebook", "cat": "Eletrônicos", "qtd": 1, "preco": 3500.0, "mes": "jan"},
    {"id": 2, "produto": "Mouse", "cat": "Eletrônicos", "qtd": 3, "preco": 80.0, "mes": "jan"},
    {"id": 3, "produto": "Livro SQL", "cat": "Livros", "qtd": 2, "preco": 90.0, "mes": "fev"},
    {"id": 4, "produto": "Notebook", "cat": "Eletrônicos", "qtd": 2, "preco": 3400.0, "mes": "fev"},
    {"id": 5, "produto": "Livro Python", "cat": "Livros", "qtd": 5, "preco": 85.0, "mes": "mar"},
    {"id": 6, "produto": "Mouse", "cat": "Eletrônicos", "qtd": 4, "preco": 75.0, "mes": "mar"},
]
for v in vendas:
    v["receita"] = v["qtd"] * v["preco"]
`;
    return [
      P(r`Os dados e a coluna ~receita~ (~qtd * preco~) já estão criados. Qual é a **receita total**? Mostre o valor.`, D, D + r`print(sum(v["receita"] for v in vendas))`),
      P(r`Mostre a receita **por categoria** (dicionário).`, D, D + r`r = {}
for v in vendas:
    r[v["cat"]] = r.get(v["cat"], 0) + v["receita"]
print(r)`),
      P(r`Qual **produto** gerou mais receita no total? Mostre o nome.`, D, D + r`r = {}
for v in vendas:
    r[v["produto"]] = r.get(v["produto"], 0) + v["receita"]
print(max(r, key=r.get))`),
      P(r`Mostre a receita **por mês**, na ordem jan, fev, mar, no formato ~jan: 3740.0~ (uma por linha).`, D, D + r`for m in ["jan", "fev", "mar"]:
    print(f"{m}: {sum(v['receita'] for v in vendas if v['mes'] == m)}")`),
      P(r`Mostre o **ticket médio** (receita total ÷ número de vendas) com 2 casas decimais.`, D, D + r`print(round(sum(v["receita"] for v in vendas) / len(vendas), 2))`),
      P(r`Mostre a **variação percentual** da receita de março em relação a fevereiro, ex.: ~-4.2%~ (use 1 casa, formato ~+x.x%~ ou ~-x.x%~ com ~:+.1%~).`, D, D + r`fev = sum(v["receita"] for v in vendas if v["mes"] == "fev")
mar = sum(v["receita"] for v in vendas if v["mes"] == "mar")
print(f"{(mar - fev) / fev:+.1%}")`, 'f"{valor:+.1%}"'),
      P(r`Mostre os produtos **vendidos em mais de um mês** (lista ordenada, sem repetir).`, D, D + r`m = {}
for v in vendas:
    m.setdefault(v["produto"], set()).add(v["mes"])
print(sorted(p for p, ms in m.items() if len(ms) > 1))`),
    ];
  })()),
]);

M('python', 'p12', '✅', 'Qualidade de código', 'Testes, complexidade e boas práticas profissionais', [
  L('testes', 'Testando seu código', r`
## Por que testar?
Testes provam que o código faz o que deveria — e avisam quando você quebra algo ao mudar.

O jeito mais simples é o ~assert~: se a condição for falsa, lança ~AssertionError~.

@py
def eh_par(n):
    return n % 2 == 0

assert eh_par(4)
assert not eh_par(7)
print("tudo certo")
@
---
## Casos de borda
Teste não só o caso normal: teste os **limites** (zero, vazio, negativo, um único item).

@py
def media(lista):
    if not lista:
        return 0
    return sum(lista) / len(lista)

assert media([2, 4]) == 3
assert media([]) == 0      # caso de borda
assert media([5]) == 5
print("ok")
@

> 💡 Ferramentas profissionais: ~pytest~ e ~unittest~. A ideia é a mesma: entrada → saída esperada.
`, [
    Q('O que acontece se uma ~assert~ é falsa?', ['Nada', 'AssertionError', 'O programa continua e imprime False', 'Reinicia'], 1, 'A execução para com um AssertionError.'),
    PT(r`Corrija ~maximo(lista)~ para funcionar com listas **só com negativos** e retornar ~None~ se vazia.`, 'def maximo(lista):\n    m = 0\n    for x in lista:\n        if x > m:\n            m = x\n    return m\n', r`def maximo(lista):
    if not lista:
        return None
    m = lista[0]
    for x in lista:
        if x > m:
            m = x
    return m`, 'assert maximo([3, 9, 2]) == 9\nassert maximo([-5, -2, -9]) == -2, "falha com negativos"\nassert maximo([]) is None', 'Comece com m = lista[0], não com 0.'),
    PT(r`Corrija ~eh_bissexto(ano)~ (a regra está errada).`, 'def eh_bissexto(ano):\n    return ano % 4 == 0\n', r`def eh_bissexto(ano):
    return ano % 4 == 0 and (ano % 100 != 0 or ano % 400 == 0)`, 'assert eh_bissexto(2024)\nassert not eh_bissexto(2023)\nassert not eh_bissexto(1900), "1900 não é bissexto"\nassert eh_bissexto(2000)'),
    PT(r`Escreva ~contar_vogais(texto)~ tratando maiúsculas e acentos simples (a, e, i, o, u, sem acento).`, 'def contar_vogais(texto):\n    pass\n', r`def contar_vogais(texto):
    return sum(1 for c in texto.lower() if c in "aeiou")`, 'assert contar_vogais("Python") == 1\nassert contar_vogais("AEIOU") == 5\nassert contar_vogais("") == 0\nassert contar_vogais("xyz") == 0'),
    PT(r`Escreva ~dividir_conta(total, pessoas)~ que retorna quanto cada um paga (arredondado a 2 casas) e lança ~ValueError~ se ~pessoas <= 0~.`, 'def dividir_conta(total, pessoas):\n    pass\n', r`def dividir_conta(total, pessoas):
    if pessoas <= 0:
        raise ValueError("pessoas deve ser positivo")
    return round(total / pessoas, 2)`, 'assert dividir_conta(100, 3) == 33.33\nassert dividir_conta(90, 3) == 30\ntry:\n    dividir_conta(10, 0)\n    assert False, "deveria lançar ValueError"\nexcept ValueError:\n    pass'),
    PT(r`Escreva ~normalizar(lista)~ que escala os valores para 0–1 (min-max). Se todos forem iguais, retorne zeros.`, 'def normalizar(lista):\n    pass\n', r`def normalizar(lista):
    mn, mx = min(lista), max(lista)
    if mx == mn:
        return [0 for _ in lista]
    return [(x - mn) / (mx - mn) for x in lista]`, 'assert normalizar([0, 5, 10]) == [0, 0.5, 1]\nassert normalizar([3, 3]) == [0, 0]'),
  ]),

  L('complexidade', 'Eficiência e complexidade (Big-O)', r`
## Quão rápido cresce o trabalho?
Big-O descreve como o tempo cresce com o tamanho dos dados (n):

- **O(1)**: constante — acessar ~lista[i]~, ~dict[chave]~
- **O(log n)**: busca binária
- **O(n)**: percorrer tudo — ~for~, ~sum~, ~x in lista~
- **O(n log n)**: ordenar (~sorted~)
- **O(n²)**: laço dentro de laço sobre os mesmos dados

@py
import time
n = 200_000
lista = list(range(n))
conjunto = set(lista)
t = time.perf_counter(); n - 1 in lista;  a = time.perf_counter() - t
t = time.perf_counter(); n - 1 in conjunto; b = time.perf_counter() - t
print("set é mais rápido?", b < a)
@
---
## Regras práticas
- Buscar muito em uma lista? Converta para **set** ou **dict**
- Evite laços aninhados em dados grandes
- Não concatene strings em laço enorme: use ~"".join(...)~
- **Meça** antes de otimizar; clareza vem primeiro

O mesmo vale para SQL: um **índice** transforma uma busca O(n) em O(log n)!
`, [
    Q('Qual é a complexidade de ~x in lista~ (lista com n itens)?', ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], 2, 'Pode precisar olhar todos os elementos.'),
    Q('Qual estrutura torna ~x in colecao~ tipicamente O(1)?', ['list', 'tuple', 'set/dict', 'str'], 2, 'Sets e dicts usam tabela hash.'),
    PT(r`Crie ~tem_duplicados(lista)~ em **O(n)** usando um ~set~ (nada de laço dentro de laço).`, 'def tem_duplicados(lista):\n    pass\n', r`def tem_duplicados(lista):
    return len(set(lista)) != len(lista)`, 'assert tem_duplicados([1, 2, 3, 1]) is True\nassert tem_duplicados([1, 2, 3]) is False\nassert tem_duplicados([]) is False'),
    PT(r`Crie ~dois_somam(lista, alvo)~ que retorna ~True~ se **dois** números distintos (posições diferentes) somam ~alvo~. Faça em O(n) com um ~set~ de vistos.`, 'def dois_somam(lista, alvo):\n    pass\n', r`def dois_somam(lista, alvo):
    vistos = set()
    for x in lista:
        if alvo - x in vistos:
            return True
        vistos.add(x)
    return False`, 'assert dois_somam([2, 7, 11, 15], 9) is True\nassert dois_somam([1, 2, 3], 10) is False\nassert dois_somam([5], 10) is False\nassert dois_somam([5, 5], 10) is True'),
    PT(r`Crie ~busca_binaria(lista_ordenada, x)~ que retorna o **índice** de ~x~ ou ~-1~ (O(log n)).`, 'def busca_binaria(lista, x):\n    pass\n', r`def busca_binaria(lista, x):
    ini, fim = 0, len(lista) - 1
    while ini <= fim:
        meio = (ini + fim) // 2
        if lista[meio] == x:
            return meio
        if lista[meio] < x:
            ini = meio + 1
        else:
            fim = meio - 1
    return -1`, 'l = [1, 3, 5, 7, 9, 11]\nassert busca_binaria(l, 7) == 3\nassert busca_binaria(l, 1) == 0\nassert busca_binaria(l, 11) == 5\nassert busca_binaria(l, 4) == -1\nassert busca_binaria([], 1) == -1'),
    PT(r`Crie ~primeiro_unico(texto)~: o primeiro caractere que aparece **uma única vez** (ou ~None~). Use um dicionário de contagem.`, 'def primeiro_unico(texto):\n    pass\n', r`def primeiro_unico(texto):
    c = {}
    for ch in texto:
        c[ch] = c.get(ch, 0) + 1
    for ch in texto:
        if c[ch] == 1:
            return ch
    return None`, 'assert primeiro_unico("aabbcd") == "c"\nassert primeiro_unico("aabb") is None\nassert primeiro_unico("z") == "z"'),
  ]),

  L('boaspraticas', 'Boas práticas: PEP 8, docstrings e código limpo', r`
## Código é lido muito mais do que escrito
- **Nomes claros**: ~preco_total~, não ~pt~
- **Funções pequenas**: uma responsabilidade cada
- **Sem números mágicos**: use constantes (~TAXA = 0.1~)
- **PEP 8**: 4 espaços, linhas até 79-88 caracteres, ~snake_case~ para funções/variáveis, ~PascalCase~ para classes

@py
TAXA_IMPOSTO = 0.10

def preco_com_imposto(preco: float) -> float:
    """Retorna o preço acrescido do imposto.

    >>> preco_com_imposto(100)
    110.0
    """
    return preco * (1 + TAXA_IMPOSTO)

print(preco_com_imposto(100))
print(preco_com_imposto.__doc__.splitlines()[0])
@
---
## Antes e depois
Ruim:

@pyx
def f(l):
    r = []
    for i in l:
        if i % 2 == 0:
            r.append(i * i)
    return r
@

Melhor:

@py
def quadrados_dos_pares(numeros):
    """Quadrado de cada número par da lista."""
    return [n * n for n in numeros if n % 2 == 0]

print(quadrados_dos_pares([1, 2, 3, 4]))
@

Você chegou ao fim da trilha de Python! O próximo passo natural para dados é **pandas** e **NumPy** (no seu computador) — e dominar **SQL**, na trilha ao lado, para buscar os dados em bancos de verdade.
`, [
    Q('Qual é a convenção do Python para nomes de funções e variáveis?', ['camelCase', 'snake_case', 'PascalCase', 'MAIÚSCULAS'], 1, 'PEP 8: minúsculas com underscore. PascalCase é para classes.'),
    Q('O que é um "número mágico"?', ['Um número aleatório', 'Um valor fixo no código sem explicação (ex.: 0.1)', 'Um número primo', 'Um float'], 1, 'Dê um nome (constante) para que o significado fique claro.'),
    PT(r`Reescreva ~f(l)~ com nome claro (~quadrados_dos_pares(numeros)~), docstring e comprehension.`, 'def quadrados_dos_pares(numeros):\n    pass\n', r`def quadrados_dos_pares(numeros):
    """Retorna o quadrado de cada número par."""
    return [n * n for n in numeros if n % 2 == 0]`, 'assert quadrados_dos_pares([1, 2, 3, 4]) == [4, 16]\nassert quadrados_dos_pares([]) == []\nassert quadrados_dos_pares.__doc__, "adicione uma docstring"'),
    PT(r`Crie ~preco_final(preco)~ usando uma **constante** ~TAXA = 0.2~ definida fora da função.`, 'TAXA = 0.2\n\ndef preco_final(preco):\n    pass\n', r`TAXA = 0.2

def preco_final(preco):
    return preco * (1 + TAXA)`, 'assert abs(preco_final(100) - 120) < 1e-9\nassert "TAXA" in globals()'),
    PT(r`Refatore: crie ~imc(peso, altura)~ e ~classificar_imc(valor)~ (<18.5 "abaixo", <25 "normal", senão "acima"). Funções pequenas, cada uma com uma responsabilidade.`, 'def imc(peso, altura):\n    pass\n\ndef classificar_imc(valor):\n    pass\n', r`def imc(peso, altura):
    return peso / altura ** 2

def classificar_imc(valor):
    if valor < 18.5:
        return "abaixo"
    if valor < 25:
        return "normal"
    return "acima"`, 'assert abs(imc(70, 1.75) - 22.857) < 0.01\nassert classificar_imc(17) == "abaixo"\nassert classificar_imc(22) == "normal"\nassert classificar_imc(30) == "acima"'),
    PT(r`Crie ~resumo(lista)~ que retorna um **dicionário** com chaves ~"min"~, ~"max"~, ~"media"~ e ~"n"~ (e ~None~ nos três primeiros se a lista for vazia).`, 'def resumo(lista):\n    pass\n', r`def resumo(lista):
    if not lista:
        return {"min": None, "max": None, "media": None, "n": 0}
    return {"min": min(lista), "max": max(lista), "media": sum(lista) / len(lista), "n": len(lista)}`, 'assert resumo([2, 4, 6]) == {"min": 2, "max": 6, "media": 4, "n": 3}\nassert resumo([]) == {"min": None, "max": None, "media": None, "n": 0}'),
  ]),
]);
