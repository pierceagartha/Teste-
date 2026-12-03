/* PYTHON — Módulos 7 a 9: funções, erros/arquivos, orientação a objetos */

M('python', 'p7', '🧩', 'Funções', 'Organize e reutilize código: def, parâmetros, escopo, lambda e recursão', [
  L('def', 'Criando funções com def e return', r`
## Função = receita reutilizável
Define-se uma vez com ~def~, usa-se quantas vezes quiser.

@py
def saudar(nome):
    print(f"Olá, {nome}!")

saudar("Ana")
saudar("Bia")
@

~nome~ é o **parâmetro**; ~"Ana"~ é o **argumento** passado na chamada.
---
## print mostra; return devolve
Uma função que **devolve** um valor pode ser usada em contas e guardada em variáveis.

@py
def dobro(n):
    return n * 2

x = dobro(5)
print(x + 1)           # 11
print(dobro(dobro(2))) # 8
@

> ⚠️ ~return~ encerra a função na hora. E uma função sem ~return~ devolve ~None~.
---
## Vários retornos
@py
def estatisticas(lista):
    return min(lista), max(lista), sum(lista) / len(lista)

menor, maior, media = estatisticas([4, 8, 6])
print(menor, maior, media)
@
`, [
    Q('Qual a diferença entre ~print~ e ~return~ dentro de uma função?', ['Nenhuma', 'print mostra na tela; return devolve o valor para quem chamou', 'return mostra na tela', 'print encerra a função'], 1, 'Só o return permite reaproveitar o resultado em outras contas.'),
    PT(r`Crie a função ~dobro(n)~ que **retorna** o dobro de ~n~.`, 'def dobro(n):\n    pass\n', r`def dobro(n):
    return n * 2`, 'assert dobro(3) == 6, "dobro(3) deveria ser 6"\nassert dobro(-2) == -4, "dobro(-2) deveria ser -4"\nassert dobro(0) == 0', 'Use return n * 2.'),
    PT(r`Crie ~area_retangulo(base, altura)~ que retorna a área.`, 'def area_retangulo(base, altura):\n    pass\n', r`def area_retangulo(base, altura):
    return base * altura`, 'assert area_retangulo(3, 4) == 12, "3x4 deveria dar 12"\nassert area_retangulo(5, 5) == 25'),
    PT(r`Crie ~eh_par(n)~ que retorna ~True~ se ~n~ é par, senão ~False~.`, 'def eh_par(n):\n    pass\n', r`def eh_par(n):
    return n % 2 == 0`, 'assert eh_par(4) is True, "4 é par"\nassert eh_par(7) is False, "7 não é par"\nassert eh_par(0) is True'),
    PT(r`Crie ~maior(a, b)~ que retorna o maior dos dois (sem usar ~max~).`, 'def maior(a, b):\n    pass\n', r`def maior(a, b):
    if a > b:
        return a
    return b`, 'assert maior(3, 9) == 9\nassert maior(10, 2) == 10\nassert maior(5, 5) == 5'),
    PT(r`Crie ~media(lista)~ que retorna a média dos números da lista.`, 'def media(lista):\n    pass\n', r`def media(lista):
    return sum(lista) / len(lista)`, 'assert media([2, 4, 6]) == 4\nassert media([10]) == 10\nassert media([1, 2]) == 1.5'),
    PT(r`Crie ~celsius_para_f(c)~ que converte °C para °F (~c * 9 / 5 + 32~).`, 'def celsius_para_f(c):\n    pass\n', r`def celsius_para_f(c):
    return c * 9 / 5 + 32`, 'assert celsius_para_f(0) == 32\nassert celsius_para_f(100) == 212\nassert celsius_para_f(-40) == -40'),
    PT(r`Crie ~min_max(lista)~ que retorna **uma tupla** ~(menor, maior)~.`, 'def min_max(lista):\n    pass\n', r`def min_max(lista):
    return min(lista), max(lista)`, 'assert min_max([3, 1, 9, 4]) == (1, 9)\nassert min_max([5]) == (5, 5)'),
  ]),

  L('params', 'Parâmetros: padrão, nomeados, *args e **kwargs', r`
## Valores padrão
@py
def potencia(base, exp=2):
    return base ** exp

print(potencia(5))      # 25
print(potencia(2, 10))  # 1024
@

Parâmetros com padrão ficam **depois** dos obrigatórios.
---
## Argumentos nomeados
Dá para passar por nome, em qualquer ordem — deixa a chamada legível:

@py
def preco_final(valor, desconto=0, imposto=0):
    return valor * (1 - desconto) * (1 + imposto)

print(preco_final(100, imposto=0.1))
print(preco_final(valor=200, desconto=0.25))
@
---
## ~*args~ e ~**kwargs~
- ~*args~ junta argumentos posicionais extras numa **tupla**
- ~**kwargs~ junta os nomeados extras num **dicionário**

@py
def somar(*nums):
    return sum(nums)

def ficha(**dados):
    for k, v in dados.items():
        print(k, "=", v)

print(somar(1, 2, 3, 4))
ficha(nome="Ana", idade=30)
@

> ⚠️ Nunca use lista como valor padrão (~def f(x=[])~): ela é compartilhada entre chamadas. Use ~None~ e crie dentro.
`, [
    Q(r`Dada ~def f(a, b=10): return a + b~, quanto vale ~f(5)~?`, ['5', '10', '15', 'Erro'], 2, 'b assume o padrão 10.'),
    PT(r`Crie ~saudacao(nome, saudacao="Olá")~ que retorna ~"<saudacao>, <nome>!"~.`, 'def saudacao(nome, saudacao="Olá"):\n    pass\n', r`def saudacao(nome, saudacao="Olá"):
    return f"{saudacao}, {nome}!"`, 'assert saudacao("Ana") == "Olá, Ana!"\nassert saudacao("Bia", "Oi") == "Oi, Bia!"'),
    PT(r`Crie ~somar(*nums)~ que retorna a soma de **quantos** argumentos receber.`, 'def somar(*nums):\n    pass\n', r`def somar(*nums):
    return sum(nums)`, 'assert somar(1, 2, 3) == 6\nassert somar() == 0\nassert somar(10) == 10'),
    PT(r`Crie ~preco_final(valor, desconto=0, imposto=0)~ que retorna ~valor * (1 - desconto) * (1 + imposto)~.`, 'def preco_final(valor, desconto=0, imposto=0):\n    pass\n', r`def preco_final(valor, desconto=0, imposto=0):
    return valor * (1 - desconto) * (1 + imposto)`, 'assert preco_final(100) == 100\nassert abs(preco_final(100, desconto=0.1) - 90) < 1e-9\nassert abs(preco_final(100, imposto=0.1) - 110) < 1e-9'),
    PT(r`Crie ~contar(**kwargs)~ que retorna **quantos** argumentos nomeados recebeu.`, 'def contar(**kwargs):\n    pass\n', r`def contar(**kwargs):
    return len(kwargs)`, 'assert contar(a=1, b=2) == 2\nassert contar() == 0'),
    PT(r`Crie ~media(*notas)~ que retorna a média; se não houver notas, retorna 0.`, 'def media(*notas):\n    pass\n', r`def media(*notas):
    if not notas:
        return 0
    return sum(notas) / len(notas)`, 'assert media(8, 6, 10) == 8\nassert media() == 0\nassert media(5) == 5'),
    PT(r`Crie ~adicionar(item, lista=None)~ que retorna uma lista com o item adicionado (se ~lista~ for ~None~, comece de uma lista nova). Chamadas separadas **não** podem se misturar.`, 'def adicionar(item, lista=None):\n    pass\n', r`def adicionar(item, lista=None):
    if lista is None:
        lista = []
    lista.append(item)
    return lista`, 'a = adicionar(1)\nb = adicionar(2)\nassert a == [1], "primeira chamada deve dar [1]"\nassert b == [2], "segunda chamada deve dar [2] (listas separadas)"\nassert adicionar(3, [1, 2]) == [1, 2, 3]'),
  ]),

  L('escopo', 'Escopo, funções de ordem superior e lambda', r`
## Escopo: onde a variável vive
Variáveis criadas **dentro** da função só existem lá.

@py
def f():
    x = 10       # local
    return x

x = 1            # global
print(f(), x)    # 10 1 (são variáveis diferentes!)
@

> 💡 Prefira passar valores como parâmetros e devolver com ~return~ em vez de mexer em variáveis globais.
---
## Funções são valores
Você pode passar uma função como argumento:

@py
def aplicar(func, valores):
    return [func(v) for v in valores]

def quadrado(n):
    return n * n

print(aplicar(quadrado, [1, 2, 3]))
print(list(map(quadrado, [1, 2, 3])))
print(list(filter(lambda n: n > 1, [1, 2, 3])))
@
---
## lambda: função de uma linha
@py
dobro = lambda n: n * 2
print(dobro(4))
pessoas = [("Ana", 30), ("Bia", 25), ("Caio", 35)]
print(sorted(pessoas, key=lambda p: p[1]))
@

Use lambda para coisas pequenas (principalmente ~key=~). Para o resto, ~def~ é mais legível.
`, [
    Q('O que o código mostra?\n@pyx\nx = 5\ndef f():\n    x = 10\nf()\nprint(x)\n@', ['10', '5', 'Erro', 'None'], 1, 'O x dentro de f é local; o global continua 5.'),
    PT(r`Crie ~aplicar(func, lista)~ que retorna uma **nova lista** com ~func~ aplicada a cada item.`, 'def aplicar(func, lista):\n    pass\n', r`def aplicar(func, lista):
    return [func(x) for x in lista]`, 'assert aplicar(lambda n: n + 1, [1, 2]) == [2, 3]\nassert aplicar(str.upper, ["a", "b"]) == ["A", "B"]\nassert aplicar(len, []) == []'),
    P(r`Use ~map~ com ~lambda~ para mostrar a lista ~[1, 2, 3, 4]~ com cada número elevado ao cubo.`, '', r`print(list(map(lambda n: n ** 3, [1, 2, 3, 4])))`),
    P(r`Use ~filter~ com ~lambda~ para mostrar só as palavras com mais de 3 letras de ~["sol", "casa", "mar", "livro"]~.`, '', r`print(list(filter(lambda p: len(p) > 3, ["sol", "casa", "mar", "livro"])))`),
    P(r`Ordene ~["banana", "kiwi", "maçã", "abacaxi"]~ pelo **tamanho** da palavra usando ~key=len~ e mostre.`, '', r`print(sorted(["banana", "kiwi", "maçã", "abacaxi"], key=len))`),
    P(r`Ordene os produtos por preço **decrescente** e mostre só os nomes na ordem.`, 'prods = [("Caneta", 2.5), ("Mochila", 90), ("Caderno", 15)]\n', r`prods = [("Caneta", 2.5), ("Mochila", 90), ("Caderno", 15)]
print([p[0] for p in sorted(prods, key=lambda p: p[1], reverse=True)])`),
    PT(r`Crie ~fabrica_multiplicador(n)~ que **retorna uma função** que multiplica seu argumento por ~n~.`, 'def fabrica_multiplicador(n):\n    pass\n', r`def fabrica_multiplicador(n):
    def mult(x):
        return x * n
    return mult`, 'dobro = fabrica_multiplicador(2)\ntriplo = fabrica_multiplicador(3)\nassert dobro(5) == 10\nassert triplo(5) == 15', 'Defina uma função dentro da função e retorne-a (sem parênteses).'),
  ]),

  L('recursao', 'Recursão e funções com lógica', r`
## Uma função que chama a si mesma
Toda função recursiva precisa de:
1. **Caso base**: quando parar
2. **Passo recursivo**: reduzir o problema

@py
def fatorial(n):
    if n <= 1:          # caso base
        return 1
    return n * fatorial(n - 1)

print(fatorial(5))   # 120
@
---
## Quando usar
Recursão brilha em estruturas em árvore (pastas, JSON aninhado). Para contagens simples, um laço costuma ser mais claro e rápido.

@py
def soma_aninhada(x):
    if isinstance(x, list):
        return sum(soma_aninhada(i) for i in x)
    return x

print(soma_aninhada([1, [2, 3], [4, [5]]]))   # 15
@

> 💡 Python limita a profundidade (cerca de 1000 chamadas). Sem caso base, dá ~RecursionError~.
`, [
    Q('O que acontece se uma função recursiva não tem caso base?', ['Retorna 0', 'RecursionError (estouro da pilha)', 'Roda uma vez', 'Nada'], 1, 'Ela chama a si mesma indefinidamente até estourar o limite.'),
    PT(r`Crie ~fatorial(n)~ recursiva (fatorial de 0 e 1 é 1).`, 'def fatorial(n):\n    pass\n', r`def fatorial(n):
    if n <= 1:
        return 1
    return n * fatorial(n - 1)`, 'assert fatorial(5) == 120\nassert fatorial(0) == 1\nassert fatorial(1) == 1\nassert fatorial(8) == 40320'),
    PT(r`Crie ~fib(n)~ que retorna o n-ésimo número de Fibonacci (~fib(0)=0~, ~fib(1)=1~).`, 'def fib(n):\n    pass\n', r`def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)`, 'assert [fib(i) for i in range(8)] == [0, 1, 1, 2, 3, 5, 8, 13]'),
    PT(r`Crie ~soma_digitos(n)~ recursiva (ex.: 482 → 14).`, 'def soma_digitos(n):\n    pass\n', r`def soma_digitos(n):
    if n < 10:
        return n
    return n % 10 + soma_digitos(n // 10)`, 'assert soma_digitos(482) == 14\nassert soma_digitos(7) == 7\nassert soma_digitos(1000) == 1'),
    PT(r`Crie ~eh_primo(n)~ que retorna ~True~/~False~ (com laço).`, 'def eh_primo(n):\n    pass\n', r`def eh_primo(n):
    if n < 2:
        return False
    for d in range(2, int(n ** 0.5) + 1):
        if n % d == 0:
            return False
    return True`, 'assert [n for n in range(15) if eh_primo(n)] == [2, 3, 5, 7, 11, 13]\nassert eh_primo(97) is True\nassert eh_primo(91) is False', 'Testar divisores até a raiz quadrada basta.'),
    PT(r`Crie ~palindromo(texto)~ que ignora maiúsculas e espaços (ex.: ~"A sogra" ... "Anotaram a data da maratona"~).`, 'def palindromo(texto):\n    pass\n', r`def palindromo(texto):
    t = texto.lower().replace(" ", "")
    return t == t[::-1]`, 'assert palindromo("Ana") is True\nassert palindromo("Anotaram a data da maratona") is True\nassert palindromo("python") is False'),
    PT(r`Crie ~contar_palavras(texto)~ que retorna um dicionário com a frequência de cada palavra (minúsculas).`, 'def contar_palavras(texto):\n    pass\n', r`def contar_palavras(texto):
    c = {}
    for p in texto.lower().split():
        c[p] = c.get(p, 0) + 1
    return c`, 'assert contar_palavras("a B a b A") == {"a": 3, "b": 2}\nassert contar_palavras("") == {}'),
    PT(r`Crie ~achatar(lista)~ recursiva que transforma ~[1, [2, [3]], 4]~ em ~[1, 2, 3, 4]~.`, 'def achatar(lista):\n    pass\n', r`def achatar(lista):
    r = []
    for x in lista:
        if isinstance(x, list):
            r.extend(achatar(x))
        else:
            r.append(x)
    return r`, 'assert achatar([1, [2, [3]], 4]) == [1, 2, 3, 4]\nassert achatar([]) == []\nassert achatar([[[]]]) == []'),
  ]),
]);

