/* PYTHON — Módulos 1 a 5: do zero até repetição */

M('python', 'p1', '🚀', 'Primeiros passos', 'Seu primeiro programa, comentários, erros e contas', [
  L('print', 'Seu primeiro programa: print()', r`
## Programar é dar instruções
Um programa é uma lista de instruções que o computador executa **uma de cada vez, de cima para baixo**. Python é a linguagem em que vamos escrever essas instruções.

A instrução mais básica mostra algo na tela: ~print()~. O que você quer mostrar vai **dentro dos parênteses**.

@py
print("Olá, mundo!")
@

Toque em ▶ **Executar** acima. Você acabou de rodar Python no seu aparelho!
---
## Texto vs. números
Texto precisa de **aspas** (simples ou duplas, tanto faz). Números não.

@py
print("2 + 3")
print(2 + 3)
@

A primeira linha mostra o texto ~2 + 3~. A segunda **calcula** e mostra ~5~.

> 💡 Cada ~print()~ termina pulando para a linha de baixo.
---
## Vários valores e controle
Separe valores com vírgula: o Python coloca um espaço entre eles. Dois parâmetros úteis: ~sep~ (separador) e ~end~ (o que vem no final, normalmente uma quebra de linha).

@py
print("Python", "é", "fácil")
print("2025", "12", "03", sep="-")
print("Carregando", end="...")
print("pronto")
@
`, [
    Q(r`O que o código ~print("2 + 3")~ mostra na tela?`, ['5', '~2 + 3~', 'Um erro', '~"2 + 3"~ (com aspas)'], 1, 'Tudo dentro de aspas é texto e é mostrado exatamente como está. Sem aspas (~print(2 + 3)~) o Python calcularia 5.'),
    P(r`Faça o programa mostrar exatamente: ~Olá, mundo!~`, '# escreva seu código abaixo\n', r`print("Olá, mundo!")`, 'Use print() com o texto entre aspas.'),
    P(r`Mostre três linhas, uma palavra por linha: ~Python~, ~é~, ~divertido~ (use três ~print~).`, '', r`print("Python")
print("é")
print("divertido")`, 'Cada print mostra uma linha.'),
    P(r`Use o Python como calculadora: mostre o resultado de ~7 * 6~.`, '', r`print(7 * 6)`, 'Sem aspas, o Python calcula.'),
    P(r`Com **um único** ~print~ de três argumentos (~"2025"~, ~"12"~, ~"03"~) e ~sep~, mostre: ~2025-12-03~`, '', r`print("2025", "12", "03", sep="-")`, 'sep="-" define o separador.'),
    P(r`Mostre ~Carregando...pronto~ na **mesma linha**, usando dois ~print~ e o parâmetro ~end~.`, '', r`print("Carregando...", end="")
print("pronto")`, 'No primeiro print use end="" para não pular linha.'),
    Q(r`Qual linha dá **erro** ao rodar?`, ['~print("Oi")~', "~print('Oi')~", '~print("Oi)~', '~print(10)~'], 2, 'As aspas não foram fechadas em ~"Oi)~. Toda abertura de aspas precisa de um fechamento igual.'),
  ]),

  L('erros', 'Comentários e como ler erros', r`
## Comentários
Tudo que vem depois de ~#~ é ignorado pelo Python. Serve para **explicar** o código (para os outros e para você daqui a um mês).

@py
# Isto é um comentário e não faz nada
print("Olá")  # comentário no fim da linha
@
---
## Errar faz parte
Todo programador erra o tempo todo. O importante é **ler a mensagem de erro**: ela diz o tipo do erro e a linha.

- ~SyntaxError~: escrita inválida (aspas ou parêntese faltando, dois-pontos esquecido…)
- ~NameError~: usou um nome que não existe (digitou errado?)
- ~TypeError~: tipos que não combinam (ex.: somar texto com número)

@pyx
print("Olá"
@

Esse código dá ~SyntaxError~: falta fechar o parêntese. No app, a mensagem aparece em vermelho com dicas.

> 💡 Python diferencia MAIÚSCULAS de minúsculas: ~Print~ não é ~print~.
`, [
    Q(r`Qual linha é um **comentário**?`, ['~// teste~', '~# teste~', '~-- teste~', '~/* teste */~'], 1, 'Em Python, comentários começam com ~#~.'),
    P(r`O código abaixo tem um erro de digitação. Corrija para mostrar ~Oi!~`, 'prnt("Oi!")', r`print("Oi!")`, 'A função se chama print.'),
    P(r`Corrija o código para mostrar ~Bom dia~ (falta fechar as aspas).`, 'print("Bom dia)', r`print("Bom dia")`, 'Feche as aspas antes do parêntese.'),
    Q(r`~print(nome)~ sem ter criado a variável ~nome~ gera qual erro?`, ['SyntaxError', 'NameError', 'TypeError', 'ZeroDivisionError'], 1, 'NameError: o nome não existe (ainda).'),
    P(r`Escreva um comentário qualquer na primeira linha e depois um ~print~ que mostre ~Comentários não aparecem~.`, '', r`# isto é um comentário
print("Comentários não aparecem")`, 'Comentário começa com #.'),
    Q(r`O que este código mostra?
@pyx
print("A")  # print("B")
@`, ['A', 'B', 'A e B', 'Erro'], 0, 'Tudo depois do ~#~ é comentário, então só o primeiro print executa.'),
  ]),

  L('operadores', 'Calculadora: operadores matemáticos', r`
## As operações
@py
print(7 + 2)    # soma
print(7 - 2)    # subtração
print(7 * 2)    # multiplicação
print(7 / 2)    # divisão (sempre dá decimal)
print(7 // 2)   # divisão inteira
print(7 % 2)    # resto da divisão
print(7 ** 2)   # potência
@

~//~ e ~%~ são muito usados: quociente e resto. Ex.: 17 // 5 = 3 e 17 % 5 = 2 (pois 5×3+2 = 17).
---
## Ordem das operações
Como na matemática: primeiro ~**~, depois ~* / // %~, depois ~+ -~. Use **parênteses** para mandar na ordem.

@py
print(2 + 3 * 4)
print((2 + 3) * 4)
@

> 💡 Números com ponto são decimais: ~3.5~ (usa ponto, não vírgula!).
`, [
    Q('Quanto vale ~7 // 2~?', ['3.5', '3', '4', '1'], 1, 'Divisão inteira descarta a parte decimal: 3.'),
    Q('Quanto vale ~17 % 5~?', ['3', '2', '3.4', '12'], 1, '17 = 5×3 + 2, então o resto é 2.'),
    Q('Quanto vale ~2 + 3 * 4~?', ['20', '14', '24', '9'], 1, 'A multiplicação vem antes: 3×4 = 12, +2 = 14.'),
    P(r`Mostre o resultado de 2 elevado a 10.`, '', r`print(2 ** 10)`, 'A potência usa o operador ~**~.'),
    P(r`Um retângulo tem base 8 e altura 5. Mostre sua **área**.`, '', r`print(8 * 5)`),
    P(r`Mostre em duas linhas o quociente e o resto da divisão de 17 por 5 (primeiro o quociente).`, '', r`print(17 // 5)
print(17 % 5)`, 'Use // e %.'),
    P(r`Mostre a média de 8, 6 e 10. Use parênteses!`, '', r`print((8 + 6 + 10) / 3)`, 'Some primeiro (com parênteses) e divida por 3.'),
    P(r`Converta 30 °C para Fahrenheit com a fórmula ~C * 9 / 5 + 32~ e mostre o resultado.`, '', r`print(30 * 9 / 5 + 32)`),
  ]),
]);

