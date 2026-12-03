/* SQL — Módulos 1 e 2: fundamentos, filtros, ordenação e funções */

M('sql', 's1', '🔎', 'Primeiras consultas', 'O que é um banco de dados, SELECT, filtros e ordenação', [
  L('intro', 'Bancos de dados e seu primeiro SELECT', r`
## O que é um banco de dados?
Um **banco de dados relacional** guarda informações em **tabelas**, parecidas com planilhas:

- cada **linha** é um registro (um cliente, um pedido…)
- cada **coluna** é uma característica (nome, cidade, preço…)
- uma coluna especial, a **chave primária** (~id~), identifica cada linha de forma única

**SQL** (Structured Query Language) é a linguagem para *conversar* com o banco: perguntar, inserir, alterar. É a habilidade nº 1 de quem trabalha com dados.

Neste curso usamos o banco **Loja Dados**, de uma loja online. Toque em **📋 Ver tabelas** em qualquer exercício para consultar a estrutura.
---
## SELECT ... FROM
Toda consulta começa por dizer **o quê** (~SELECT~) e **de onde** (~FROM~):

@sql
SELECT * FROM categorias;
@

O ~*~ significa "todas as colunas". Execute e veja a tabela resultante!

Para limitar o número de linhas, use ~LIMIT~:

@sql
SELECT * FROM clientes LIMIT 5;
@

> 💡 O ponto e vírgula ~;~ marca o fim do comando. Palavras-chave como SELECT podem ser maiúsculas ou minúsculas; por convenção escrevemos em MAIÚSCULAS.
---
## Lendo o resultado
O resultado de uma consulta é **sempre uma tabela** (linhas × colunas). Isso é a base de tudo: dá para consultar o resultado de outra consulta, juntar resultados, etc.

Veja o que cada tabela guarda:
- ~clientes~: quem compra
- ~produtos~ e ~categorias~: o catálogo
- ~pedidos~ e ~itens_pedido~: as vendas
- ~funcionarios~: a equipe
- ~eventos~: navegação no site
`, [
    Q('Em um banco relacional, uma **linha** de uma tabela representa...', ['Uma característica (como "nome")', 'Um registro (ex.: um cliente)', 'O banco inteiro', 'Uma consulta'], 1, 'Linhas são registros; colunas são características.'),
    Q('Qual a função do ~*~ em ~SELECT * FROM clientes~?', ['Multiplicar valores', 'Escolher todas as colunas', 'Comentar a linha', 'Ordenar o resultado'], 1, '~*~ = todas as colunas.'),
    S(r`Mostre **todas as colunas** e linhas da tabela ~categorias~.`, 'SELECT ', r`SELECT * FROM categorias;`, 'SELECT * FROM ...'),
    S(r`Mostre todas as colunas dos **5 primeiros** clientes (use ~LIMIT~).`, '', r`SELECT * FROM clientes LIMIT 5;`),
    S(r`Mostre todas as colunas da tabela ~produtos~, limitando a 10 linhas.`, '', r`SELECT * FROM produtos LIMIT 10;`),
    S(r`Mostre as colunas ~nome~ e ~cidade~ da tabela ~clientes~ (nessa ordem), com 8 linhas.`, '', r`SELECT nome, cidade FROM clientes LIMIT 8;`, 'Separe as colunas por vírgula.'),
    Q('O resultado de qualquer SELECT é sempre...', ['Um número', 'Uma tabela', 'Um texto', 'Uma lista de comandos'], 1, 'Sempre uma tabela, mesmo que tenha uma única linha e coluna.'),
  ]),

  L('select', 'Escolhendo colunas, apelidos e DISTINCT', r`
## Só o que importa
Liste apenas as colunas desejadas, na ordem que quiser:

@sql
SELECT nome, preco FROM produtos LIMIT 5;
@

Menos colunas = resultado mais claro e mais rápido (em bancos grandes, muito mais rápido).
---
## Apelidos com AS
Renomeie colunas no resultado:

@sql
SELECT nome AS produto, preco AS valor FROM produtos LIMIT 5;
@

Você também pode calcular colunas novas:

@sql
SELECT nome, preco, preco - custo AS lucro_unitario FROM produtos LIMIT 5;
@
---
## DISTINCT: valores únicos
Remove linhas repetidas:

@sql
SELECT DISTINCT estado FROM clientes;
@

~DISTINCT~ vale para a **combinação** de todas as colunas listadas:

@sql
SELECT DISTINCT cidade, estado FROM clientes;
@
`, [
    S(r`Mostre ~nome~ e ~preco~ dos produtos (todas as linhas).`, '', r`SELECT nome, preco FROM produtos;`),
    S(r`Mostre o ~nome~ dos produtos com o apelido ~produto~ e o ~preco~ com o apelido ~valor~.`, '', r`SELECT nome AS produto, preco AS valor FROM produtos;`, 'AS dá o apelido.'),
    S(r`Mostre ~nome~, ~preco~ e uma coluna ~lucro_unitario~ (preço menos custo) dos produtos.`, '', r`SELECT nome, preco, preco - custo AS lucro_unitario FROM produtos;`),
    S(r`Liste os **estados** distintos dos clientes (uma linha por estado).`, '', r`SELECT DISTINCT estado FROM clientes;`),
    S(r`Liste as combinações distintas de ~cidade~ e ~estado~ dos clientes.`, '', r`SELECT DISTINCT cidade, estado FROM clientes;`),
    S(r`Liste os valores distintos de ~status~ da tabela ~pedidos~.`, '', r`SELECT DISTINCT status FROM pedidos;`),
    S(r`Mostre ~nome~ e uma coluna ~preco_com_10pct~ (preço × 1.10) dos produtos.`, '', r`SELECT nome, preco * 1.10 AS preco_com_10pct FROM produtos;`),
    Q('Qual o efeito de ~SELECT DISTINCT canal FROM pedidos~?', ['Conta os pedidos', 'Lista cada canal uma única vez', 'Apaga canais repetidos da tabela', 'Ordena os canais'], 1, 'DISTINCT só afeta o resultado; a tabela não muda.'),
  ]),

  L('where', 'Filtrando linhas com WHERE', r`
## WHERE: só as linhas que interessam
@sql
SELECT nome, preco FROM produtos WHERE preco > 300;
@

Operadores de comparação: ~=~ ~<>~ (ou ~!=~) ~<~ ~>~ ~<=~ ~>=~.

Texto vai entre **aspas simples** (e diferencia maiúsculas em comparações com ~=~):

@sql
SELECT nome, cidade FROM clientes WHERE estado = 'SP';
@
---
## AND, OR e NOT
- ~AND~: as duas condições
- ~OR~: pelo menos uma
- ~NOT~: nega

@sql
SELECT nome, preco FROM produtos
WHERE categoria_id = 6 AND preco < 300;
@

> ⚠️ ~AND~ é avaliado antes de ~OR~. Na dúvida, use **parênteses**:
~WHERE (estado = 'SP' OR estado = 'RJ') AND data_cadastro >= '2023-01-01'~

Datas são texto no formato ~AAAA-MM-DD~, então comparam corretamente em ordem alfabética.
`, [
    S(r`Mostre ~nome~ e ~preco~ dos produtos que custam **mais de 300**.`, '', r`SELECT nome, preco FROM produtos WHERE preco > 300;`),
    S(r`Mostre ~nome~ e ~cidade~ dos clientes do estado ~'SP'~.`, '', r`SELECT nome, cidade FROM clientes WHERE estado = 'SP';`),
    S(r`Mostre todas as colunas dos pedidos com status ~'cancelado'~.`, '', r`SELECT * FROM pedidos WHERE status = 'cancelado';`),
    S(r`Mostre ~nome~ e ~estoque~ dos produtos **sem estoque** (estoque igual a 0).`, '', r`SELECT nome, estoque FROM produtos WHERE estoque = 0;`),
    S(r`Mostre ~id~ e ~data_pedido~ dos pedidos feitos pelo ~site~ **e** com status ~'entregue'~.`, '', r`SELECT id, data_pedido FROM pedidos WHERE canal = 'site' AND status = 'entregue';`),
    S(r`Mostre ~nome~ e ~estado~ dos clientes de ~'SP'~ **ou** ~'RJ'~.`, '', r`SELECT nome, estado FROM clientes WHERE estado = 'SP' OR estado = 'RJ';`),
    S(r`Mostre ~id~ e ~data_pedido~ dos pedidos feitos **a partir de** ~2024-12-01~.`, '', r`SELECT id, data_pedido FROM pedidos WHERE data_pedido >= '2024-12-01';`),
    S(r`Mostre ~nome~ e ~preco~ dos produtos da categoria ~1~ (Eletrônicos) **ou** ~6~ (Games) que custam **menos de 200**. Cuidado com os parênteses!`, '', r`SELECT nome, preco FROM produtos WHERE (categoria_id = 1 OR categoria_id = 6) AND preco < 200;`, '(A OR B) AND C'),
    Q('Qual operador significa "diferente de" em SQL?', ['!==', '<>', '=!', 'NOT ='], 1, '~<>~ (ou ~!=~ na maioria dos bancos).'),
  ]),

  L('where2', 'IN, BETWEEN, LIKE e NULL', r`
## IN: lista de valores
Em vez de vários ~OR~:

@sql
SELECT nome, estado FROM clientes WHERE estado IN ('SP', 'RJ', 'MG');
@

## BETWEEN: intervalo (inclusive)
@sql
SELECT nome, preco FROM produtos WHERE preco BETWEEN 100 AND 200;
@
---
## LIKE: busca por padrão
- ~%~ = qualquer quantidade de caracteres
- ~_~ = exatamente um caractere

@sql
SELECT nome FROM produtos WHERE nome LIKE 'Mouse%';
SELECT nome FROM produtos WHERE nome LIKE '%Gamer';
SELECT nome FROM produtos WHERE nome LIKE '%o%a%';
@
---
## NULL: a ausência de valor
~NULL~ significa "desconhecido/vazio" — **não** é zero nem texto vazio. Não se compara com ~=~; use ~IS NULL~ / ~IS NOT NULL~:

@sql
SELECT nome FROM clientes WHERE email IS NULL;
@

> ⚠️ ~email = NULL~ nunca é verdadeiro! Qualquer comparação com NULL resulta em "desconhecido" e a linha é descartada.
`, [
    S(r`Mostre ~nome~ e ~estado~ dos clientes de ~SP~, ~RJ~ ou ~MG~ usando ~IN~.`, '', r`SELECT nome, estado FROM clientes WHERE estado IN ('SP', 'RJ', 'MG');`),
    S(r`Mostre ~nome~ e ~preco~ dos produtos entre **100 e 200** (inclusive), com ~BETWEEN~.`, '', r`SELECT nome, preco FROM produtos WHERE preco BETWEEN 100 AND 200;`),
    S(r`Mostre os ~nome~ dos produtos que **começam com** a letra ~C~ (use ~LIKE~).`, '', r`SELECT nome FROM produtos WHERE nome LIKE 'C%';`),
    S(r`Mostre os ~nome~ dos produtos cujo nome **contém** a palavra ~Gamer~.`, '', r`SELECT nome FROM produtos WHERE nome LIKE '%Gamer%';`),
    S(r`Mostre ~id~ e ~nome~ dos clientes que **não têm e-mail** cadastrado.`, '', r`SELECT id, nome FROM clientes WHERE email IS NULL;`),
    S(r`Mostre ~id~ e ~nome~ dos clientes que **têm** e-mail.`, '', r`SELECT id, nome FROM clientes WHERE email IS NOT NULL;`),
    S(r`Mostre ~id~, ~data_pedido~ dos pedidos de **dezembro de 2024** (de 2024-12-01 a 2024-12-31), usando ~BETWEEN~.`, '', r`SELECT id, data_pedido FROM pedidos WHERE data_pedido BETWEEN '2024-12-01' AND '2024-12-31';`),
    S(r`Mostre ~id~ e ~vendedor_id~ dos pedidos que **têm vendedor** (não nulo).`, '', r`SELECT id, vendedor_id FROM pedidos WHERE vendedor_id IS NOT NULL;`),
    Q('Qual condição encontra corretamente os clientes sem e-mail?', ['~WHERE email = NULL~', '~WHERE email IS NULL~', '~WHERE email = ""~', '~WHERE email == NULL~'], 1, 'NULL só se testa com IS NULL / IS NOT NULL.'),
  ]),

  L('order', 'Ordenando e limitando: ORDER BY, LIMIT, OFFSET', r`
## ORDER BY
Sem ~ORDER BY~ o banco **não garante ordem** nenhuma. Para ordenar:

@sql
SELECT nome, preco FROM produtos ORDER BY preco;           -- crescente (padrão)
SELECT nome, preco FROM produtos ORDER BY preco DESC;      -- decrescente
@

Ordene por várias colunas (desempate):

@sql
SELECT nome, estado, cidade FROM clientes ORDER BY estado ASC, nome ASC;
@
---
## LIMIT e OFFSET: Top-N e paginação
@sql
-- os 3 produtos mais caros
SELECT nome, preco FROM produtos ORDER BY preco DESC LIMIT 3;
-- pula 3, mostra os 3 seguintes (página 2)
SELECT nome, preco FROM produtos ORDER BY preco DESC LIMIT 3 OFFSET 3;
@

A ordem escrita é: ~SELECT~ → ~FROM~ → ~WHERE~ → ~ORDER BY~ → ~LIMIT~.

> 💡 Você pode ordenar por alias (~ORDER BY lucro~) ou pela posição da coluna (~ORDER BY 2~).
`, [
    S(r`Mostre ~nome~ e ~preco~ dos produtos do **mais barato ao mais caro** (em caso de empate, por ~nome~).`, '', r`SELECT nome, preco FROM produtos ORDER BY preco, nome;`, 'Use ORDER BY preco, nome (nome desempata).'),
    S(r`Mostre ~nome~ e ~preco~ dos produtos do **mais caro ao mais barato** (desempate por ~nome~).`, '', r`SELECT nome, preco FROM produtos ORDER BY preco DESC, nome;`),
    S(r`Mostre ~nome~ e ~preco~ dos **3 produtos mais caros**.`, '', r`SELECT nome, preco FROM produtos ORDER BY preco DESC LIMIT 3;`),
    S(r`Mostre os **5 clientes cadastrados mais recentemente**: ~nome~ e ~data_cadastro~ (desempate por ~id~).`, '', r`SELECT nome, data_cadastro FROM clientes ORDER BY data_cadastro DESC, id LIMIT 5;`),
    S(r`Mostre ~nome~, ~estado~ dos clientes ordenados por ~estado~ e, dentro de cada estado, por ~nome~.`, '', r`SELECT nome, estado FROM clientes ORDER BY estado, nome;`),
    S(r`**Paginação**: produtos por ~id~, mostre ~id~ e ~nome~ da **página 2** (itens 11 a 20): ~LIMIT 10 OFFSET 10~.`, '', r`SELECT id, nome FROM produtos ORDER BY id LIMIT 10 OFFSET 10;`),
    S(r`Mostre os ~nome~ e ~estoque~ dos produtos **com estoque** (> 0), do **menor estoque** para o maior, desempate por ~nome~, só os 5 primeiros (reposição urgente!).`, '', r`SELECT nome, estoque FROM produtos WHERE estoque > 0 ORDER BY estoque, nome LIMIT 5;`),
    S(r`Mostre ~id~ e ~data_pedido~ dos **10 pedidos mais recentes** que não foram cancelados (desempate por ~id~ decrescente).`, '', r`SELECT id, data_pedido FROM pedidos WHERE status <> 'cancelado' ORDER BY data_pedido DESC, id DESC LIMIT 10;`),
    Q('Qual é a ordem de escrita correta?', ['SELECT, FROM, ORDER BY, WHERE', 'SELECT, FROM, WHERE, ORDER BY, LIMIT', 'FROM, SELECT, WHERE', 'WHERE, SELECT, FROM'], 1, 'SELECT → FROM → WHERE → ORDER BY → LIMIT.'),
  ]),
]);