M('python', 'p8', '🛡️', 'Erros, módulos e arquivos', 'try/except, biblioteca padrão, ler e gravar arquivos, JSON e CSV', [
  L('excecoes', 'Tratando erros com try/except', r`
## Quando algo pode dar errado
Em vez de o programa quebrar, trate o erro:

@py
try:
    n = int("abc")
except ValueError:
    print("Isso não é um número!")
print("o programa continua")
@
---
## Estrutura completa
@py
def dividir(a, b):
    try:
        r = a / b
    except ZeroDivisionError:
        print("Não dá para dividir por zero")
        return None
    else:
        return r            # só se NÃO houve erro
    finally:
        print("fim da conta")   # SEMPRE roda

print(dividir(10, 2))
print(dividir(1, 0))
@
---
## Lançando seus próprios erros
@py
def sacar(saldo, valor):
    if valor > saldo:
        raise ValueError("saldo insuficiente")
    return saldo - valor

try:
    sacar(50, 100)
except ValueError as e:
    print("Erro:", e)
@

> 💡 Capture erros **específicos** (~ValueError~), não ~except:~ puro — ele esconde bugs.
`, [
    Q('Qual erro ocorre em ~int("abc")~?', ['TypeError', 'ValueError', 'NameError', 'KeyError'], 1, 'O tipo (str) está certo, mas o valor não pode virar inteiro.'),
    Q('O bloco ~finally~ executa...', ['só se houver erro', 'só se não houver erro', 'sempre', 'nunca'], 2, 'Sempre — ideal para "limpar" (fechar arquivo, conexão...).'),
    P(r`Tente converter ~"12x"~ com ~int()~; se der ~ValueError~, mostre ~Número inválido~.`, '', r`try:
    int("12x")
except ValueError:
    print("Número inválido")`),
    PT(r`Crie ~dividir_seguro(a, b)~ que retorna ~a / b~ ou ~None~ se ~b~ for zero (use try/except).`, 'def dividir_seguro(a, b):\n    pass\n', r`def dividir_seguro(a, b):
    try:
        return a / b
    except ZeroDivisionError:
        return None`, 'assert dividir_seguro(10, 2) == 5\nassert dividir_seguro(1, 0) is None'),
    PT(r`Crie ~para_inteiro(texto, padrao=0)~ que converte para ~int~ ou retorna ~padrao~ se não for possível.`, 'def para_inteiro(texto, padrao=0):\n    pass\n', r`def para_inteiro(texto, padrao=0):
    try:
        return int(texto)
    except ValueError:
        return padrao`, 'assert para_inteiro("42") == 42\nassert para_inteiro("abc") == 0\nassert para_inteiro("x", -1) == -1'),
    PT(r`Crie ~buscar(dic, chave)~ que retorna o valor ou ~"não encontrado"~ se a chave não existir (use ~try/except KeyError~).`, 'def buscar(dic, chave):\n    pass\n', r`def buscar(dic, chave):
    try:
        return dic[chave]
    except KeyError:
        return "não encontrado"`, 'assert buscar({"a": 1}, "a") == 1\nassert buscar({"a": 1}, "z") == "não encontrado"'),
    PT(r`Crie ~sacar(saldo, valor)~ que **lança** ~ValueError~ se ~valor > saldo~; senão retorna o novo saldo.`, 'def sacar(saldo, valor):\n    pass\n', r`def sacar(saldo, valor):
    if valor > saldo:
        raise ValueError("saldo insuficiente")
    return saldo - valor`, 'assert sacar(100, 30) == 70\ntry:\n    sacar(10, 50)\n    assert False, "deveria lançar ValueError"\nexcept ValueError:\n    pass'),
  ]),

  L('modulos', 'Módulos e biblioteca padrão', r`
## import traz ferramentas prontas
O Python vem com "pilhas incluídas": centenas de módulos.

@py
import math
print(math.sqrt(16), math.pi, math.ceil(2.1), math.floor(2.9))

from math import factorial
print(factorial(5))
@
---
## random e datetime
@py
import random
random.seed(42)                    # resultado reproduzível
print(random.randint(1, 10))
print(random.choice(["a", "b", "c"]))

from datetime import date, timedelta
hoje = date(2024, 12, 31)
print(hoje.year, hoje.month, hoje.weekday())   # 0 = segunda
print(hoje + timedelta(days=1))
print((date(2025, 3, 1) - date(2025, 1, 1)).days)
print(hoje.strftime("%d/%m/%Y"))
@
---
## Outros módulos úteis
- ~statistics~: média, mediana, desvio padrão
- ~collections~: Counter, defaultdict
- ~json~, ~csv~: formatos de dados
- ~re~: expressões regulares

@py
import statistics as st
d = [2, 4, 4, 4, 5, 5, 7, 9]
print(st.mean(d), st.median(d), st.pstdev(d))
@
`, [
    Q('Como importar apenas a função ~sqrt~ do módulo ~math~?', ['import sqrt from math', 'from math import sqrt', 'math.import(sqrt)', 'using math.sqrt'], 1, 'A forma é ~from módulo import nome~.'),
    P(r`Use ~math~ para mostrar a raiz quadrada de 144.`, '', r`import math
print(math.sqrt(144))`),
    P(r`Use ~math.ceil~ para mostrar quantos pacotes de 12 unidades são necessários para 50 unidades.`, '', r`import math
print(math.ceil(50 / 12))`),
    P(r`Com ~datetime.date~, mostre quantos **dias** há entre 2024-01-01 e 2024-12-25.`, '', r`from datetime import date
print((date(2024, 12, 25) - date(2024, 1, 1)).days)`),
    P(r`Mostre a data 2024-03-05 no formato brasileiro ~05/03/2024~ usando ~strftime~.`, '', r`from datetime import date
print(date(2024, 3, 5).strftime("%d/%m/%Y"))`, '%d/%m/%Y'),
    P(r`Some 30 dias a 2024-12-15 e mostre a data resultante.`, '', r`from datetime import date, timedelta
print(date(2024, 12, 15) + timedelta(days=30))`),
    P(r`Com ~statistics~, mostre a média e a mediana de ~[2, 4, 4, 4, 5, 5, 7, 9]~ (duas linhas).`, '', r`import statistics as st
d = [2, 4, 4, 4, 5, 5, 7, 9]
print(st.mean(d))
print(st.median(d))`),
    P(r`Com ~random.seed(7)~, sorteie 3 números de 1 a 100 com ~randint~ e mostre a lista (resultado reproduzível).`, '', r`import random
random.seed(7)
print([random.randint(1, 100) for _ in range(3)])`),
  ]),

  L('arquivos', 'Arquivos, JSON e CSV', r`
## Escrever e ler
Use ~with open(...)~: ele fecha o arquivo sozinho.

@py
with open("notas.txt", "w", encoding="utf-8") as f:
    f.write("Ana,9\n")
    f.write("Bia,7\n")

with open("notas.txt", encoding="utf-8") as f:
    for linha in f:
        nome, nota = linha.strip().split(",")
        print(nome, int(nota))
@

Modos: ~"r"~ ler, ~"w"~ sobrescrever, ~"a"~ acrescentar.

> 💡 Neste app o "disco" é virtual (some ao recarregar) — mas o código é o mesmo que você usaria no PC.
---
## JSON e CSV
@py
import json, csv, io
dados = {"nome": "Ana", "notas": [9, 7.5]}
texto = json.dumps(dados, ensure_ascii=False)
print(texto)
print(json.loads(texto)["notas"][1])

csv_txt = "produto,preco\ncaneta,2.5\ncaderno,15\n"
for linha in csv.DictReader(io.StringIO(csv_txt)):
    print(linha["produto"], float(linha["preco"]))
@

~DictReader~ transforma cada linha em um dicionário — o formato perfeito para análise.
`, [
    Q('Qual modo de ~open~ **apaga** o conteúdo anterior do arquivo?', ['"r"', '"a"', '"w"', '"x"'], 2, '"w" sobrescreve; "a" acrescenta no fim; "r" só lê.'),
    P(r`Grave ~"Olá"~ em ~teste.txt~ e depois leia e mostre o conteúdo.`, '', r`with open("teste.txt", "w", encoding="utf-8") as f:
    f.write("Olá")
with open("teste.txt", encoding="utf-8") as f:
    print(f.read())`),
    P(r`Grave as linhas ~um~, ~dois~, ~tres~ (uma por linha) em ~n.txt~ e mostre **quantas linhas** o arquivo tem (~readlines~).`, '', r`with open("n.txt", "w") as f:
    f.write("um\ndois\ntres\n")
with open("n.txt") as f:
    print(len(f.readlines()))`),
    P(r`Converta o dicionário ~{"a": 1, "b": [1, 2]}~ em texto JSON e mostre.`, '', r`import json
print(json.dumps({"a": 1, "b": [1, 2]}))`),
    P(r`Leia o JSON ~'{"nome": "Ana", "idade": 30}'~ e mostre apenas a idade.`, '', r`import json
d = json.loads('{"nome": "Ana", "idade": 30}')
print(d["idade"])`),
    P(r`Leia o CSV abaixo com ~csv.DictReader~ e mostre o **total** (soma de ~valor~).`, 'import csv, io\ntexto = "cliente,valor\\nAna,100\\nBia,250.5\\nCaio,49.5\\n"\n', r`import csv, io
texto = "cliente,valor\nAna,100\nBia,250.5\nCaio,49.5\n"
print(sum(float(l["valor"]) for l in csv.DictReader(io.StringIO(texto))))`),
    P(r`Escreva e leia de volta uma lista de dicionários em JSON dentro de um arquivo ~d.json~ (~json.dump~ / ~json.load~) e mostre o resultado lido.`, '', r`import json
dados = [{"id": 1}, {"id": 2}]
with open("d.json", "w") as f:
    json.dump(dados, f)
with open("d.json") as f:
    print(json.load(f))`),
  ]),
]);