M('python', 'p2', '📦', 'Variáveis e tipos', 'Guardar dados, tipos básicos, conversões e entrada de dados', [
  L('variaveis', 'Variáveis: guardando valores', r`
## Uma variável é uma caixa com nome
Você guarda um valor com ~=~ e depois usa o nome para recuperá-lo.

@py
idade = 25
nome = "Ana"
print(nome)
print(idade + 1)
@

O ~=~ aqui **não é igualdade**: significa "guarde o valor da direita no nome da esquerda".
---
## Mudando valores
Uma variável pode ser **reatribuída**. Atalhos como ~+=~ ajudam a atualizar.

@py
pontos = 10
pontos = pontos + 5
pontos += 5      # igual a pontos = pontos + 5
print(pontos)
a, b = 1, 2      # duas de uma vez
a, b = b, a      # troca os valores!
print(a, b)
@
---
## Regras de nomes
- Só letras, números e ~_~; **não** pode começar com número
- Nada de espaços; maiúsculas importam (~Nome~ ≠ ~nome~)
- Convenção: ~minusculas_com_underscore~, nomes que explicam (~preco_total~, não ~x~)
`, [
    Q('Qual é um nome de variável **válido**?', ['2nome', 'meu nome', 'meu_nome', 'meu-nome'], 2, 'Não pode começar com número, ter espaços nem hífen. O ~_~ é permitido.'),
    P(r`Crie a variável ~idade~ com valor 25 e mostre-a com ~print~.`, '', r`idade = 25
print(idade)`),
    P(r`Depois de ~x = 10~ e ~x = x + 5~, mostre ~x~.`, 'x = 10\n', r`x = 10
x = x + 5
print(x)`),
    P(r`Troque os valores de ~a~ e ~b~ e mostre ~a~ e depois ~b~ em linhas separadas.`, 'a = 1\nb = 2\n', r`a = 1
b = 2
a, b = b, a
print(a)
print(b)`, 'a, b = b, a'),
    P(r`~preco = 20~ e ~qtd = 3~. Mostre o total (preço × quantidade) usando as variáveis.`, 'preco = 20\nqtd = 3\n', r`preco = 20
qtd = 3
print(preco * qtd)`),
    P(r`Comece com ~contador = 0~. Some 1 duas vezes usando ~+=~ e depois multiplique por 10 usando ~*=~. Mostre o valor final.`, 'contador = 0\n', r`contador = 0
contador += 1
contador += 1
contador *= 10
print(contador)`, '(0+1+1)*10 = 20'),
    Q(r`Depois de ~a = 5~, ~b = a~ e ~a = 99~, quanto vale ~b~?`, ['99', '5', '104', 'Erro'], 1, '~b = a~ copia o valor naquele momento (5). Mudar ~a~ depois não altera ~b~.'),
  ]),

  L('tipos', 'Tipos de dados e conversão', r`
## Os tipos básicos
Todo valor tem um **tipo**. Use ~type()~ para descobrir.

@py
print(type(42))        # int  - inteiro
print(type(3.14))      # float - decimal
print(type("Oi"))      # str  - texto
print(type(True))      # bool - verdadeiro/falso
@

~True~ e ~False~ (com inicial maiúscula!) são os valores booleanos.
---
## Convertendo entre tipos
@py
print(int("7") + 3)      # texto -> inteiro
print(float("2.5") * 2)  # texto -> decimal
print(str(10) + " anos") # número -> texto
print(int(3.99))         # corta: 3
print(round(3.14159, 2)) # arredonda: 3.14
@

Sem converter, o Python não mistura texto com número: ~"5" + 5~ dá ~TypeError~. Mas ~"5" + "5"~ vale ~"55"~ (junta textos).
---
## Cuidado com decimais
Computadores guardam decimais de forma aproximada:

@py
print(0.1 + 0.2)
print(round(0.1 + 0.2, 2))
@

Por isso usamos ~round()~ para apresentar resultados.
`, [
    Q('Qual é o tipo de ~3.0~?', ['int', 'float', 'str', 'bool'], 1, 'Tem ponto decimal, então é float, mesmo que a parte decimal seja zero.'),
    Q('O que ~"5" + "5"~ resulta?', ['10', '"55"', 'Erro', '25'], 1, 'Entre textos, + junta (concatena): "55".'),
    Q('Quanto vale ~bool(0)~?', ['True', 'False', '0', 'Erro'], 1, 'O zero (e textos/listas vazios) viram False; o resto vira True.'),
    P(r`Mostre o **tipo** do valor ~42~ (use ~type~).`, '', r`print(type(42))`),
    P(r`Converta os textos ~"10"~ e ~"20"~ para inteiros e mostre a soma.`, '', r`print(int("10") + int("20"))`),
    P(r`Mostre ~3.14159~ arredondado para 2 casas.`, '', r`print(round(3.14159, 2))`),
    P(r`Mostre ~0.1 + 0.2~ arredondado a 2 casas (resultado: ~0.3~).`, '', r`print(round(0.1 + 0.2, 2))`),
    P(r`Mostre o texto ~Tenho 30 anos~ juntando ~"Tenho "~, o número 30 convertido com ~str()~ e ~" anos"~.`, '', r`print("Tenho " + str(30) + " anos")`, 'str(30) vira "30".'),
    Q('Quanto vale ~10 / 2~?', ['5', '5.0', '2', 'Erro'], 1, 'A divisão normal (/) SEMPRE devolve float: 5.0.'),
  ]),

  L('entrada', 'Entrada de dados com input()', r`
## Perguntando ao usuário
~input()~ pausa o programa, espera o usuário digitar e devolve **sempre um texto (str)**.

@pyx
nome = input("Qual é o seu nome? ")
print("Olá,", nome)
@

Se precisar de número, converta:

@pyx
idade = int(input("Idade: "))
print("Ano que vem:", idade + 1)
@

> 💡 Neste app, os exercícios com input() já recebem as respostas automaticamente. Na **Prática livre** há uma caixa para digitar as entradas.
---
## f-strings: textos com valores
Coloque ~f~ antes das aspas e use ~{}~ para inserir variáveis:

@py
nome = "Ana"
idade = 25
print(f"{nome} tem {idade} anos")
print(f"Daqui a 5 anos: {idade + 5}")
@

Muito mais limpo que juntar com ~+~ e ~str()~.
`, [
    P(r`Leia o nome com ~input()~ e mostre ~Olá, <nome>!~ (ex.: ~Olá, Ana!~). O sistema digita **Ana**.`, 'nome = input()\n', r`nome = input()
print(f"Olá, {nome}!")`, 'Use f"Olá, {nome}!"', 'Ana\n'),
    P(r`Leia um número inteiro e mostre o **dobro** dele. O sistema digita **21**.`, '', r`n = int(input())
print(n * 2)`, 'int(input()) converte o texto em número.', '21\n'),
    P(r`Leia dois números (um por linha) e mostre a soma. O sistema digita **8** e **5**.`, '', r`a = int(input())
b = int(input())
print(a + b)`, '', '8\n5\n'),
    P(r`Leia o ano de nascimento (**2000**) e mostre a idade aproximada em 2025 (~2025 - ano~).`, '', r`ano = int(input())
print(2025 - ano)`, '', '2000\n'),
    P(r`Com ~nome = "Bia"~ e ~nota = 9.5~, use uma f-string para mostrar ~Bia tirou 9.5~.`, 'nome = "Bia"\nnota = 9.5\n', r`nome = "Bia"
nota = 9.5
print(f"{nome} tirou {nota}")`),
    P(r`Leia o preço (**50**) e a quantidade (**4**) e mostre ~Total: 200~.`, '', r`preco = int(input())
qtd = int(input())
print(f"Total: {preco * qtd}")`, 'Dentro das chaves você pode fazer contas.', '50\n4\n'),
    Q('Qual é o tipo do valor devolvido por ~input()~?', ['int', 'float', 'str', 'Depende do que for digitado'], 2, 'Sempre str. Você é quem converte com int() ou float().'),
  ]),
]);