M('sql', 's2', '🧮', 'Expressões e funções', 'Cálculos, texto, datas, CASE e tratamento de NULL', [
  L('numeros', 'Cálculos e funções numéricas', r`
## Aritmética em colunas
Use ~+ - * / %~ e parênteses, como em Python:

@sql
SELECT nome, preco, custo, preco - custo AS lucro,
       (preco - custo) / preco AS margem
FROM produtos LIMIT 5;
@

> ⚠️ Em SQLite (e vários bancos) a divisão de **inteiros** é inteira: ~7 / 2 = 3~. Force decimal com ~7 * 1.0 / 2~ ou ~CAST(7 AS REAL) / 2~.
---
## Funções úteis
@sql
SELECT ROUND(3.14159, 2),  -- 3.14
       ABS(-5),            -- 5
       MAX(3, 9, 4),       -- 9  (com vários argumentos, é o maior entre eles)
       10 % 3,             -- 1  (resto)
       CAST('42' AS INTEGER) + 1;
@

Use ~ROUND(x, casas)~ para apresentar resultados limpos.
`, [
    S(r`Mostre ~nome~ e o **lucro unitário** (~preco - custo~) com o apelido ~lucro~, só dos produtos com lucro maior que 100, ordenados do maior para o menor lucro (desempate ~nome~).`, '', r`SELECT nome, preco - custo AS lucro FROM produtos WHERE preco - custo > 100 ORDER BY lucro DESC, nome;`),
    S(r`Mostre ~nome~ e a **margem** em % (~(preco - custo) / preco * 100~) arredondada a 1 casa, com o apelido ~margem_pct~, dos produtos em ordem decrescente de margem (desempate ~nome~).`, '', r`SELECT nome, ROUND((preco - custo) / preco * 100, 1) AS margem_pct FROM produtos ORDER BY margem_pct DESC, nome;`),
    S(r`Mostre ~7 / 2~, ~7 * 1.0 / 2~ e ~7 % 2~ numa única linha (três colunas, nessa ordem).`, '', r`SELECT 7 / 2, 7 * 1.0 / 2, 7 % 2;`, 'Você pode fazer SELECT sem FROM!'),
    S(r`Mostre ~nome~ e o **valor total em estoque** (~preco * estoque~) de cada produto, com apelido ~valor_estoque~, do maior para o menor (desempate ~nome~), top 5.`, '', r`SELECT nome, preco * estoque AS valor_estoque FROM produtos ORDER BY valor_estoque DESC, nome LIMIT 5;`),
    S(r`Mostre ~id~, ~quantidade~, ~preco_unitario~ e ~subtotal~ (quantidade × preço) dos itens do pedido de ~id~ 1 a 3 (~pedido_id~ ≤ 3), ordenados por ~id~.`, '', r`SELECT id, quantidade, preco_unitario, quantidade * preco_unitario AS subtotal FROM itens_pedido WHERE pedido_id <= 3 ORDER BY id;`),
    S(r`Mostre o preço dos produtos com **10% de desconto**, arredondado a 2 casas: ~nome~ e ~preco_promo~, ordenado por ~nome~, 6 linhas.`, '', r`SELECT nome, ROUND(preco * 0.9, 2) AS preco_promo FROM produtos ORDER BY nome LIMIT 6;`),
    Q('Em SQLite, quanto vale ~9 / 2~?', ['4.5', '4', '5', 'Erro'], 1, 'Divisão entre inteiros devolve inteiro: 4. Use 9 * 1.0 / 2 para obter 4.5.'),
  ]),

  L('texto', 'Funções de texto', r`
## Manipulando strings
@sql
SELECT nome,
       LENGTH(nome)            AS tamanho,
       SUBSTR(nome, 1, 3)      AS tres_primeiras,
       REPLACE(nome, ' ', '_') AS com_underscore,
       UPPER(estado)           AS uf
FROM clientes LIMIT 5;
@

- ~LENGTH~, ~UPPER~, ~LOWER~, ~TRIM~, ~REPLACE~, ~SUBSTR(texto, início, tamanho)~ (a contagem começa em **1**)
- ~INSTR(texto, busca)~ devolve a posição (0 se não achar)
---
## Concatenando com ||
@sql
SELECT nome || ' - ' || cidade || '/' || estado AS rotulo FROM clientes LIMIT 5;
@

Se qualquer parte for ~NULL~, o resultado inteiro vira ~NULL~. (Em outros bancos usa-se ~CONCAT()~.)

> 💡 ~UPPER/LOWER~ do SQLite só tratam letras ASCII (sem acento). Em PostgreSQL/MySQL funcionam com acentos.
`, [
    S(r`Mostre ~nome~ e o seu tamanho (~LENGTH~) com apelido ~tamanho~, dos 5 produtos de **maior nome** (ordene por tamanho desc, desempate por ~nome~).`, '', r`SELECT nome, LENGTH(nome) AS tamanho FROM produtos ORDER BY tamanho DESC, nome LIMIT 5;`),
    S(r`Mostre ~estado~ em **minúsculas** (apelido ~uf~) dos estados distintos dos clientes, ordenados.`, '', r`SELECT DISTINCT LOWER(estado) AS uf FROM clientes ORDER BY uf;`),
    S(r`Mostre as **3 primeiras letras** do nome dos produtos (apelido ~sigla~), apenas dos produtos da categoria 6, ordenados por ~id~.`, '', r`SELECT SUBSTR(nome, 1, 3) AS sigla FROM produtos WHERE categoria_id = 6 ORDER BY id;`),
    S(r`Mostre ~nome~ e ~cidade~ concatenados no formato ~Nome (Cidade)~ (uma coluna ~rotulo~) dos 5 primeiros clientes por ~id~.`, '', r`SELECT nome || ' (' || cidade || ')' AS rotulo FROM clientes ORDER BY id LIMIT 5;`),
    S(r`Mostre o ~nome~ dos produtos trocando espaços por ~-~ (~REPLACE~), só os da categoria 4, ordenados por ~id~.`, '', r`SELECT REPLACE(nome, ' ', '-') FROM produtos WHERE categoria_id = 4 ORDER BY id;`),
    S(r`Extraia o **domínio** do e-mail dos clientes que têm e-mail: tudo depois do ~@~ (use ~SUBSTR~ e ~INSTR~). Mostre ~DISTINCT~ do domínio.`, '', r`SELECT DISTINCT SUBSTR(email, INSTR(email, '@') + 1) FROM clientes WHERE email IS NOT NULL;`, 'SUBSTR(email, INSTR(email, "@") + 1)'),
    S(r`Mostre ~id~ e ~nome~ dos clientes cujo **primeiro nome** é ~'Ana'~ (nome começa com ~Ana ~, com espaço depois), ordenados por ~id~.`, '', r`SELECT id, nome FROM clientes WHERE nome LIKE 'Ana %' ORDER BY id;`, 'LIKE "Ana %"'),
    Q('Em ~SUBSTR(nome, 1, 3)~, o que significa o 1?', ['Posição inicial (começa em 1)', 'Tamanho', 'Índice zero', 'Número de linhas'], 0, 'SUBSTR(texto, início, tamanho) — em SQL a contagem de posições começa em 1.'),
  ]),

  L('datas', 'Funções de data e hora', r`
## Datas no SQLite
Em SQLite datas são **texto** ~'AAAA-MM-DD'~ e as funções entendem esse formato:

@sql
SELECT date('2024-12-31')                 AS data,
       date('2024-12-31', '+1 day')       AS amanha,
       date('2024-12-31', '-1 month')     AS mes_ant,
       date('2024-12-31', 'start of month') AS inicio_mes,
       strftime('%Y', '2024-12-31')       AS ano,
       strftime('%m', '2024-12-31')       AS mes,
       strftime('%w', '2024-12-31')       AS dia_semana;   -- 0 = domingo
@

~date('now')~ é a data de hoje, mas nos exercícios usamos uma data fixa (~'2024-12-31'~) para os resultados serem reproduzíveis.
---
## Diferença entre datas
@sql
SELECT julianday('2024-12-31') - julianday('2024-01-01') AS dias;
@

~strftime~ é o canivete suíço: ~%Y~ ano, ~%m~ mês, ~%d~ dia, ~%Y-%m~ ano-mês (ótimo para agrupar por mês!), ~%W~ semana do ano.

> 💡 Em PostgreSQL: ~DATE_TRUNC~, ~EXTRACT~, ~date1 - date2~. Em MySQL: ~DATEDIFF~, ~DATE_FORMAT~. As ideias são as mesmas.
`, [
    S(r`Mostre ~id~ e o **ano** do pedido (~strftime('%Y', ...)~, apelido ~ano~) dos pedidos 1 a 5.`, '', r`SELECT id, strftime('%Y', data_pedido) AS ano FROM pedidos WHERE id <= 5 ORDER BY id;`),
    S(r`Mostre os **anos-mês** distintos (~'%Y-%m'~) em que houve pedidos, ordenados, apenas os 6 primeiros.`, '', r`SELECT DISTINCT strftime('%Y-%m', data_pedido) AS mes FROM pedidos ORDER BY mes LIMIT 6;`),
    S(r`Mostre ~id~ e ~data_pedido~ dos pedidos feitos em **março** de qualquer ano (mês = ~'03'~), ordenados por ~id~.`, '', r`SELECT id, data_pedido FROM pedidos WHERE strftime('%m', data_pedido) = '03' ORDER BY id;`),
    S(r`Mostre ~id~ e ~data_pedido~ dos pedidos dos **últimos 30 dias** até ~2024-12-31~ (~data_pedido >= date('2024-12-31', '-30 days')~), ordenados por ~id~.`, '', r`SELECT id, data_pedido FROM pedidos WHERE data_pedido >= date('2024-12-31', '-30 days') ORDER BY id;`),
    S(r`Mostre ~nome~ e **quantos dias** cada cliente tem de cadastro até ~2024-12-31~ (apelido ~dias~, inteiro com ~CAST(... AS INTEGER)~), top 5 mais antigos (desempate ~id~).`, '', r`SELECT nome, CAST(julianday('2024-12-31') - julianday(data_cadastro) AS INTEGER) AS dias FROM clientes ORDER BY dias DESC, id LIMIT 5;`),
    S(r`Mostre ~id~ e o **dia da semana** (~strftime('%w')~, 0=domingo) dos pedidos feitos ~'2024-12-24'~ ou depois, ordenados por ~id~, 8 linhas.`, '', r`SELECT id, strftime('%w', data_pedido) AS dia_semana FROM pedidos WHERE data_pedido >= '2024-12-24' ORDER BY id LIMIT 8;`),
    S(r`Mostre o **primeiro dia do mês** de cada pedido (~date(data, 'start of month')~) — valores distintos, ordenados, 5 primeiros.`, '', r`SELECT DISTINCT date(data_pedido, 'start of month') AS mes FROM pedidos ORDER BY mes LIMIT 5;`),
    Q('Para agrupar vendas por mês em SQLite, qual expressão é mais útil?', ["~strftime('%Y-%m', data)~", '~MONTH_NAME(data)~', '~data / 30~', '~LEFT(data, 4)~'], 0, "strftime('%Y-%m', data) gera '2024-12', ótimo para GROUP BY."),
  ]),

  L('case', 'CASE, COALESCE e tratamento de NULL', r`
## CASE: if/else dentro do SQL
@sql
SELECT nome, preco,
  CASE
    WHEN preco < 100  THEN 'barato'
    WHEN preco < 500  THEN 'médio'
    ELSE 'caro'
  END AS faixa
FROM produtos LIMIT 8;
@

O primeiro ~WHEN~ verdadeiro vence; sem ~ELSE~, o resultado é ~NULL~.
---
## COALESCE e NULLIF
- ~COALESCE(a, b, c)~: o **primeiro valor não nulo**
- ~NULLIF(a, b)~: devolve ~NULL~ se ~a = b~ (evita divisão por zero!)

@sql
SELECT nome, COALESCE(email, 'sem e-mail') AS contato FROM clientes LIMIT 10;
@

@sql
SELECT 10 / NULLIF(0, 0) AS seguro;   -- NULL em vez de erro
@

Em SQLite também existe ~IIF(condição, a, b)~ como atalho para CASE simples.
`, [
    S(r`Mostre ~nome~, ~preco~ e ~faixa~: ~'barato'~ (< 100), ~'médio'~ (< 500) ou ~'caro'~, ordenado por ~id~.`, '', r`SELECT nome, preco, CASE WHEN preco < 100 THEN 'barato' WHEN preco < 500 THEN 'médio' ELSE 'caro' END AS faixa FROM produtos ORDER BY id;`),
    S(r`Mostre ~id~ e ~periodo~ dos pedidos: ~'2023'~ se o ano for 2023, senão ~'2024'~ (use ~CASE~ com ~strftime~), pedidos 1 a 5.`, '', r`SELECT id, CASE WHEN strftime('%Y', data_pedido) = '2023' THEN '2023' ELSE '2024' END AS periodo FROM pedidos WHERE id <= 5 ORDER BY id;`),
    S(r`Mostre ~nome~ e ~contato~ (e-mail, ou ~'sem e-mail'~ quando nulo) dos clientes de ~id~ ≤ 12, ordenados por ~id~.`, '', r`SELECT nome, COALESCE(email, 'sem e-mail') AS contato FROM clientes WHERE id <= 12 ORDER BY id;`),
    S(r`Mostre ~id~ e ~canal_venda~: se ~vendedor_id~ for nulo mostre ~'online'~, senão ~'presencial'~ — pedidos 1 a 8.`, '', r`SELECT id, CASE WHEN vendedor_id IS NULL THEN 'online' ELSE 'presencial' END AS canal_venda FROM pedidos WHERE id <= 8 ORDER BY id;`),
    S(r`Mostre ~nome~ e a **margem %** (~(preco - custo) * 100.0 / NULLIF(preco, 0)~) arredondada a 1 casa, dos 5 produtos de ~id~ menor.`, '', r`SELECT nome, ROUND((preco - custo) * 100.0 / NULLIF(preco, 0), 1) AS margem FROM produtos ORDER BY id LIMIT 5;`),
    S(r`Mostre ~nome~ e ~status_estoque~: ~'esgotado'~ (= 0), ~'baixo'~ (< 20) ou ~'ok'~, ordenado por ~id~.`, '', r`SELECT nome, CASE WHEN estoque = 0 THEN 'esgotado' WHEN estoque < 20 THEN 'baixo' ELSE 'ok' END AS status_estoque FROM produtos ORDER BY id;`),
    S(r`Mostre a **região** de cada estado distinto: ~'Sudeste'~ para SP, RJ, MG; ~'Sul'~ para PR, RS; ~'Outras'~ nos demais. Colunas ~estado~ e ~regiao~, ordenadas por ~estado~.`, '', r`SELECT DISTINCT estado, CASE WHEN estado IN ('SP','RJ','MG') THEN 'Sudeste' WHEN estado IN ('PR','RS') THEN 'Sul' ELSE 'Outras' END AS regiao FROM clientes ORDER BY estado;`),
    Q('Para que serve ~NULLIF(x, 0)~ em uma divisão ~a / NULLIF(x, 0)~?', ['Troca 0 por 1', 'Evita erro de divisão por zero devolvendo NULL', 'Arredonda', 'Remove NULLs'], 1, 'Se x for 0, NULLIF devolve NULL e a divisão resulta em NULL, sem erro.'),
  ]),
]);