M('python', 'p9', '🏗️', 'Programação orientada a objetos', 'Classes, herança, métodos especiais e dataclasses', [
  L('classes', 'Classes e objetos', r`
## Molde e instâncias
Uma **classe** é o molde; **objetos** são as cópias criadas a partir dele. Cada objeto guarda seus próprios dados (**atributos**) e tem **métodos** (funções).

@py
class Cachorro:
    def __init__(self, nome, idade):
        self.nome = nome
        self.idade = idade

    def latir(self):
        return f"{self.nome} diz: Au au!"

rex = Cachorro("Rex", 3)
print(rex.latir())
print(rex.idade)
@

- ~__init__~ roda ao criar o objeto (construtor)
- ~self~ é o próprio objeto (sempre o 1º parâmetro dos métodos)
---
## Estado que muda
@py
class Conta:
    def __init__(self, titular, saldo=0):
        self.titular = titular
        self.saldo = saldo

    def depositar(self, valor):
        self.saldo += valor

    def sacar(self, valor):
        if valor > self.saldo:
            raise ValueError("saldo insuficiente")
        self.saldo -= valor

c = Conta("Ana", 100)
c.depositar(50)
print(c.saldo)
@
`, [
    Q('Para que serve o ~self~ em um método?', ['É uma palavra reservada sem uso', 'Representa o próprio objeto que chamou o método', 'Cria uma classe nova', 'Importa módulos'], 1, 'Por meio do self o método acessa os atributos do objeto.'),
    PT(r`Crie a classe ~Retangulo~ com ~__init__(self, base, altura)~ e o método ~area()~ que retorna a área.`, 'class Retangulo:\n    pass\n', r`class Retangulo:
    def __init__(self, base, altura):
        self.base = base
        self.altura = altura

    def area(self):
        return self.base * self.altura`, 'r = Retangulo(3, 4)\nassert r.area() == 12\nassert r.base == 3\nassert Retangulo(2, 2).area() == 4'),
    PT(r`Crie a classe ~Contador~ com atributo ~valor~ (começa em 0), método ~incrementar()~ (soma 1) e ~zerar()~.`, 'class Contador:\n    pass\n', r`class Contador:
    def __init__(self):
        self.valor = 0

    def incrementar(self):
        self.valor += 1

    def zerar(self):
        self.valor = 0`, 'c = Contador()\nassert c.valor == 0\nc.incrementar(); c.incrementar()\nassert c.valor == 2\nc.zerar()\nassert c.valor == 0\nd = Contador()\nd.incrementar()\nassert c.valor == 0, "objetos devem ser independentes"'),
    PT(r`Crie ~Conta~ com ~titular~ e ~saldo~ (padrão 0), ~depositar(v)~ e ~sacar(v)~. ~sacar~ deve lançar ~ValueError~ se faltar saldo.`, 'class Conta:\n    pass\n', r`class Conta:
    def __init__(self, titular, saldo=0):
        self.titular = titular
        self.saldo = saldo

    def depositar(self, valor):
        self.saldo += valor

    def sacar(self, valor):
        if valor > self.saldo:
            raise ValueError("saldo insuficiente")
        self.saldo -= valor`, 'c = Conta("Ana", 100)\nc.depositar(50)\nassert c.saldo == 150\nc.sacar(30)\nassert c.saldo == 120\ntry:\n    c.sacar(1000)\n    assert False, "deveria lançar ValueError"\nexcept ValueError:\n    pass\nassert Conta("Bia").saldo == 0'),
    PT(r`Crie ~Produto(nome, preco)~ com método ~com_desconto(pct)~ que retorna o preço com desconto (ex.: 10 → 10%).`, 'class Produto:\n    pass\n', r`class Produto:
    def __init__(self, nome, preco):
        self.nome = nome
        self.preco = preco

    def com_desconto(self, pct):
        return self.preco * (1 - pct / 100)`, 'p = Produto("Livro", 200)\nassert p.com_desconto(10) == 180\nassert p.com_desconto(0) == 200'),
    PT(r`Crie ~Pilha~ (stack) com ~empilhar(x)~, ~desempilhar()~ (remove e devolve o último) e ~vazia()~ (True/False).`, 'class Pilha:\n    pass\n', r`class Pilha:
    def __init__(self):
        self.itens = []

    def empilhar(self, x):
        self.itens.append(x)

    def desempilhar(self):
        return self.itens.pop()

    def vazia(self):
        return len(self.itens) == 0`, 'p = Pilha()\nassert p.vazia()\np.empilhar(1); p.empilhar(2)\nassert p.desempilhar() == 2\nassert not p.vazia()\nassert p.desempilhar() == 1\nassert p.vazia()'),
  ]),

  L('heranca', 'Herança e polimorfismo', r`
## Reaproveitando classes
Uma classe filha herda atributos e métodos da classe mãe, e pode **sobrescrever** o que quiser.

@py
class Animal:
    def __init__(self, nome):
        self.nome = nome
    def falar(self):
        return "..."

class Gato(Animal):
    def falar(self):
        return "Miau"

class Cao(Animal):
    def __init__(self, nome, raca):
        super().__init__(nome)      # chama o __init__ da mãe
        self.raca = raca
    def falar(self):
        return "Au"

for a in [Gato("Mimi"), Cao("Rex", "Pug"), Animal("X")]:
    print(a.nome, a.falar())
@
---
## Polimorfismo
O mesmo código funciona com objetos de classes diferentes, desde que tenham o mesmo "contrato" (métodos). No loop acima, ~a.falar()~ chama a versão certa para cada objeto.

~isinstance(obj, Classe)~ verifica se o objeto é daquela classe (ou filha dela).

> 💡 Regra de bolso: herança expressa "é um" (Gato **é um** Animal). Para "tem um", use composição (um objeto guarda outro).
`, [
    Q('Para que serve ~super().__init__(...)~ em uma classe filha?', ['Apagar a classe mãe', 'Executar o construtor da classe mãe', 'Criar um novo módulo', 'Nada'], 1, 'Reaproveita a inicialização da mãe.'),
    PT(r`Crie ~Funcionario(nome, salario)~ com ~bonus()~ retornando 10% do salário, e ~Gerente(Funcionario)~ que sobrescreve ~bonus()~ para 20%.`, 'class Funcionario:\n    pass\n\nclass Gerente(Funcionario):\n    pass\n', r`class Funcionario:
    def __init__(self, nome, salario):
        self.nome = nome
        self.salario = salario

    def bonus(self):
        return self.salario * 0.10

class Gerente(Funcionario):
    def bonus(self):
        return self.salario * 0.20`, 'f = Funcionario("Ana", 1000)\ng = Gerente("Bia", 1000)\nassert abs(f.bonus() - 100) < 1e-9\nassert abs(g.bonus() - 200) < 1e-9\nassert g.nome == "Bia"\nassert isinstance(g, Funcionario)'),
    PT(r`Crie a classe base ~Forma~ com ~area()~ que retorna 0; ~Quadrado(lado)~ e ~Circulo(raio)~ herdam e sobrescrevem ~area()~ (use ~3.14159~ para π).`, 'class Forma:\n    def area(self):\n        return 0\n', r`class Forma:
    def area(self):
        return 0

class Quadrado(Forma):
    def __init__(self, lado):
        self.lado = lado
    def area(self):
        return self.lado ** 2

class Circulo(Forma):
    def __init__(self, raio):
        self.raio = raio
    def area(self):
        return 3.14159 * self.raio ** 2`, 'assert Quadrado(3).area() == 9\nassert abs(Circulo(1).area() - 3.14159) < 1e-9\nassert Forma().area() == 0\nassert sum(f.area() for f in [Quadrado(2), Quadrado(3)]) == 13'),
    PT(r`Crie ~Veiculo(marca)~ e ~Carro(Veiculo)~ que acrescenta ~portas~ no construtor (use ~super().__init__~).`, 'class Veiculo:\n    pass\n\nclass Carro(Veiculo):\n    pass\n', r`class Veiculo:
    def __init__(self, marca):
        self.marca = marca

class Carro(Veiculo):
    def __init__(self, marca, portas):
        super().__init__(marca)
        self.portas = portas`, 'c = Carro("Fiat", 4)\nassert c.marca == "Fiat"\nassert c.portas == 4'),
    PT(r`Crie ~Animal~ com método ~apresentar()~ que retorna ~"<nome> faz <som>"~, onde ~som~ vem de um método ~falar()~; ~Gato~ fala ~"miau"~ e ~Cao~ fala ~"au"~.`, 'class Animal:\n    pass\n', r`class Animal:
    def __init__(self, nome):
        self.nome = nome
    def falar(self):
        return "..."
    def apresentar(self):
        return f"{self.nome} faz {self.falar()}"

class Gato(Animal):
    def falar(self):
        return "miau"

class Cao(Animal):
    def falar(self):
        return "au"`, 'assert Gato("Mimi").apresentar() == "Mimi faz miau"\nassert Cao("Rex").apresentar() == "Rex faz au"\nassert Animal("X").apresentar() == "X faz ..."', 'apresentar() chama self.falar(); cada filha define falar().'),
  ]),

  L('dunder', 'Métodos especiais, @property e dataclass', r`
## Métodos "dunder" (__algo__)
Eles personalizam como seu objeto se comporta com ~print~, ~+~, ~==~, ~len~...

@py
class Ponto:
    def __init__(self, x, y):
        self.x, self.y = x, y
    def __repr__(self):
        return f"Ponto({self.x}, {self.y})"
    def __add__(self, o):
        return Ponto(self.x + o.x, self.y + o.y)
    def __eq__(self, o):
        return (self.x, self.y) == (o.x, o.y)

p = Ponto(1, 2) + Ponto(3, 4)
print(p, p == Ponto(4, 6))
@
---
## @property: atributo com regras
@py
class Termometro:
    def __init__(self, c):
        self._c = c
    @property
    def fahrenheit(self):
        return self._c * 9 / 5 + 32

t = Termometro(100)
print(t.fahrenheit)   # sem parênteses!
@
---
## dataclass: classe sem burocracia
@py
from dataclasses import dataclass

@dataclass
class Produto:
    nome: str
    preco: float
    estoque: int = 0

p = Produto("Caneta", 2.5)
print(p)
print(p == Produto("Caneta", 2.5, 0))
@

Gera ~__init__~, ~__repr__~ e ~__eq__~ automaticamente. Ótimo para representar linhas de dados.
`, [
    Q('Qual método define o texto mostrado por ~print(objeto)~ / ~repr~?', ['__init__', '__repr__ (ou __str__)', '__add__', '__len__'], 1, '__str__/__repr__ controlam a representação em texto.'),
    PT(r`Crie ~Vetor(x, y)~ com ~__add__~ (soma componente a componente) e ~__eq__~.`, 'class Vetor:\n    pass\n', r`class Vetor:
    def __init__(self, x, y):
        self.x, self.y = x, y
    def __add__(self, o):
        return Vetor(self.x + o.x, self.y + o.y)
    def __eq__(self, o):
        return self.x == o.x and self.y == o.y`, 'v = Vetor(1, 2) + Vetor(3, 4)\nassert v == Vetor(4, 6)\nassert not (v == Vetor(0, 0))'),
    PT(r`Crie ~Playlist~ com lista interna ~musicas~, método ~adicionar(m)~ e suporte a ~len(playlist)~ (~__len__~).`, 'class Playlist:\n    pass\n', r`class Playlist:
    def __init__(self):
        self.musicas = []
    def adicionar(self, m):
        self.musicas.append(m)
    def __len__(self):
        return len(self.musicas)`, 'p = Playlist()\nassert len(p) == 0\np.adicionar("a"); p.adicionar("b")\nassert len(p) == 2'),
    PT(r`Crie ~Pessoa(nome)~ com uma ~@property~ chamada ~inicial~ que devolve a primeira letra do nome.`, 'class Pessoa:\n    pass\n', r`class Pessoa:
    def __init__(self, nome):
        self.nome = nome
    @property
    def inicial(self):
        return self.nome[0]`, 'assert Pessoa("Ana").inicial == "A"\nassert Pessoa("bia").inicial == "b"'),
    PT(r`Use ~@dataclass~ para criar ~Cliente~ com ~nome: str~, ~idade: int~ e ~ativo: bool = True~.`, 'from dataclasses import dataclass\n', r`from dataclasses import dataclass

@dataclass
class Cliente:
    nome: str
    idade: int
    ativo: bool = True`, 'c = Cliente("Ana", 30)\nassert c.ativo is True\nassert c == Cliente("Ana", 30, True)\nassert c.nome == "Ana"'),
    PT(r`Crie ~Temperatura(celsius)~ com ~@property~ ~kelvin~ (celsius + 273.15). E ~__lt__~ para comparar duas temperaturas (assim ~sorted~ funciona).`, 'class Temperatura:\n    pass\n', r`class Temperatura:
    def __init__(self, celsius):
        self.celsius = celsius
    @property
    def kelvin(self):
        return self.celsius + 273.15
    def __lt__(self, o):
        return self.celsius < o.celsius`, 't = Temperatura(0)\nassert abs(t.kelvin - 273.15) < 1e-9\nl = sorted([Temperatura(30), Temperatura(-5), Temperatura(10)])\nassert [x.celsius for x in l] == [-5, 10, 30]'),
  ]),
]);