M('python', 'p3', '🔤', 'Textos (strings)', 'Fatiar, transformar e formatar texto', [
  L('basico', 'Strings: criando e combinando', r`
## Criando textos
@py
a = "Python"
b = 'também funciona'
c = """Texto de
várias linhas"""
print(a, b)
print(c)
@

Para usar aspas dentro, alterne os tipos: ~"It's ok"~. Use ~\n~ para quebra de linha e ~\t~ para tabulação.
---
## Operações
@py
print("Py" + "thon")     # junta
print("ha" * 3)          # repete
print(len("Python"))     # tamanho: 6
print("-" * 20)          # linha decorativa
print("Linha 1\nLinha 2")
@
`, [
    Q('O que ~"ha" * 3~ resulta?', ['"hahaha"', '"ha3"', 'Erro', '"ha ha ha"'], 0, 'Multiplicar texto por inteiro repete o texto.'),
    P(r`Mostre o tamanho (número de caracteres) de ~"Python"~.`, '', r`print(len("Python"))`),
    P(r`Mostre uma linha com 30 hífens (~-~) usando multiplicação.`, '', r`print("-" * 30)`),
    P(r`Junte ~"Data"~ e ~"Science"~ com um espaço no meio e mostre.`, '', r`print("Data" + " " + "Science")`),
    P(r`Mostre em **um único print** duas linhas: ~Linha 1~ e ~Linha 2~ (use ~\n~).`, '', r`print("Linha 1\nLinha 2")`),
    P(r`Mostre ~Ele disse: "oi"~ (com as aspas duplas no resultado).`, '', r`print('Ele disse: "oi"')`, 'Use aspas simples por fora.'),
    Q('Quanto vale ~len("a b")~?', ['2', '3', '1', 'Erro'], 1, 'O espaço também é um caractere: "a", " ", "b".'),
  ]),

  L('indices', 'Índices e fatias', r`
## Cada letra tem uma posição
A contagem começa em **0**. Índices negativos contam de trás para frente.

@py
s = "PYTHON"
print(s[0])    # P
print(s[2])    # T
print(s[-1])   # N (último)
print(s[-2])   # O
@

@out
 P  Y  T  H  O  N
 0  1  2  3  4  5
-6 -5 -4 -3 -2 -1
@
---
## Fatias [início:fim]
O fim **não** entra. Dá para omitir início ou fim, e usar um passo.

@py
s = "PYTHON"
print(s[0:2])    # PY
print(s[:3])     # PYT
print(s[3:])     # HON
print(s[::2])    # PTO (pula de 2 em 2)
print(s[::-1])   # NOHTYP (invertido!)
@

> ⚠️ Strings são **imutáveis**: ~s[0] = "X"~ dá erro. Para "alterar" você cria outra string.
`, [
    Q('Com ~s = "PYTHON"~, o que é ~s[1]~?', ['P', 'Y', 'T', 'Erro'], 1, 'O índice 0 é o P, então 1 é o Y.'),
    Q('Com ~s = "PYTHON"~, o que é ~s[1:4]~?', ['YTH', 'YTHO', 'PYTH', 'THO'], 0, 'Do índice 1 até o 3 (o 4 não entra): Y, T, H.'),
    P(r`Com ~s = "PYTHON"~, mostre a **primeira** e a **última** letra, em linhas separadas.`, 's = "PYTHON"\n', r`s = "PYTHON"
print(s[0])
print(s[-1])`),
    P(r`Mostre as 3 primeiras letras de ~"programacao"~ usando fatia.`, '', r`print("programacao"[:3])`),
    P(r`Mostre ~"programacao"~ **invertida** usando fatia.`, '', r`print("programacao"[::-1])`, '[::-1]'),
    P(r`Mostre só as letras nas posições pares (0, 2, 4...) de ~"abcdefgh"~.`, '', r`print("abcdefgh"[::2])`),
    P(r`Leia uma palavra (**radar**) e mostre ~True~ se ela é igual à sua inversa (palíndromo), senão ~False~.`, '', r`p = input()
print(p == p[::-1])`, 'Compare p com p[::-1].', 'radar\n'),
  ]),

  L('metodos', 'Métodos de texto', r`
## Métodos: ações do próprio texto
Escrevemos ~texto.metodo()~. Eles **devolvem um novo texto** (o original não muda).

@py
t = "  Olá, Mundo  "
print(t.upper())       # MAIÚSCULAS
print(t.lower())       # minúsculas
print(t.strip())       # tira espaços das pontas
print(t.replace("Mundo", "Python"))
print("python".capitalize())   # Python
print("ana maria".title())     # Ana Maria
@
---
## Buscar e dividir
@py
frase = "banana"
print(frase.count("a"))        # 3
print(frase.find("n"))         # 2 (posição; -1 se não achar)
print(frase.startswith("ba"))  # True
print("a,b,c".split(","))      # ['a', 'b', 'c']
print("-".join(["a", "b"]))    # a-b
print("42".isdigit())          # True
@

~split~ quebra um texto em uma **lista**; ~join~ faz o caminho inverso.
`, [
    Q('O que ~"banana".count("a")~ devolve?', ['2', '3', '6', '1'], 1, 'Há três letras "a" em banana.'),
    Q('Depois de ~t = "oi"~ e ~t.upper()~ (sem guardar), quanto vale ~t~?', ['"OI"', '"oi"', 'Erro', 'None'], 1, 'Strings são imutáveis: o método devolveu "OI", mas ~t~ não mudou.'),
    P(r`Mostre ~"python"~ em MAIÚSCULAS.`, '', r`print("python".upper())`),
    P(r`Limpe os espaços das pontas de ~"   oi   "~ e mostre com colchetes: ~[oi]~.`, '', r`print("[" + "   oi   ".strip() + "]")`),
    P(r`Troque ~"gato"~ por ~"cachorro"~ em ~"Eu tenho um gato"~ e mostre.`, '', r`print("Eu tenho um gato".replace("gato", "cachorro"))`),
    P(r`Quebre ~"maçã,uva,pera"~ nas vírgulas e mostre a lista.`, '', r`print("maçã,uva,pera".split(","))`),
    P(r`Junte ~["2025", "12", "03"]~ com barras e mostre ~2025/12/03~.`, '', r`print("/".join(["2025", "12", "03"]))`),
    P(r`Leia uma frase (**Eu amo Python**) e mostre quantas **palavras** ela tem (~split~ + ~len~).`, '', r`frase = input()
print(len(frase.split()))`, 'split() sem argumento separa por espaços.', 'Eu amo Python\n'),
    P(r`Leia um e-mail (**  Ana@Email.COM  **) e mostre-o limpo e em minúsculas.`, '', r`e = input()
print(e.strip().lower())`, 'Métodos podem ser encadeados.', '  Ana@Email.COM  \n'),
  ]),

  L('formatacao', 'f-strings e formatação', r`
## Formatando números
Dentro das chaves, depois de ~:~, vai o formato:

@py
preco = 1234.5
print(f"{preco:.2f}")     # 2 casas decimais -> 1234.50
print(f"{preco:,.2f}")    # com milhar -> 1,234.50
print(f"{0.256:.1%}")     # porcentagem -> 25.6%
print(f"{7:03d}")         # zeros à esquerda -> 007
@
---
## Alinhando em colunas
@py
print(f"{'Item':<10}|{'Preço':>8}")
print(f"{'Caneta':<10}|{2.5:>8.2f}")
print(f"{'Caderno':<10}|{15:>8.2f}")
print(f"{'FIM':^20}")
@

~<~ esquerda, ~>~ direita, ~^~ centro, e o número é a largura.
`, [
    Q(r`O que ~f"{3.14159:.2f}"~ produz?`, ['3.14159', '3.14', '3.1', '3'], 1, '.2f = duas casas decimais.'),
    P(r`~valor = 9.5~. Mostre ~R$ 9.50~ usando f-string com 2 casas.`, 'valor = 9.5\n', r`valor = 9.5
print(f"R$ {valor:.2f}")`),
    P(r`Mostre 0.256 como porcentagem com 1 casa: ~25.6%~.`, '', r`print(f"{0.256:.1%}")`),
    P(r`Mostre o número 7 com 3 dígitos, preenchendo com zeros: ~007~.`, '', r`print(f"{7:03d}")`),
    P(r`Mostre ~1,234,567~ a partir de ~1234567~ (separador de milhar).`, '', r`print(f"{1234567:,}")`),
    P(r`Mostre uma tabelinha de 2 linhas: nome alinhado à esquerda em 8 espaços, depois ~|~, depois a nota alinhada à direita em 5 espaços, com 1 casa. Linhas: ~Ana~ 9.5 e ~Bruno~ 7.25.`, '', r`print(f"{'Ana':<8}|{9.5:>5.1f}")
print(f"{'Bruno':<8}|{7.25:>5.1f}")`, "Dentro de f-string com aspas duplas, use aspas simples nos textos internos."),
    P(r`Calcule o IMC de 70 kg e 1.75 m (~peso / altura ** 2~) e mostre ~IMC: 22.86~ (2 casas).`, '', r`print(f"IMC: {70 / 1.75 ** 2:.2f}")`),
  ]),
]);

M('python', 'p4', '🔀', 'Decisões (if)', 'Comparações, lógica booleana e tomada de decisão', [
  L('comparacao', 'Comparações e lógica booleana', r`
## Perguntas com resposta Sim/Não
Comparações devolvem ~True~ ou ~False~:

@py
print(5 > 3)      # maior
print(5 < 3)      # menor
print(5 >= 5)     # maior ou igual
print(5 == 5)     # IGUAL (dois sinais!)
print(5 != 3)     # diferente
print("a" == "A") # False (maiúscula importa)
@

> ⚠️ ~=~ guarda valor; ~==~ compara. Confundir os dois é o erro nº 1 de iniciantes.
---
## and, or, not
Combine condições:

@py
idade = 20
print(idade >= 18 and idade < 65)   # as DUAS verdadeiras
print(idade < 12 or idade > 60)     # PELO MENOS UMA
print(not idade > 18)               # inverte
print(1 < idade < 30)               # encadeamento!
@

~and~ só é True se **ambos** forem; ~or~ é True se **algum** for.
`, [
    Q('Quanto vale ~10 == 10.0~?', ['True', 'False', 'Erro', 'None'], 0, 'Para o Python, 10 e 10.0 têm o mesmo valor.'),
    Q('Quanto vale ~True and False~?', ['True', 'False', 'Erro', 'None'], 1, 'O and exige que os dois sejam verdadeiros.'),
    Q('Quanto vale ~not (3 > 5)~?', ['True', 'False', '3', 'Erro'], 0, '3 > 5 é False; not inverte para True.'),
    P(r`Mostre se 7 é maior que 5 e se 7 é igual a 8, em linhas separadas.`, '', r`print(7 > 5)
print(7 == 8)`),
    P(r`Com ~idade = 17~, mostre se a pessoa é **maior de idade** (~idade >= 18~).`, 'idade = 17\n', r`idade = 17
print(idade >= 18)`),
    P(r`Com ~n = 15~, mostre se ~n~ está entre 10 e 20 (inclusive) usando ~and~.`, 'n = 15\n', r`n = 15
print(n >= 10 and n <= 20)`),
    P(r`Com ~dia = "sábado"~, mostre se é fim de semana (~"sábado"~ **ou** ~"domingo"~).`, 'dia = "sábado"\n', r`dia = "sábado"
print(dia == "sábado" or dia == "domingo")`),
    P(r`Mostre se o número **13** é par (~% 2 == 0~).`, '', r`print(13 % 2 == 0)`),
  ]),

  L('if', 'if, elif e else', r`
## Executar só se...
O bloco indentado (4 espaços) só roda quando a condição é verdadeira. Não esqueça os **dois-pontos**.

@py
idade = 20
if idade >= 18:
    print("Pode entrar")
else:
    print("Não pode entrar")
print("Fim")   # sem indentação: roda sempre
@
---
## Vários caminhos: elif
O Python testa de cima para baixo e executa o **primeiro** bloco verdadeiro.

@py
nota = 7.5
if nota >= 9:
    print("A")
elif nota >= 7:
    print("B")
elif nota >= 5:
    print("C")
else:
    print("Reprovado")
@

> 💡 A indentação **é** a sintaxe do Python: ela define o que pertence ao bloco.
`, [
    Q(r`Com ~x = 5~, o que o código abaixo mostra?
@pyx
if x > 3:
    print("A")
elif x > 1:
    print("B")
@`, ['A', 'B', 'A e B', 'Nada'], 0, 'O primeiro bloco verdadeiro roda e os demais elif/else são ignorados.'),
    P(r`Leia a idade (**20**). Se for ≥ 18 mostre ~Maior de idade~, senão ~Menor de idade~.`, '', r`idade = int(input())
if idade >= 18:
    print("Maior de idade")
else:
    print("Menor de idade")`, 'Lembre dos dois-pontos e da indentação.', '20\n'),
    P(r`Leia um número (**-4**) e mostre ~positivo~, ~negativo~ ou ~zero~.`, '', r`n = int(input())
if n > 0:
    print("positivo")
elif n < 0:
    print("negativo")
else:
    print("zero")`, '', '-4\n'),
    P(r`Leia um número (**7**) e mostre ~par~ ou ~ímpar~.`, '', r`n = int(input())
if n % 2 == 0:
    print("par")
else:
    print("ímpar")`, '', '7\n'),
    P(r`Leia a nota (**6.5**). ≥ 7 → ~Aprovado~; entre 5 e 7 → ~Recuperação~; abaixo de 5 → ~Reprovado~.`, '', r`nota = float(input())
if nota >= 7:
    print("Aprovado")
elif nota >= 5:
    print("Recuperação")
else:
    print("Reprovado")`, '', '6.5\n'),
    P(r`Leia o total da compra (**250**). Acima de 200 há 10% de desconto. Mostre o valor final (use ~total * 0.9~ quando houver desconto).`, '', r`total = float(input())
if total > 200:
    total = total * 0.9
print(total)`, '', '250\n'),
    P(r`Leia o ano (**2024**) e diga se é bissexto: divisível por 4 e (não divisível por 100 ou divisível por 400). Mostre ~True~ ou ~False~.`, '', r`ano = int(input())
print(ano % 4 == 0 and (ano % 100 != 0 or ano % 400 == 0))`, '', '2024\n'),
  ]),

  L('avancado-if', 'if aninhado, in e operador ternário', r`
## Testar pertencimento: in
@py
print("a" in "banana")          # True
print(3 in [1, 2, 3])           # True
print("x" not in "banana")      # True

vogais = "aeiou"
letra = "e"
if letra in vogais:
    print("vogal")
@
---
## Valores "verdadeiros" e "falsos"
Em um ~if~, valores vazios ou zero contam como False: ~0~, ~""~, ~[]~, ~None~. O resto é True.

@py
nome = ""
if not nome:
    print("Nome vazio!")
@
---
## Ternário e match
Uma linha só para escolhas simples, e ~match~ para muitos casos fixos:

@py
idade = 20
status = "adulto" if idade >= 18 else "menor"
print(status)

cmd = "sair"
match cmd:
    case "entrar":
        print("Entrando...")
    case "sair" | "fechar":
        print("Saindo...")
    case _:
        print("Comando inválido")
@
`, [
    Q('Quanto vale ~"th" in "python"~?', ['True', 'False', 'Erro', '2'], 0, '"th" aparece em py-th-on.'),
    Q('Qual destes valores é considerado **False** em um ~if~?', ['"0"', '[0]', '""', '" "'], 2, 'Somente o texto vazio. "0" e " " têm conteúdo.'),
    P(r`Leia uma letra (**a**) e mostre ~vogal~ se estiver em ~"aeiou"~, senão ~consoante~.`, '', r`l = input()
print("vogal" if l in "aeiou" else "consoante")`, 'Use in com ternário ou if/else.', 'a\n'),
    P(r`Com ~n = 7~, use o **ternário** para guardar ~"par"~ ou ~"ímpar"~ na variável ~tipo~ e mostre.`, 'n = 7\n', r`n = 7
tipo = "par" if n % 2 == 0 else "ímpar"
print(tipo)`),
    P(r`Leia o dia da semana (**3**, onde 1=segunda … 7=domingo) e, usando ~match~, mostre ~Fim de semana~ para 6 e 7, ~Dia útil~ para 1 a 5 e ~Inválido~ para o resto.`, '', r`d = int(input())
match d:
    case 6 | 7:
        print("Fim de semana")
    case 1 | 2 | 3 | 4 | 5:
        print("Dia útil")
    case _:
        print("Inválido")`, 'case 6 | 7:', '3\n'),
    P(r`Leia a senha (**abc**). Se tiver menos de 6 caracteres mostre ~Curta~; senão mostre ~OK~.`, '', r`s = input()
if len(s) < 6:
    print("Curta")
else:
    print("OK")`, '', 'abc\n'),
    P(r`Leia idade (**70**) e se é membro (**sim**). Mostre ~Entrada grátis~ se idade ≥ 65 **ou** for membro; senão ~Pague~.`, '', r`idade = int(input())
membro = input() == "sim"
if idade >= 65 or membro:
    print("Entrada grátis")
else:
    print("Pague")`, 'input() == "sim" já dá um booleano.', '70\nsim\n'),
  ]),
]);

M('python', 'p5', '🔁', 'Repetição (laços)', 'while, for, range e padrões clássicos de lógica', [
  L('while', 'while: repetir enquanto', r`
## Repetindo com while
Enquanto a condição for verdadeira, o bloco se repete.

@py
n = 1
while n <= 3:
    print("Volta", n)
    n += 1
print("fim")
@

> ⚠️ Se a condição nunca ficar falsa, o programa roda **para sempre** (loop infinito). Sempre atualize a variável dentro do laço!
---
## Padrões úteis
**Acumulador** (somar) e **contador**:

@py
soma = 0
n = 1
while n <= 5:
    soma += n
    n += 1
print(soma)   # 15
@

**Parar com break** quando algo acontece:

@py
n = 0
while True:
    n += 1
    if n * n > 50:
        break
print(n)
@
`, [
    Q(r`Quantas vezes ~"oi"~ é mostrado?
@pyx
i = 0
while i < 3:
    print("oi")
    i += 1
@`, ['2', '3', '4', 'Infinitas'], 1, 'i vale 0, 1, 2 (três voltas) e para quando i chega a 3.'),
    P(r`Mostre os números de 1 a 5, um por linha, com ~while~.`, '', r`n = 1
while n <= 5:
    print(n)
    n += 1`),
    P(r`Mostre a contagem regressiva de 5 até 1 e depois ~Fogo!~.`, '', r`n = 5
while n >= 1:
    print(n)
    n -= 1
print("Fogo!")`),
    P(r`Some os números de 1 a 100 com um laço e mostre o total (5050).`, '', r`soma = 0
n = 1
while n <= 100:
    soma += n
    n += 1
print(soma)`),
    P(r`Mostre os números pares de 2 a 20, um por linha.`, '', r`n = 2
while n <= 20:
    print(n)
    n += 2`),
    P(r`Dobre o valor 1 repetidamente até passar de 1000 e mostre o primeiro valor acima de 1000.`, '', r`v = 1
while v <= 1000:
    v *= 2
print(v)`, '1,2,4,...,1024'),
    P(r`O sistema digita as senhas **1111**, **abcd**, **segredo**. Leia senhas até acertar ~segredo~ e então mostre ~Acesso liberado~.`, '', r`senha = input()
while senha != "segredo":
    senha = input()
print("Acesso liberado")`, 'Leia antes do while e de novo dentro dele.', '1111\nabcd\nsegredo\n'),
  ]),

  L('for', 'for e range()', r`
## for: percorrer
O ~for~ percorre cada item de uma sequência (texto, lista…):

@py
for letra in "abc":
    print(letra)

for fruta in ["maçã", "uva"]:
    print("Eu gosto de", fruta)
@
---
## range(): sequências de números
@py
for i in range(5):          # 0,1,2,3,4
    print(i, end=" ")
print()
for i in range(1, 6):       # 1..5
    print(i, end=" ")
print()
for i in range(10, 0, -3):  # 10,7,4,1
    print(i, end=" ")
@

~range(início, fim, passo)~: o fim **não** entra. Prefira ~for~ quando sabe quantas voltas; ~while~ quando depende de uma condição.
`, [
    Q('O que ~list(range(2, 8, 2))~ gera?', ['[2, 4, 6, 8]', '[2, 4, 6]', '[2, 3, 4, 5, 6, 7]', '[2, 8]'], 1, 'Começa em 2, vai de 2 em 2 e para antes de 8.'),
    P(r`Mostre os números de 1 a 10, um por linha, com ~for~.`, '', r`for i in range(1, 11):
    print(i)`),
    P(r`Mostre a **tabuada do 7** (de 1 a 10) no formato ~7 x 1 = 7~.`, '', r`for i in range(1, 11):
    print(f"7 x {i} = {7 * i}")`),
    P(r`Some os números de 1 a 100 com ~for~ e mostre.`, '', r`soma = 0
for i in range(1, 101):
    soma += i
print(soma)`),
    P(r`Mostre cada letra de ~"Python"~ em MAIÚSCULA, uma por linha.`, '', r`for l in "Python":
    print(l.upper())`),
    P(r`Mostre a contagem regressiva de 10 a 1 com ~range~ e passo negativo.`, '', r`for i in range(10, 0, -1):
    print(i)`),
    P(r`Mostre os quadrados dos números de 1 a 5 em uma só linha separados por espaço (~1 4 9 16 25~). Dica: ~end=" "~.`, '', r`for i in range(1, 6):
    print(i ** 2, end=" ")
print()`, 'Use end=" " e um print() vazio ao final.'),
    P(r`Leia **5** e mostre o fatorial (5! = 5·4·3·2·1).`, '', r`n = int(input())
f = 1
for i in range(2, n + 1):
    f *= i
print(f)`, 'Acumule uma multiplicação começando de 1.', '5\n'),
  ]),

  L('controle', 'break, continue e laços aninhados', r`
## break e continue
- ~break~: sai do laço imediatamente
- ~continue~: pula para a próxima volta

@py
for n in range(1, 10):
    if n % 2 == 0:
        continue      # pula os pares
    if n > 7:
        break         # para tudo
    print(n)
@
---
## Laços dentro de laços
O laço de dentro roda **completo** a cada volta do de fora.

@py
for linha in range(1, 4):
    for col in range(1, 4):
        print(linha * col, end="\t")
    print()
@

Também existe ~else~ em laços: roda se o laço terminou **sem** ~break~.

@py
for n in range(2, 6):
    if n == 9:
        break
else:
    print("não achou o 9")
@
`, [
    Q(r`Quais números são mostrados?
@pyx
for n in range(1, 6):
    if n == 3:
        continue
    print(n)
@`, ['1 2', '1 2 4 5', '3', '1 2 3 4 5'], 1, 'continue pula só o 3.'),
    P(r`Mostre os números de 1 a 20 que são **múltiplos de 3**, um por linha (use ~continue~ ou ~if~).`, '', r`for n in range(1, 21):
    if n % 3 == 0:
        print(n)`),
    P(r`Percorra 1..100 e mostre o **primeiro** número divisível por 7 e por 11 ao mesmo tempo. Use ~break~.`, '', r`for n in range(1, 101):
    if n % 7 == 0 and n % 11 == 0:
        print(n)
        break`),
    P(r`Desenhe um triângulo de 4 linhas com asteriscos: 1, 2, 3 e 4 asteriscos.`, '', r`for i in range(1, 5):
    print("*" * i)`, '"*" * i'),
    P(r`Mostre a tabuada de multiplicação de 1 a 3 em forma de grade (cada linha com os produtos separados por espaço): ~1 2 3~ / ~2 4 6~ / ~3 6 9~.`, '', r`for i in range(1, 4):
    for j in range(1, 4):
        print(i * j, end=" ")
    print()`),
    P(r`Conte quantas vezes a letra ~a~ aparece em ~"abacaxi"~ usando um laço (sem usar ~count~).`, '', r`n = 0
for l in "abacaxi":
    if l == "a":
        n += 1
print(n)`),
    P(r`Leia um número (**29**) e mostre ~primo~ ou ~não primo~. Teste divisores de 2 até n-1.`, '', r`n = int(input())
primo = n > 1
for d in range(2, n):
    if n % d == 0:
        primo = False
        break
print("primo" if primo else "não primo")`, 'Comece supondo que é primo e vire False se achar um divisor.', '29\n'),
  ]),

  L('logica', 'Treino de lógica: padrões clássicos', r`
## Os 5 padrões que resolvem 90% dos problemas
1. **Acumulador**: ~soma += x~
2. **Contador**: ~cont += 1~ quando uma condição acontece
3. **Máximo/mínimo**: guarde o melhor visto até agora
4. **Flag**: variável booleana que muda ao achar algo
5. **Construir resultado**: ir montando um texto/lista

@py
numeros = [4, 9, 2, 7]
maior = numeros[0]
for n in numeros:
    if n > maior:
        maior = n
print(maior)
@
---
## Como atacar um problema
1. Entenda a entrada e a saída esperada
2. Resolva **à mão** com um exemplo pequeno
3. Escreva em português os passos
4. Traduza para código e teste com casos simples

Agora é treinar. Cada exercício aqui é um clássico de entrevistas e provas.
`, [
    P(r`**FizzBuzz** de 1 a 15: múltiplos de 3 → ~Fizz~; de 5 → ~Buzz~; de ambos → ~FizzBuzz~; senão o número. Um por linha.`, '', r`for i in range(1, 16):
    if i % 15 == 0:
        print("FizzBuzz")
    elif i % 3 == 0:
        print("Fizz")
    elif i % 5 == 0:
        print("Buzz")
    else:
        print(i)`, 'Teste o múltiplo de 15 primeiro.'),
    P(r`Mostre os 10 primeiros números da sequência de **Fibonacci** (0 1 1 2 3 5 …) em uma linha separados por espaço.`, '', r`a, b = 0, 1
for _ in range(10):
    print(a, end=" ")
    a, b = b, a + b
print()`, 'a, b = b, a + b'),
    P(r`Leia **4872** e mostre a soma de seus dígitos (4+8+7+2 = 21). Dica: ~% 10~ pega o último dígito e ~// 10~ remove.`, '', r`n = int(input())
s = 0
while n > 0:
    s += n % 10
    n //= 10
print(s)`, '', '4872\n'),
    P(r`Dada a lista ~[4, 9, 2, 7]~, mostre o **menor** valor sem usar ~min()~.`, 'numeros = [4, 9, 2, 7]\n', r`numeros = [4, 9, 2, 7]
menor = numeros[0]
for n in numeros:
    if n < menor:
        menor = n
print(menor)`),
    P(r`Mostre quantas vogais existem em ~"programacao em python"~.`, '', r`c = 0
for l in "programacao em python":
    if l in "aeiou":
        c += 1
print(c)`),
    P(r`Mostre todos os **divisores** de 36, em uma linha separados por espaço.`, '', r`for d in range(1, 37):
    if 36 % d == 0:
        print(d, end=" ")
print()`),
    P(r`Mostre os números primos até 30 em uma linha (~2 3 5 7 ...~).`, '', r`for n in range(2, 31):
    primo = True
    for d in range(2, n):
        if n % d == 0:
            primo = False
            break
    if primo:
        print(n, end=" ")
print()`, 'Laço dentro de laço.'),
    P(r`Adivinhe o número: o segredo é **7**. O sistema digita **3**, **9**, **7**. Para cada palpite mostre ~maior~, ~menor~ ou ~acertou!~ e pare ao acertar.`, '', r`segredo = 7
while True:
    p = int(input())
    if p == segredo:
        print("acertou!")
        break
    elif p < segredo:
        print("maior")
    else:
        print("menor")`, 'Se o palpite é menor que o segredo, o segredo é "maior".', '3\n9\n7\n'),
  ]),
]);
