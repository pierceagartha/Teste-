/* SQL — Módulos 5, 6 e 7: subconsultas/CTEs, window functions, DDL/DML */

M('sql', 's5', '🧱', 'Subconsultas e CTEs', 'Consultas dentro de consultas, WITH, operações de conjunto e recursão', [
  L('sub', 'Subconsultas no WHERE e no SELECT', r`
## Uma consulta dentro da outra
Uma **subconsulta** é um SELECT entre parênteses usado dentro de outro. A mais simples devolve **um valor** (escalar):

@sql
SELECT nome, preco
FROM produtos
WHERE preco > (SELECT AVG(preco) FROM produtos)
ORDER BY preco DESC;
@

O banco calcula a média primeiro e depois usa o número no filtro. Você não precisa saber a média de antemão!
---
## IN com subconsulta
Quando a subconsulta devolve **uma coluna com vários valores**:

@sql
SELECT nome FROM clientes
WHERE id IN (SELECT cliente_id FROM pedidos WHERE canal = 'loja')
ORDER BY nome;
@

Subconsultas também podem aparecer no ~SELECT~ (como uma coluna calculada):

@sql
SELECT nome, preco, ROUND(preco - (SELECT AVG(preco) FROM produtos), 2) AS dif_media
FROM produtos LIMIT 5;
@

> ⚠️ Cuidado com ~NOT IN~: se a subconsulta devolver **algum NULL**, o resultado é vazio! Prefira ~NOT EXISTS~ (próxima lição).
`, [
    S(r`Mostre ~nome~ e ~preco~ dos produtos **mais caros que a média** (subconsulta), do mais caro ao mais barato (desempate ~nome~).`, '', r`SELECT nome, preco FROM produtos WHERE preco > (SELECT AVG(preco) FROM produtos) ORDER BY preco DESC, nome;`),
    S(r`Mostre ~nome~ e ~preco~ do **produto mais caro** (preço igual ao ~MAX~ — pode haver empate).`, '', r`SELECT nome, preco FROM produtos WHERE preco = (SELECT MAX(preco) FROM produtos);`),
    S(r`Mostre ~nome~ dos clientes que **já fizeram algum pedido** (~id IN (SELECT cliente_id ...)~), ordenado por ~nome~.`, '', r`SELECT nome FROM clientes WHERE id IN (SELECT cliente_id FROM pedidos) ORDER BY nome;`),
    S(r`Mostre ~id~ e ~nome~ dos clientes que **nunca** pediram, usando ~NOT IN~, ordenado por ~id~.`, '', r`SELECT id, nome FROM clientes WHERE id NOT IN (SELECT cliente_id FROM pedidos) ORDER BY id;`, 'Aqui funciona porque pedidos.cliente_id nunca é NULL.'),
    S(r`Mostre ~nome~ e ~salario~ dos funcionários que ganham **acima da média** geral, do maior para o menor salário (desempate ~nome~).`, '', r`SELECT nome, salario FROM funcionarios WHERE salario > (SELECT AVG(salario) FROM funcionarios) ORDER BY salario DESC, nome;`),
    S(r`Mostre ~nome~, ~preco~ e ~dif_media~ (preço menos a média de todos os preços, 2 casas) dos 5 primeiros produtos por ~id~.`, '', r`SELECT nome, preco, ROUND(preco - (SELECT AVG(preco) FROM produtos), 2) AS dif_media FROM produtos ORDER BY id LIMIT 5;`),
    S(r`Mostre ~id~ e ~nome~ dos produtos da categoria **'Livros'**, usando ~categoria_id IN (SELECT id FROM categorias WHERE ...)~, ordenado por ~id~.`, '', r`SELECT id, nome FROM produtos WHERE categoria_id IN (SELECT id FROM categorias WHERE nome = 'Livros') ORDER BY id;`),
    Q('Quando ~NOT IN (subconsulta)~ devolve resultado inesperadamente vazio?', ['Quando a subconsulta tem muitas linhas', 'Quando a subconsulta devolve algum NULL', 'Quando há ORDER BY', 'Nunca'], 1, 'Comparar com NULL dá "desconhecido"; use NOT EXISTS ou filtre IS NOT NULL na subconsulta.'),
  ]),

  L('corr', 'Subconsultas correlacionadas e EXISTS', r`
## Subconsulta que "enxerga" a linha de fora
Na **correlacionada**, a subconsulta usa uma coluna da consulta externa — e roda uma vez por linha:

@sql
SELECT pr.nome, pr.preco, pr.categoria_id
FROM produtos pr
WHERE pr.preco > (SELECT AVG(p2.preco) FROM produtos p2
                  WHERE p2.categoria_id = pr.categoria_id)
ORDER BY pr.id;
@

Lê-se: produtos mais caros que a média **da sua própria categoria**.
---
## EXISTS: "existe algum?"
~EXISTS~ devolve verdadeiro se a subconsulta tem **pelo menos uma linha** (o que ela seleciona não importa):

@sql
SELECT c.id, c.nome
FROM clientes c
WHERE EXISTS (SELECT 1 FROM pedidos p
              WHERE p.cliente_id = c.id AND p.status = 'cancelado')
ORDER BY c.id;
@

~NOT EXISTS~ é a forma segura de achar "quem não tem" (imune ao problema do NULL).
`, [
    S(r`Mostre ~id~ e ~nome~ dos clientes com **pelo menos um pedido cancelado** (use ~EXISTS~), ordenado por ~id~.`, '', r`SELECT c.id, c.nome FROM clientes c WHERE EXISTS (SELECT 1 FROM pedidos p WHERE p.cliente_id = c.id AND p.status = 'cancelado') ORDER BY c.id;`),
    S(r`Mostre ~id~ e ~nome~ dos clientes **sem nenhum pedido** usando ~NOT EXISTS~, ordenado por ~id~.`, '', r`SELECT c.id, c.nome FROM clientes c WHERE NOT EXISTS (SELECT 1 FROM pedidos p WHERE p.cliente_id = c.id) ORDER BY c.id;`),
    S(r`Mostre ~nome~, ~preco~ e ~categoria_id~ dos produtos **mais caros que a média da própria categoria**, ordenado por ~id~.`, '', r`SELECT pr.nome, pr.preco, pr.categoria_id FROM produtos pr WHERE pr.preco > (SELECT AVG(p2.preco) FROM produtos p2 WHERE p2.categoria_id = pr.categoria_id) ORDER BY pr.id;`),
    S(r`Mostre ~nome~ do cliente e a **data do último pedido** dele (subconsulta correlacionada no SELECT, apelido ~ultimo_pedido~), para os 8 primeiros clientes por ~id~.`, '', r`SELECT c.nome, (SELECT MAX(p.data_pedido) FROM pedidos p WHERE p.cliente_id = c.id) AS ultimo_pedido FROM clientes c ORDER BY c.id LIMIT 8;`),
    S(r`Mostre ~departamento~, ~nome~ e ~salario~ do **funcionário mais bem pago de cada departamento**, ordenado por ~departamento~ (use subconsulta correlacionada com ~MAX~).`, '', r`SELECT f.departamento, f.nome, f.salario FROM funcionarios f WHERE f.salario = (SELECT MAX(f2.salario) FROM funcionarios f2 WHERE f2.departamento = f.departamento) ORDER BY f.departamento;`),
    S(r`Mostre ~id~ dos pedidos que contêm o **produto de ~id~ 1** (~EXISTS~ em ~itens_pedido~), ordenado por ~id~.`, '', r`SELECT p.id FROM pedidos p WHERE EXISTS (SELECT 1 FROM itens_pedido i WHERE i.pedido_id = p.id AND i.produto_id = 1) ORDER BY p.id;`),
    S(r`Mostre ~id~ e ~nome~ dos clientes que **compraram algo da categoria 'Games'** (~EXISTS~ com 3 tabelas na subconsulta), ordenado por ~id~.`, '', r`SELECT c.id, c.nome FROM clientes c WHERE EXISTS (SELECT 1 FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id JOIN produtos pr ON pr.id = i.produto_id JOIN categorias ca ON ca.id = pr.categoria_id WHERE p.cliente_id = c.id AND ca.nome = 'Games') ORDER BY c.id;`),
    Q('Qual a principal vantagem do ~NOT EXISTS~ sobre ~NOT IN~?', ['É mais curto', 'Não é afetado por valores NULL', 'Aceita ORDER BY', 'Retorna mais colunas'], 1, 'NOT EXISTS só olha se há linhas, ignorando o problema de comparação com NULL.'),
  ]),

  L('derivadas', 'Tabelas derivadas: subconsulta no FROM', r`
## Agregar uma agregação
Algumas perguntas exigem **dois níveis**: "qual a média do total por pedido?" Primeiro some por pedido, depois faça a média.

@sql
SELECT ROUND(AVG(total), 2) AS ticket_medio
FROM (
  SELECT pedido_id, SUM(quantidade * preco_unitario) AS total
  FROM itens_pedido
  GROUP BY pedido_id
) t;
@

A subconsulta no ~FROM~ é uma **tabela derivada** e **precisa de apelido** (~t~).
---
## Juntando com uma derivada
@sql
SELECT c.nome, t.pedidos
FROM clientes c
JOIN (SELECT cliente_id, COUNT(*) AS pedidos FROM pedidos GROUP BY cliente_id) t
  ON t.cliente_id = c.id
ORDER BY t.pedidos DESC, c.nome
LIMIT 5;
@

Isso resolve também o problema do fan-out: agregue **antes** do join.
`, [
    S(r`Calcule o **ticket médio** (média do total por pedido, 2 casas) usando uma tabela derivada.`, '', r`SELECT ROUND(AVG(total), 2) FROM (SELECT pedido_id, SUM(quantidade * preco_unitario) AS total FROM itens_pedido GROUP BY pedido_id) t;`),
    S(r`Calcule a **média de pedidos por cliente** (entre os que compraram), 2 casas.`, '', r`SELECT ROUND(AVG(n), 2) FROM (SELECT cliente_id, COUNT(*) AS n FROM pedidos GROUP BY cliente_id) t;`),
    S(r`Mostre o **maior** total de um único pedido e o **menor** (duas colunas, 2 casas): derive o total por pedido primeiro.`, '', r`SELECT ROUND(MAX(total), 2), ROUND(MIN(total), 2) FROM (SELECT pedido_id, SUM(quantidade * preco_unitario) AS total FROM itens_pedido GROUP BY pedido_id) t;`),
    S(r`Mostre os **3 clientes que mais gastaram** (~nome~, ~gasto~ com 2 casas), juntando ~clientes~ a uma derivada que soma o gasto por cliente (todos os pedidos). Desempate por ~nome~.`, '', r`SELECT c.nome, t.gasto FROM clientes c JOIN (SELECT p.cliente_id, ROUND(SUM(i.quantidade * i.preco_unitario), 2) AS gasto FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id GROUP BY p.cliente_id) t ON t.cliente_id = c.id ORDER BY t.gasto DESC, c.nome LIMIT 3;`),
    S(r`Quantos pedidos há em cada **faixa de valor**: ~'até 500'~ (< 500), ~'500 a 1500'~ (< 1500), ~'acima de 1500'~? Colunas ~faixa~ e ~pedidos~, ordenado por ~faixa~. (Derive o total por pedido e use ~CASE~ na consulta externa.)`, '', r`SELECT CASE WHEN total < 500 THEN 'até 500' WHEN total < 1500 THEN '500 a 1500' ELSE 'acima de 1500' END AS faixa, COUNT(*) AS pedidos FROM (SELECT pedido_id, SUM(quantidade * preco_unitario) AS total FROM itens_pedido GROUP BY pedido_id) t GROUP BY faixa ORDER BY faixa;`),
    S(r`Mostre os ~nome~ dos produtos e quanto cada um representa do **total de unidades vendidas** em % (1 casa) — junte ~produtos~ a uma derivada de unidades por produto e divida pelo total (~SELECT SUM(quantidade) ...~). Top 5 (colunas ~nome~, ~pct~), desempate ~nome~.`, '', r`SELECT pr.nome, ROUND(100.0 * t.un / (SELECT SUM(quantidade) FROM itens_pedido), 1) AS pct FROM produtos pr JOIN (SELECT produto_id, SUM(quantidade) AS un FROM itens_pedido GROUP BY produto_id) t ON t.produto_id = pr.id ORDER BY pct DESC, pr.nome LIMIT 5;`),
    Q('Toda subconsulta no FROM...', ['Precisa de um apelido', 'Não pode ter GROUP BY', 'Só pode ter uma coluna', 'Não pode ser juntada'], 0, 'Em muitos bancos o apelido é obrigatório; é boa prática sempre dar um.'),
  ]),

  L('cte', 'CTEs: a cláusula WITH', r`
## Consultas com nomes
Uma **CTE** (Common Table Expression) dá um nome a uma subconsulta no início, deixando o código **legível** e reutilizável:

@sql
WITH receita_pedido AS (
  SELECT pedido_id, SUM(quantidade * preco_unitario) AS total
  FROM itens_pedido
  GROUP BY pedido_id
)
SELECT ROUND(AVG(total), 2) AS ticket_medio, MAX(total) AS maior
FROM receita_pedido;
@
---
## Várias CTEs encadeadas
Separe por vírgula; as de baixo podem usar as de cima:

@sql
WITH mensal AS (
  SELECT strftime('%Y-%m', p.data_pedido) AS mes,
         SUM(i.quantidade * i.preco_unitario) AS receita
  FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id
  GROUP BY mes
),
media AS (SELECT AVG(receita) AS m FROM mensal)
SELECT mes, ROUND(receita, 2) AS receita
FROM mensal, media
WHERE receita > m
ORDER BY mes;
@

> 💡 Escreva consultas complexas como uma **receita em etapas**: cada CTE faz um passo. É o jeito profissional.
`, [
    S(r`Reescreva com CTE: calcule o **ticket médio** (2 casas): CTE ~receita_pedido~ (total por pedido) e depois a média.`, '', r`WITH receita_pedido AS (SELECT pedido_id, SUM(quantidade * preco_unitario) AS total FROM itens_pedido GROUP BY pedido_id) SELECT ROUND(AVG(total), 2) FROM receita_pedido;`),
    S(r`Mostre os **meses com receita acima da média mensal** (~mes~ ~'%Y-%m'~, ~receita~ 2 casas), em ordem cronológica. Considere todos os pedidos. Use uma CTE ~mensal~.`, '', r`WITH mensal AS (SELECT strftime('%Y-%m', p.data_pedido) AS mes, SUM(i.quantidade * i.preco_unitario) AS receita FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id GROUP BY mes) SELECT mes, ROUND(receita, 2) AS receita FROM mensal WHERE receita > (SELECT AVG(receita) FROM mensal) ORDER BY mes;`),
    S(r`Com **duas CTEs** (~gasto~: gasto por cliente; ~qtd~: pedidos por cliente), mostre ~nome~, ~pedidos~ e ~gasto~ (2 casas) dos 5 clientes com maior gasto (desempate ~nome~).`, '', r`WITH gasto AS (SELECT p.cliente_id, ROUND(SUM(i.quantidade * i.preco_unitario), 2) AS g FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id GROUP BY p.cliente_id), qtd AS (SELECT cliente_id, COUNT(*) AS n FROM pedidos GROUP BY cliente_id) SELECT c.nome, qtd.n AS pedidos, gasto.g AS gasto FROM clientes c JOIN gasto ON gasto.cliente_id = c.id JOIN qtd ON qtd.cliente_id = c.id ORDER BY gasto.g DESC, c.nome LIMIT 5;`),
    S(r`Quais **clientes gastaram acima da média de gasto por cliente**? Mostre ~nome~ e ~gasto~ (2 casas), ordenado por ~gasto~ desc e ~nome~.`, '', r`WITH gasto AS (SELECT p.cliente_id, SUM(i.quantidade * i.preco_unitario) AS g FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id GROUP BY p.cliente_id) SELECT c.nome, ROUND(gasto.g, 2) AS gasto FROM clientes c JOIN gasto ON gasto.cliente_id = c.id WHERE gasto.g > (SELECT AVG(g) FROM gasto) ORDER BY gasto.g DESC, c.nome;`),
    S(r`Mostre os **produtos com receita acima da média das receitas por produto**: ~nome~, ~receita~ (2 casas), por ~receita~ desc e ~nome~.`, '', r`WITH rec AS (SELECT produto_id, SUM(quantidade * preco_unitario) AS r FROM itens_pedido GROUP BY produto_id) SELECT pr.nome, ROUND(rec.r, 2) AS receita FROM produtos pr JOIN rec ON rec.produto_id = pr.id WHERE rec.r > (SELECT AVG(r) FROM rec) ORDER BY rec.r DESC, pr.nome;`),
    S(r`Mostre o **desempenho dos vendedores**: ~nome~, ~pedidos~ e ~receita~ (2 casas) por vendedor (pedidos com ~vendedor_id~), do maior para o menor ~receita~. Use uma CTE de receita por pedido.`, '', r`WITH rp AS (SELECT pedido_id, SUM(quantidade * preco_unitario) AS total FROM itens_pedido GROUP BY pedido_id) SELECT f.nome, COUNT(*) AS pedidos, ROUND(SUM(rp.total), 2) AS receita FROM pedidos p JOIN rp ON rp.pedido_id = p.id JOIN funcionarios f ON f.id = p.vendedor_id GROUP BY f.id, f.nome ORDER BY SUM(rp.total) DESC, f.nome;`),
    Q('Qual o principal benefício das CTEs?', ['Sempre deixam a consulta mais rápida', 'Organizam a consulta em etapas nomeadas e legíveis', 'Gravam dados no banco', 'Substituem índices'], 1, 'O foco é legibilidade e reaproveitamento dentro da mesma consulta.'),
  ]),

  L('conjuntos', 'UNION, INTERSECT e EXCEPT', r`
## Empilhando e comparando resultados
Operações de conjunto combinam **resultados de dois SELECTs** com o mesmo número de colunas:

- ~UNION~: junta e **remove duplicados**
- ~UNION ALL~: junta **mantendo tudo** (mais rápido)
- ~INTERSECT~: só o que aparece nos **dois**
- ~EXCEPT~: o que está no primeiro e **não** no segundo

@sql
SELECT nome FROM clientes
UNION
SELECT nome FROM funcionarios
ORDER BY nome
LIMIT 8;
@
---
## Quem comprou nos dois anos?
@sql
SELECT cliente_id FROM pedidos WHERE strftime('%Y', data_pedido) = '2023'
INTERSECT
SELECT cliente_id FROM pedidos WHERE strftime('%Y', data_pedido) = '2024';
@

Troque por ~EXCEPT~ para achar quem comprou em 2023 e **sumiu** em 2024 — uma análise clássica de **churn**.

> 💡 O ~ORDER BY~ vai uma vez só, no final de toda a combinação.
`, [
    S(r`Liste todos os **nomes distintos** de pessoas do sistema (~clientes~ e ~funcionarios~ juntos), ordenados, 10 primeiros.`, '', r`SELECT nome FROM clientes UNION SELECT nome FROM funcionarios ORDER BY nome LIMIT 10;`),
    S(r`Empilhe ~nome~ e uma coluna ~tipo~ (~'cliente'~ ou ~'funcionario'~) com ~UNION ALL~, ordenando por ~tipo~, ~nome~, e mostrando 8 linhas.`, '', r`SELECT nome, 'cliente' AS tipo FROM clientes UNION ALL SELECT nome, 'funcionario' FROM funcionarios ORDER BY tipo, nome LIMIT 8;`),
    S(r`Quais ~cliente_id~ compraram em **2023 e também em 2024**? (~INTERSECT~), ordenado.`, '', r`SELECT cliente_id FROM pedidos WHERE strftime('%Y', data_pedido) = '2023' INTERSECT SELECT cliente_id FROM pedidos WHERE strftime('%Y', data_pedido) = '2024' ORDER BY cliente_id;`),
    S(r`Quais ~cliente_id~ compraram em **2023 mas não em 2024**? (~EXCEPT~), ordenado.`, '', r`SELECT cliente_id FROM pedidos WHERE strftime('%Y', data_pedido) = '2023' EXCEPT SELECT cliente_id FROM pedidos WHERE strftime('%Y', data_pedido) = '2024' ORDER BY cliente_id;`),
    S(r`Quais ~id~ de clientes **não têm nenhum evento** de navegação? (~SELECT id FROM clientes EXCEPT SELECT cliente_id FROM eventos~), ordenado.`, '', r`SELECT id FROM clientes EXCEPT SELECT cliente_id FROM eventos ORDER BY id;`),
    S(r`Quais clientes **visualizaram** produtos e **compraram** (tipos ~'visualizou'~ e ~'comprou'~ em ~eventos~)? Mostre ~cliente_id~ ordenado (~INTERSECT~).`, '', r`SELECT cliente_id FROM eventos WHERE tipo = 'visualizou' INTERSECT SELECT cliente_id FROM eventos WHERE tipo = 'comprou' ORDER BY cliente_id;`),
    Q('Qual a diferença entre ~UNION~ e ~UNION ALL~?', ['UNION remove duplicados; UNION ALL mantém todas as linhas', 'UNION é mais lento sempre', 'UNION ALL só funciona com números', 'Não há diferença'], 0, 'UNION faz um DISTINCT no resultado; UNION ALL não.'),
  ]),

  L('recursivo', 'CTEs recursivas', r`
## Consultas que se repetem
Uma CTE recursiva tem duas partes ligadas por ~UNION ALL~:

1. **Âncora**: o ponto de partida
2. **Parte recursiva**: gera o próximo nível a partir do anterior, até a condição de parada

@sql
WITH RECURSIVE n(x) AS (
  SELECT 1
  UNION ALL
  SELECT x + 1 FROM n WHERE x < 10
)
SELECT x FROM n;
@
---
## Hierarquias (organograma)
@sql
WITH RECURSIVE org(id, nome, nivel) AS (
  SELECT id, nome, 0 FROM funcionarios WHERE gerente_id IS NULL
  UNION ALL
  SELECT f.id, f.nome, o.nivel + 1
  FROM funcionarios f JOIN org o ON f.gerente_id = o.id
)
SELECT nome, nivel FROM org ORDER BY nivel, nome;
@

Também é a forma de **gerar calendários** para encontrar dias sem vendas.

> ⚠️ Sempre tenha uma condição de parada; senão a consulta roda para sempre (o app interrompe após alguns segundos).
`, [
    S(r`Gere os números de **1 a 10** com uma CTE recursiva (uma coluna).`, '', r`WITH RECURSIVE n(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM n WHERE x < 10) SELECT x FROM n;`),
    S(r`Gere os quadrados dos números de 1 a 8 (duas colunas: ~n~ e ~quadrado~).`, '', r`WITH RECURSIVE n(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM n WHERE x < 8) SELECT x, x * x FROM n;`),
    S(r`Gere as **datas de 2024-12-25 a 2024-12-31** (uma coluna ~dia~). Dica: ~date(dia, '+1 day')~.`, '', r`WITH RECURSIVE d(dia) AS (SELECT '2024-12-25' UNION ALL SELECT date(dia, '+1 day') FROM d WHERE dia < '2024-12-31') SELECT dia FROM d;`),
    S(r`Mostre o **organograma**: ~nome~ e ~nivel~ (0 = diretoria) de todos os funcionários, ordenado por ~nivel~ e ~nome~.`, '', r`WITH RECURSIVE org(id, nome, nivel) AS (SELECT id, nome, 0 FROM funcionarios WHERE gerente_id IS NULL UNION ALL SELECT f.id, f.nome, o.nivel + 1 FROM funcionarios f JOIN org o ON f.gerente_id = o.id) SELECT nome, nivel FROM org ORDER BY nivel, nome;`),
    S(r`Quantas pessoas existem **abaixo** (diretas e indiretas) do funcionário de ~id~ 3 (Gerente de TI)? Uma linha, uma coluna.`, '', r`WITH RECURSIVE sub(id) AS (SELECT id FROM funcionarios WHERE gerente_id = 3 UNION ALL SELECT f.id FROM funcionarios f JOIN sub s ON f.gerente_id = s.id) SELECT COUNT(*) FROM sub;`),
    S(r`Mostre **todos os dias de dezembro/2024** e quantos pedidos cada um teve (0 se nenhum): colunas ~dia~, ~pedidos~, ordenado por ~dia~. Use calendário recursivo + ~LEFT JOIN~.`, '', r`WITH RECURSIVE d(dia) AS (SELECT '2024-12-01' UNION ALL SELECT date(dia, '+1 day') FROM d WHERE dia < '2024-12-31') SELECT d.dia, COUNT(p.id) AS pedidos FROM d LEFT JOIN pedidos p ON p.data_pedido = d.dia GROUP BY d.dia ORDER BY d.dia;`),
    S(r`Gere os **10 primeiros números de Fibonacci** (0, 1, 1, 2...) com colunas ~i~ e ~fib~ (~i~ de 1 a 10). Use colunas ~(i, a, b)~ na CTE.`, '', r`WITH RECURSIVE f(i, a, b) AS (SELECT 1, 0, 1 UNION ALL SELECT i + 1, b, a + b FROM f WHERE i < 10) SELECT i, a AS fib FROM f;`),
    Q('Qual é a função da condição ~WHERE x < 10~ na parte recursiva?', ['Filtrar dados', 'Ser a condição de parada da recursão', 'Ordenar', 'Nada'], 1, 'Sem ela a recursão nunca terminaria.'),
  ]),
]);

M('sql', 's6', '🪟', 'Window functions', 'Rankings, totais acumulados, comparações entre linhas e médias móveis', [
  L('rank', 'Rankings: ROW_NUMBER, RANK e DENSE_RANK', r`
## Funções de janela
Diferente do ~GROUP BY~ (que **colapsa** linhas), uma window function calcula algo "olhando" para um grupo de linhas **sem eliminá-las**. A sintaxe: ~função() OVER (PARTITION BY ... ORDER BY ...)~.

@sql
SELECT nome, preco,
       ROW_NUMBER() OVER (ORDER BY preco DESC, nome) AS posicao
FROM produtos
LIMIT 5;
@

- ~PARTITION BY~: reinicia o cálculo para cada grupo (opcional)
- ~ORDER BY~: define a ordem dentro da janela
---
## Os três rankings
- ~ROW_NUMBER~: 1, 2, 3, 4 (sempre sequencial)
- ~RANK~: 1, 1, 3, 4 (empates dividem a posição e **pula**)
- ~DENSE_RANK~: 1, 1, 2, 3 (empates, **sem pular**)

@sql
SELECT nome, categoria_id, preco,
       RANK() OVER (PARTITION BY categoria_id ORDER BY preco DESC) AS rk
FROM produtos
ORDER BY categoria_id, rk;
@
---
## Top-N por grupo
Não dá para usar window function no ~WHERE~ (ela é calculada depois). Use uma CTE/subconsulta:

@sql
WITH r AS (
  SELECT nome, categoria_id, preco,
         ROW_NUMBER() OVER (PARTITION BY categoria_id ORDER BY preco DESC) AS rn
  FROM produtos
)
SELECT * FROM r WHERE rn <= 2 ORDER BY categoria_id, rn;
@
`, [
    S(r`Numere os produtos do **mais caro ao mais barato** (~ROW_NUMBER~, desempate ~nome~): colunas ~nome~, ~preco~, ~posicao~. Mostre os 5 primeiros.`, '', r`SELECT nome, preco, ROW_NUMBER() OVER (ORDER BY preco DESC, nome) AS posicao FROM produtos ORDER BY posicao LIMIT 5;`),
    S(r`Para cada produto mostre ~nome~, ~categoria_id~ e o **ranking de preço dentro da categoria** (~RANK~, do mais caro ao mais barato, apelido ~rk~). Ordene por ~categoria_id~, ~rk~, ~nome~.`, '', r`SELECT nome, categoria_id, RANK() OVER (PARTITION BY categoria_id ORDER BY preco DESC) AS rk FROM produtos ORDER BY categoria_id, rk, nome;`),
    S(r`Mostre os **2 produtos mais caros de cada categoria**: ~categoria_id~, ~nome~, ~preco~. Ordene por ~categoria_id~ e ~preco~ desc.`, '', r`WITH r AS (SELECT categoria_id, nome, preco, ROW_NUMBER() OVER (PARTITION BY categoria_id ORDER BY preco DESC, nome) AS rn FROM produtos) SELECT categoria_id, nome, preco FROM r WHERE rn <= 2 ORDER BY categoria_id, preco DESC, nome;`),
    S(r`Mostre ~departamento~, ~nome~, ~salario~ e o ~DENSE_RANK~ do salário **dentro do departamento** (maior = 1), ordenado por ~departamento~, ranking, ~nome~.`, '', r`SELECT departamento, nome, salario, DENSE_RANK() OVER (PARTITION BY departamento ORDER BY salario DESC) AS rk FROM funcionarios ORDER BY departamento, rk, nome;`),
    S(r`Mostre o **último pedido de cada cliente**: ~cliente_id~, ~id~ (do pedido) e ~data_pedido~. Ordene por ~cliente_id~, 10 linhas. (~ROW_NUMBER~ particionado por cliente, ordenado por data desc e id desc.)`, '', r`WITH r AS (SELECT cliente_id, id, data_pedido, ROW_NUMBER() OVER (PARTITION BY cliente_id ORDER BY data_pedido DESC, id DESC) AS rn FROM pedidos) SELECT cliente_id, id, data_pedido FROM r WHERE rn = 1 ORDER BY cliente_id LIMIT 10;`),
    S(r`Mostre o **primeiro pedido** de cada cliente (~cliente_id~, ~data_pedido~, desempate por ~id~), ordenado por ~cliente_id~, 10 linhas.`, '', r`WITH r AS (SELECT cliente_id, data_pedido, ROW_NUMBER() OVER (PARTITION BY cliente_id ORDER BY data_pedido, id) AS rn FROM pedidos) SELECT cliente_id, data_pedido FROM r WHERE rn = 1 ORDER BY cliente_id LIMIT 10;`),
    Q('Para os salários 5000, 5000, 4000, qual sequência o ~RANK()~ (decrescente) produz?', ['1, 2, 3', '1, 1, 2', '1, 1, 3', '1, 2, 2'], 2, 'RANK dá empate (1, 1) e pula para 3. DENSE_RANK daria 1, 1, 2.'),
  ]),

  L('agregadas', 'Agregações em janelas: % do total e acumulados', r`
## Agregar sem colapsar
Qualquer agregação (~SUM~, ~AVG~, ~COUNT~...) pode virar window function com ~OVER~. Cada linha continua aparecendo, agora com o valor do grupo ao lado:

@sql
SELECT nome, departamento, salario,
       ROUND(AVG(salario) OVER (PARTITION BY departamento), 2) AS media_depto,
       ROUND(salario - AVG(salario) OVER (PARTITION BY departamento), 2) AS dif
FROM funcionarios
ORDER BY id;
@
---
## % do total e total acumulado
~SUM(x) OVER ()~ (janela vazia) = soma de **todas** as linhas. Com ~ORDER BY~ vira **acumulado** (running total):

@sql
WITH mensal AS (
  SELECT strftime('%Y-%m', p.data_pedido) AS mes,
         SUM(i.quantidade * i.preco_unitario) AS receita
  FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id
  GROUP BY mes
)
SELECT mes,
       ROUND(receita, 2) AS receita,
       ROUND(100.0 * receita / SUM(receita) OVER (), 1) AS pct_total,
       ROUND(SUM(receita) OVER (ORDER BY mes), 2) AS acumulado
FROM mensal
ORDER BY mes
LIMIT 6;
@
`, [
    S(r`Mostre ~nome~, ~departamento~, ~salario~ e a **média salarial do departamento** (~media_depto~, 2 casas) de cada funcionário, ordenado por ~id~.`, '', r`SELECT nome, departamento, salario, ROUND(AVG(salario) OVER (PARTITION BY departamento), 2) AS media_depto FROM funcionarios ORDER BY id;`),
    S(r`Mostre ~nome~, ~salario~ e a **diferença para a média do departamento** (~dif~, 2 casas), só dos funcionários da **TI**, ordenado por ~dif~ desc e ~nome~.`, '', r`SELECT nome, salario, ROUND(salario - AVG(salario) OVER (PARTITION BY departamento), 2) AS dif FROM funcionarios WHERE departamento = 'TI' ORDER BY dif DESC, nome;`),
    S(r`Mostre a **receita por categoria** com a **participação %** de cada uma no total (1 casa): ~categoria~, ~receita~ (2 casas), ~pct~. Ordene por ~receita~ desc. (CTE + ~SUM() OVER ()~)`, '', r`WITH c AS (SELECT ca.nome AS categoria, SUM(i.quantidade * i.preco_unitario) AS receita FROM itens_pedido i JOIN produtos pr ON pr.id = i.produto_id JOIN categorias ca ON ca.id = pr.categoria_id GROUP BY ca.nome) SELECT categoria, ROUND(receita, 2) AS receita, ROUND(100.0 * receita / SUM(receita) OVER (), 1) AS pct FROM c ORDER BY receita DESC;`),
    S(r`Mostre a **receita mensal** e o **acumulado** (running total) em ordem cronológica: ~mes~, ~receita~ e ~acumulado~ (2 casas), 8 primeiros meses.`, '', r`WITH m AS (SELECT strftime('%Y-%m', p.data_pedido) AS mes, SUM(i.quantidade * i.preco_unitario) AS receita FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id GROUP BY mes) SELECT mes, ROUND(receita, 2) AS receita, ROUND(SUM(receita) OVER (ORDER BY mes), 2) AS acumulado FROM m ORDER BY mes LIMIT 8;`),
    S(r`Mostre a **base de clientes acumulada**: para cada mês de cadastro (~'%Y-%m'~) o número de ~novos~ e o ~total~ acumulado. Ordem cronológica, 8 primeiros meses.`, '', r`WITH n AS (SELECT strftime('%Y-%m', data_cadastro) AS mes, COUNT(*) AS novos FROM clientes GROUP BY mes) SELECT mes, novos, SUM(novos) OVER (ORDER BY mes) AS total FROM n ORDER BY mes LIMIT 8;`),
    S(r`Mostre cada ~produto~ da categoria **'Games'** (~nome~, ~preco~) e quanto ele representa do **preço total** da categoria em % (1 casa, ~pct~), ordenado por ~preco~ desc e ~nome~.`, '', r`SELECT pr.nome, pr.preco, ROUND(100.0 * pr.preco / SUM(pr.preco) OVER (), 1) AS pct FROM produtos pr JOIN categorias ca ON ca.id = pr.categoria_id WHERE ca.nome = 'Games' ORDER BY pr.preco DESC, pr.nome;`),
    Q('O que ~SUM(valor) OVER (ORDER BY mes)~ calcula?', ['A soma total em todas as linhas', 'O total acumulado até o mês de cada linha', 'A soma só do mês atual', 'A média'], 1, 'Com ORDER BY dentro do OVER, a janela vai da primeira linha até a atual: um running total.'),
  ]),

  L('lag', 'LAG e LEAD: comparando com linhas vizinhas', r`
## Olhando para trás e para frente
- ~LAG(coluna, n)~: valor de **n linhas antes** (padrão 1)
- ~LEAD(coluna, n)~: valor de **n linhas depois**

@sql
WITH m AS (
  SELECT strftime('%Y-%m', p.data_pedido) AS mes,
         SUM(i.quantidade * i.preco_unitario) AS receita
  FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id
  GROUP BY mes
)
SELECT mes,
       ROUND(receita, 2) AS receita,
       ROUND(LAG(receita) OVER (ORDER BY mes), 2) AS mes_anterior,
       ROUND(100.0 * (receita - LAG(receita) OVER (ORDER BY mes)) / LAG(receita) OVER (ORDER BY mes), 1) AS var_pct
FROM m
ORDER BY mes
LIMIT 6;
@

A primeira linha não tem anterior: vem ~NULL~. É a base da **variação mês a mês (MoM)**.
---
## Intervalos entre eventos
Com ~PARTITION BY~, compare dentro de cada cliente — por exemplo, os dias entre pedidos consecutivos:

@sql
SELECT cliente_id, data_pedido,
       CAST(julianday(data_pedido) - julianday(LAG(data_pedido) OVER (PARTITION BY cliente_id ORDER BY data_pedido, id)) AS INTEGER) AS dias_desde_anterior
FROM pedidos
WHERE cliente_id <= 3
ORDER BY cliente_id, data_pedido, id;
@
`, [
    S(r`Mostre a **receita mensal** e a do **mês anterior**: ~mes~, ~receita~, ~anterior~ (2 casas; NULL no primeiro). Ordem cronológica, 6 primeiros.`, '', r`WITH m AS (SELECT strftime('%Y-%m', p.data_pedido) AS mes, SUM(i.quantidade * i.preco_unitario) AS receita FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id GROUP BY mes) SELECT mes, ROUND(receita, 2) AS receita, ROUND(LAG(receita) OVER (ORDER BY mes), 2) AS anterior FROM m ORDER BY mes LIMIT 6;`),
    S(r`Calcule a **variação % mês a mês** da receita (1 casa): ~mes~, ~var_pct~. Ordem cronológica; mostre **só os meses que têm mês anterior**, 8 primeiros.`, '', r`WITH m AS (SELECT strftime('%Y-%m', p.data_pedido) AS mes, SUM(i.quantidade * i.preco_unitario) AS receita FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id GROUP BY mes), v AS (SELECT mes, ROUND(100.0 * (receita - LAG(receita) OVER (ORDER BY mes)) / LAG(receita) OVER (ORDER BY mes), 1) AS var_pct FROM m) SELECT mes, var_pct FROM v WHERE var_pct IS NOT NULL ORDER BY mes LIMIT 8;`),
    S(r`Para os clientes de ~id~ 1 a 3 mostre ~cliente_id~, ~data_pedido~ e os **dias desde o pedido anterior** do mesmo cliente (~dias~, inteiro; NULL no primeiro). Ordene por ~cliente_id~, ~data_pedido~, ~id~.`, '', r`SELECT cliente_id, data_pedido, CAST(julianday(data_pedido) - julianday(LAG(data_pedido) OVER (PARTITION BY cliente_id ORDER BY data_pedido, id)) AS INTEGER) AS dias FROM pedidos WHERE cliente_id <= 3 ORDER BY cliente_id, data_pedido, id;`),
    S(r`Para cada produto (ordenado por ~preco~ e ~id~) mostre ~nome~, ~preco~ e o ~preco~ do **próximo mais caro** (~LEAD~, apelido ~proximo~). 8 primeiros.`, '', r`SELECT nome, preco, LEAD(preco) OVER (ORDER BY preco, id) AS proximo FROM produtos ORDER BY preco, id LIMIT 8;`),
    S(r`Em quantos **meses** a receita **cresceu** em relação ao mês anterior? Uma linha, uma coluna. (CTE com ~LAG~ e depois ~COUNT~.)`, '', r`WITH m AS (SELECT strftime('%Y-%m', p.data_pedido) AS mes, SUM(i.quantidade * i.preco_unitario) AS receita FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id GROUP BY mes), v AS (SELECT receita, LAG(receita) OVER (ORDER BY mes) AS ant FROM m) SELECT COUNT(*) FROM v WHERE receita > ant;`),
    S(r`Qual o **intervalo médio, em dias, entre pedidos consecutivos** de um mesmo cliente? (2 casas; ignore a primeira compra de cada cliente.)`, '', r`WITH d AS (SELECT julianday(data_pedido) - julianday(LAG(data_pedido) OVER (PARTITION BY cliente_id ORDER BY data_pedido, id)) AS dias FROM pedidos) SELECT ROUND(AVG(dias), 2) FROM d WHERE dias IS NOT NULL;`),
    Q('O que ~LAG(x)~ devolve na **primeira** linha da janela?', ['0', 'NULL', 'O próprio x', 'Erro'], 1, 'Não existe linha anterior, então o resultado é NULL (a menos que você informe um valor padrão: LAG(x, 1, 0)).'),
  ]),

  L('janelas-extra', 'NTILE, FIRST_VALUE, médias móveis e mediana', r`
## NTILE: dividir em faixas iguais
~NTILE(4)~ distribui as linhas em 4 grupos de tamanho parecido (quartis); ~NTILE(10)~ dá decis.

@sql
SELECT nome, preco, NTILE(4) OVER (ORDER BY preco, id) AS quartil
FROM produtos
ORDER BY preco, id
LIMIT 8;
@
---
## Quadro (frame) e média móvel
Controle quais linhas entram no cálculo com ~ROWS BETWEEN~:

@sql
WITH m AS (
  SELECT strftime('%Y-%m', data_pedido) AS mes, COUNT(*) AS pedidos
  FROM pedidos GROUP BY mes
)
SELECT mes, pedidos,
       ROUND(AVG(pedidos) OVER (ORDER BY mes ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS media_movel_3m
FROM m ORDER BY mes LIMIT 6;
@

~FIRST_VALUE(x) OVER (...)~ pega o primeiro valor da janela — por exemplo, o produto mais barato da categoria.
---
## Mediana (muito pedida em entrevistas)
SQLite não tem ~MEDIAN()~. Truque: numere as linhas e pegue a(s) do meio:

@sql
WITH r AS (
  SELECT preco, ROW_NUMBER() OVER (ORDER BY preco, id) AS rn,
         COUNT(*) OVER () AS n
  FROM produtos
)
SELECT AVG(preco) AS mediana FROM r WHERE rn IN ((n + 1) / 2, (n + 2) / 2);
@
`, [
    S(r`Divida os produtos em **4 quartis de preço** (~NTILE(4)~, ordem ~preco~, ~id~): ~nome~, ~preco~, ~quartil~, ordenado por ~preco~ e ~id~, 8 primeiros.`, '', r`SELECT nome, preco, NTILE(4) OVER (ORDER BY preco, id) AS quartil FROM produtos ORDER BY preco, id LIMIT 8;`),
    S(r`Calcule a **média móvel de 3 meses** da quantidade de pedidos (2 casas): ~mes~, ~pedidos~, ~media_movel~. Ordem cronológica, 8 primeiros.`, '', r`WITH m AS (SELECT strftime('%Y-%m', data_pedido) AS mes, COUNT(*) AS pedidos FROM pedidos GROUP BY mes) SELECT mes, pedidos, ROUND(AVG(pedidos) OVER (ORDER BY mes ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS media_movel FROM m ORDER BY mes LIMIT 8;`),
    S(r`Para cada produto mostre ~nome~, ~categoria_id~ e o **nome do produto mais barato da sua categoria** (~FIRST_VALUE~, apelido ~mais_barato~, janela ordenada por ~preco~, ~id~). Ordene por ~id~, 8 linhas.`, '', r`SELECT nome, categoria_id, FIRST_VALUE(nome) OVER (PARTITION BY categoria_id ORDER BY preco, id) AS mais_barato FROM produtos ORDER BY id LIMIT 8;`),
    S(r`Calcule a **mediana do preço** dos produtos (uma linha, uma coluna), com o truque do ~ROW_NUMBER~.`, '', r`WITH r AS (SELECT preco, ROW_NUMBER() OVER (ORDER BY preco, id) AS rn, COUNT(*) OVER () AS n FROM produtos) SELECT AVG(preco) FROM r WHERE rn IN ((n + 1) / 2, (n + 2) / 2);`),
    S(r`**Pareto de clientes**: classifique os clientes que compraram em **decis de gasto** (~NTILE(10)~, maior gasto = decil 1) e mostre por ~decil~: quantos ~clientes~ e a ~receita~ (2 casas). Ordenado por ~decil~.`, '', r`WITH g AS (SELECT p.cliente_id, SUM(i.quantidade * i.preco_unitario) AS gasto FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id GROUP BY p.cliente_id), d AS (SELECT gasto, NTILE(10) OVER (ORDER BY gasto DESC, cliente_id) AS decil FROM g) SELECT decil, COUNT(*) AS clientes, ROUND(SUM(gasto), 2) AS receita FROM d GROUP BY decil ORDER BY decil;`),
    S(r`Para os clientes de ~id~ 1 e 2, mostre ~cliente_id~, ~id~ do pedido e a **contagem acumulada de pedidos** do cliente (~COUNT(*) OVER (PARTITION BY cliente_id ORDER BY data_pedido, id)~), apelido ~n~. Ordene por ~cliente_id~, ~data_pedido~, ~id~.`, '', r`SELECT cliente_id, id, COUNT(*) OVER (PARTITION BY cliente_id ORDER BY data_pedido, id) AS n FROM pedidos WHERE cliente_id <= 2 ORDER BY cliente_id, data_pedido, id;`),
    Q('Qual quadro (frame) calcula uma média móvel dos 3 últimos valores (atual + 2 anteriores)?', ['ROWS BETWEEN 3 PRECEDING AND CURRENT ROW', 'ROWS BETWEEN 2 PRECEDING AND CURRENT ROW', 'ROWS BETWEEN CURRENT ROW AND 2 FOLLOWING', 'ROWS UNBOUNDED PRECEDING'], 1, '2 anteriores + a linha atual = 3 valores.'),
  ]),
]);

M('sql', 's7', '🛠️', 'Criando e modificando dados', 'INSERT, UPDATE, DELETE, CREATE TABLE, views, índices e transações', [
  L('insert', 'INSERT: inserindo dados', r`
## Linhas novas
@pyx
INSERT INTO categorias (nome) VALUES ('Pet');
@

Liste **sempre** as colunas: o código continua certo se a tabela ganhar colunas novas. O ~id~ (chave primária autoincrementada) é gerado pelo banco.

Várias linhas de uma vez:

@pyx
INSERT INTO categorias (nome) VALUES ('Pet'), ('Brinquedos');
@
---
## INSERT ... SELECT e UPSERT
Copie dados de outra consulta:

@pyx
INSERT INTO top_produtos SELECT nome, preco FROM produtos ORDER BY preco DESC LIMIT 3;
@

**UPSERT**: insere e, se a chave já existir, atualiza:

@pyx
INSERT INTO categorias (id, nome) VALUES (1, 'Tecnologia')
ON CONFLICT(id) DO UPDATE SET nome = excluded.nome;
@

> 💡 Aqui cada execução recomeça do banco original, então você pode alterar à vontade. Para conferir, os exercícios comparam o **estado final** das tabelas com o esperado.
`, [
    SD(r`Insira a categoria ~'Pet'~ na tabela ~categorias~ (só a coluna ~nome~).`, '', r`INSERT INTO categorias (nome) VALUES ('Pet');`, 'SELECT id, nome FROM categorias ORDER BY id', 'INSERT INTO categorias (nome) VALUES (...)'),
    SD(r`Insira **duas** categorias de uma vez: ~'Pet'~ e ~'Brinquedos'~ (nessa ordem).`, '', r`INSERT INTO categorias (nome) VALUES ('Pet'), ('Brinquedos');`, 'SELECT id, nome FROM categorias ORDER BY id'),
    SD(r`Insira o produto ~'Ração Premium'~, categoria ~3~, preço ~129.9~, custo ~70~, estoque ~40~ (informe todas as colunas, menos o ~id~).`, '', r`INSERT INTO produtos (nome, categoria_id, preco, custo, estoque) VALUES ('Ração Premium', 3, 129.9, 70, 40);`, 'SELECT id, nome, categoria_id, preco, custo, estoque FROM produtos ORDER BY id DESC LIMIT 3'),
    SD(r`Já existe a tabela ~top_produtos(nome, preco)~ (criada para você). Preencha-a com os **3 produtos mais caros** usando ~INSERT ... SELECT~.`, 'CREATE TABLE top_produtos (nome TEXT, preco REAL);\n', r`CREATE TABLE top_produtos (nome TEXT, preco REAL);
INSERT INTO top_produtos SELECT nome, preco FROM produtos ORDER BY preco DESC LIMIT 3;`, 'SELECT nome, preco FROM top_produtos ORDER BY preco DESC, nome', 'Mantenha a linha CREATE TABLE e acrescente o INSERT ... SELECT.'),
    SD(r`**UPSERT**: tente inserir ~(id=1, nome='Tecnologia')~ em ~categorias~ e, em caso de conflito de ~id~, **atualize o nome** (~ON CONFLICT(id) DO UPDATE SET nome = excluded.nome~).`, '', r`INSERT INTO categorias (id, nome) VALUES (1, 'Tecnologia') ON CONFLICT(id) DO UPDATE SET nome = excluded.nome;`, 'SELECT id, nome FROM categorias ORDER BY id'),
    S(r`~RETURNING~ devolve as linhas inseridas. Insira ~'Pet'~ em ~categorias~ e retorne ~id~ e ~nome~ com ~RETURNING id, nome~.`, '', r`INSERT INTO categorias (nome) VALUES ('Pet') RETURNING id, nome;`, 'Acrescente RETURNING id, nome ao final do INSERT.'),
    Q('Por que é boa prática listar as colunas no ~INSERT~?', ['Porque é obrigatório', 'Porque o código não quebra se a tabela ganhar/ reordenar colunas', 'Porque é mais rápido', 'Para evitar duplicados'], 1, 'Sem a lista, a ordem dos valores depende da estrutura atual da tabela.'),
  ]),

  L('update', 'UPDATE e DELETE', r`
## Alterando linhas
@pyx
UPDATE produtos SET preco = preco * 1.10 WHERE categoria_id = 4;
@

> ⚠️ **Sem ~WHERE~, o UPDATE (ou DELETE) afeta TODAS as linhas!** Antes de alterar, rode um ~SELECT~ com o mesmo ~WHERE~ para ver o que será atingido.

Você pode atualizar várias colunas e usar ~CASE~:

@pyx
UPDATE produtos
SET estoque = estoque + 10,
    preco   = CASE WHEN preco < 100 THEN preco * 1.05 ELSE preco END
WHERE categoria_id = 1;
@
---
## Apagando linhas
@pyx
DELETE FROM eventos WHERE tipo = 'visualizou';
@

Com chaves estrangeiras ativas, não dá para apagar um pedido que ainda tem itens: apague os **filhos primeiro** (ou use ~ON DELETE CASCADE~ na criação da tabela).

> 💡 Em sistemas reais, muitas equipes preferem "exclusão lógica" (uma coluna ~ativo~) em vez de apagar dados.
`, [
    SD(r`Aumente em **10%** o preço dos produtos da categoria **4** (Esporte).`, '', r`UPDATE produtos SET preco = preco * 1.10 WHERE categoria_id = 4;`, 'SELECT id, ROUND(preco, 2) FROM produtos ORDER BY id'),
    SD(r`Reponha o estoque: produtos com ~estoque = 0~ devem passar a ter ~50~.`, '', r`UPDATE produtos SET estoque = 50 WHERE estoque = 0;`, 'SELECT id, estoque FROM produtos ORDER BY id'),
    SD(r`Dê **5% de aumento** (~salario * 1.05~) aos funcionários do departamento ~'TI'~.`, '', r`UPDATE funcionarios SET salario = salario * 1.05 WHERE departamento = 'TI';`, 'SELECT id, ROUND(salario, 2) FROM funcionarios ORDER BY id'),
    SD(r`Marque como ~'cancelado'~ todos os pedidos com status ~'pendente'~ anteriores a ~'2025-01-01'~ (ou seja, todos os pendentes).`, '', r`UPDATE pedidos SET status = 'cancelado' WHERE status = 'pendente' AND data_pedido < '2025-01-01';`, 'SELECT status, COUNT(*) FROM pedidos GROUP BY status ORDER BY status'),
    SD(r`Apague da tabela ~eventos~ todos os registros do tipo ~'visualizou'~.`, '', r`DELETE FROM eventos WHERE tipo = 'visualizou';`, 'SELECT tipo, COUNT(*) FROM eventos GROUP BY tipo ORDER BY tipo'),
    SD(r`Apague os pedidos **cancelados**. Atenção: primeiro apague os **itens** desses pedidos (use subconsulta), depois os pedidos.`, '', r`DELETE FROM itens_pedido WHERE pedido_id IN (SELECT id FROM pedidos WHERE status = 'cancelado');
DELETE FROM pedidos WHERE status = 'cancelado';`, 'SELECT (SELECT COUNT(*) FROM pedidos), (SELECT COUNT(*) FROM itens_pedido)', 'Dois comandos separados por ponto e vírgula, na ordem certa.'),
    Q('O que acontece com ~UPDATE produtos SET preco = 0;~ (sem WHERE)?', ['Nada', 'Zera o preço de TODOS os produtos', 'Dá erro', 'Zera só o primeiro'], 1, 'Sem WHERE, todas as linhas são afetadas. Sempre teste com SELECT antes.'),
  ]),

  L('ddl', 'CREATE TABLE, restrições e ALTER', r`
## Definindo tabelas
@pyx
CREATE TABLE avaliacoes (
  id          INTEGER PRIMARY KEY,
  produto_id  INTEGER NOT NULL REFERENCES produtos(id),
  cliente_id  INTEGER NOT NULL REFERENCES clientes(id),
  nota        INTEGER NOT NULL CHECK (nota BETWEEN 1 AND 5),
  comentario  TEXT,
  criado_em   TEXT DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (produto_id, cliente_id)
);
@

**Restrições** (constraints) garantem a qualidade dos dados:

- ~PRIMARY KEY~: identifica a linha (único e não nulo)
- ~NOT NULL~: obrigatório
- ~UNIQUE~: sem repetição
- ~CHECK~: regra livre (nota de 1 a 5)
- ~REFERENCES~ (~FOREIGN KEY~): só aceita ids que existem na outra tabela
- ~DEFAULT~: valor padrão
---
## Tipos e ALTER
SQLite usa tipagem flexível (~INTEGER~, ~REAL~, ~TEXT~, ~BLOB~). Outros bancos têm ~VARCHAR(n)~, ~DECIMAL(p,s)~, ~DATE~, ~BOOLEAN~, ~TIMESTAMP~...

Mudando uma tabela existente:

@pyx
ALTER TABLE clientes ADD COLUMN ativo INTEGER DEFAULT 1;
ALTER TABLE clientes RENAME COLUMN cidade TO municipio;
DROP TABLE tabela_antiga;
CREATE TABLE resumo AS SELECT canal, COUNT(*) AS pedidos FROM pedidos GROUP BY canal;
@
`, [
    SD(r`Crie a tabela ~avaliacoes~ com as colunas: ~id~ (INTEGER, chave primária), ~produto_id~ (INTEGER), ~cliente_id~ (INTEGER), ~nota~ (INTEGER), ~comentario~ (TEXT).`, '', r`CREATE TABLE avaliacoes (id INTEGER PRIMARY KEY, produto_id INTEGER, cliente_id INTEGER, nota INTEGER, comentario TEXT);`, 'SELECT name, type, pk FROM pragma_table_info(\'avaliacoes\') ORDER BY cid'),
    SD(r`Crie ~avaliacoes~ (mesmas colunas) com restrições: ~produto_id~ e ~cliente_id~ ~NOT NULL~, e ~nota~ ~NOT NULL~ com ~CHECK (nota BETWEEN 1 AND 5)~.`, '', r`CREATE TABLE avaliacoes (id INTEGER PRIMARY KEY, produto_id INTEGER NOT NULL, cliente_id INTEGER NOT NULL, nota INTEGER NOT NULL CHECK (nota BETWEEN 1 AND 5), comentario TEXT);`, 'SELECT name, "notnull", pk FROM pragma_table_info(\'avaliacoes\') UNION ALL SELECT \'tem_check\', instr(upper(sql), \'CHECK\') > 0, 0 FROM sqlite_master WHERE name = \'avaliacoes\''),
    SD(r`Adicione à tabela ~clientes~ a coluna ~ativo~ (~INTEGER~) com padrão ~1~.`, '', r`ALTER TABLE clientes ADD COLUMN ativo INTEGER DEFAULT 1;`, 'SELECT COUNT(*), SUM(ativo) FROM clientes'),
    SD(r`Crie a tabela ~resumo_canal~ a partir de uma consulta: ~canal~ e ~pedidos~ (contagem por canal) usando ~CREATE TABLE ... AS SELECT~.`, '', r`CREATE TABLE resumo_canal AS SELECT canal, COUNT(*) AS pedidos FROM pedidos GROUP BY canal;`, 'SELECT * FROM resumo_canal ORDER BY canal'),
    SD(r`Crie as tabelas ~rascunho1~ e ~rascunho2~ (cada uma com uma coluna ~x INTEGER~) e depois **apague** a ~rascunho1~.`, '', r`CREATE TABLE rascunho1 (x INTEGER);
CREATE TABLE rascunho2 (x INTEGER);
DROP TABLE rascunho1;`, "SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE 'rascunho%'"),
    Q('Qual restrição garante que o valor de uma coluna só aceite ids existentes em outra tabela?', ['UNIQUE', 'CHECK', 'FOREIGN KEY (REFERENCES)', 'DEFAULT'], 2, 'Chave estrangeira mantém a integridade referencial.'),
    Q('Qual comando remove uma tabela inteira (estrutura e dados)?', ['DELETE FROM tabela', 'TRUNCATE ROW', 'DROP TABLE tabela', 'REMOVE tabela'], 2, 'DELETE apaga linhas (a tabela continua); DROP TABLE apaga a tabela.'),
  ]),

  L('views', 'Views, índices e transações', r`
## View: consulta com nome
Uma **view** guarda a *consulta* (não os dados). Serve para reaproveitar lógica e simplificar o acesso:

@pyx
CREATE VIEW v_receita_pedido AS
SELECT pedido_id, SUM(quantidade * preco_unitario) AS receita
FROM itens_pedido GROUP BY pedido_id;

SELECT * FROM v_receita_pedido WHERE receita > 2000;
@
---
## Índices
Um **índice** acelera buscas por uma coluna (como o índice remissivo de um livro), ao custo de espaço e de escritas mais lentas.

@pyx
CREATE INDEX idx_pedidos_cliente ON pedidos (cliente_id);
@

Crie índices em colunas usadas em ~JOIN~, ~WHERE~ e ~ORDER BY~ de consultas frequentes.
---
## Transações
Agrupam comandos de forma **atômica**: ou tudo acontece (~COMMIT~) ou nada (~ROLLBACK~).

@pyx
BEGIN;
UPDATE contas SET saldo = saldo - 100 WHERE id = 1;
UPDATE contas SET saldo = saldo + 100 WHERE id = 2;
COMMIT;      -- confirmar. Se algo falhar: ROLLBACK;
@

É o **A** (Atomicidade) do ACID: transferências bancárias nunca ficam "pela metade".
`, [
    SD(r`Crie a view ~v_receita_pedido~ com ~pedido_id~ e ~receita~ (soma de ~quantidade * preco_unitario~ por pedido).`, '', r`CREATE VIEW v_receita_pedido AS SELECT pedido_id, SUM(quantidade * preco_unitario) AS receita FROM itens_pedido GROUP BY pedido_id;`, 'SELECT pedido_id, ROUND(receita, 2) FROM v_receita_pedido ORDER BY pedido_id LIMIT 10'),
    SD(r`Crie a view ~v_clientes_sp~ com ~id~, ~nome~ e ~cidade~ dos clientes de ~'SP'~.`, '', r`CREATE VIEW v_clientes_sp AS SELECT id, nome, cidade FROM clientes WHERE estado = 'SP';`, 'SELECT * FROM v_clientes_sp ORDER BY id'),
    SD(r`Crie um índice chamado ~idx_pedidos_cliente~ na coluna ~cliente_id~ da tabela ~pedidos~.`, '', r`CREATE INDEX idx_pedidos_cliente ON pedidos (cliente_id);`, "SELECT name, tbl_name FROM sqlite_master WHERE type = 'index' AND name = 'idx_pedidos_cliente'"),
    SD(r`Em uma **transação** (~BEGIN~ ... ~COMMIT~), diminua em 10 o estoque do produto 1 e aumente em 10 o do produto 2.`, '', r`BEGIN;
UPDATE produtos SET estoque = estoque - 10 WHERE id = 1;
UPDATE produtos SET estoque = estoque + 10 WHERE id = 2;
COMMIT;`, 'SELECT id, estoque FROM produtos WHERE id IN (1, 2) ORDER BY id'),
    SD(r`Faça uma alteração **e desfaça**: dentro de ~BEGIN~, zere o preço de todos os produtos e termine com ~ROLLBACK~. No fim os preços devem estar intactos.`, '', r`BEGIN;
UPDATE produtos SET preco = 0;
ROLLBACK;`, 'SELECT SUM(preco) FROM produtos'),
    SD(r`Índice **composto**: crie ~idx_itens_pedido_produto~ em ~itens_pedido (pedido_id, produto_id)~.`, '', r`CREATE INDEX idx_itens_pedido_produto ON itens_pedido (pedido_id, produto_id);`, "SELECT name FROM sqlite_master WHERE type = 'index' AND name = 'idx_itens_pedido_produto'"),
    Q('Uma view armazena...', ['Uma cópia dos dados', 'A definição da consulta (os dados vêm das tabelas originais)', 'Um índice', 'Só o resultado da última execução'], 1, 'View é uma consulta salva; ela sempre reflete os dados atuais (exceto as "materializadas", que existem em outros bancos).'),
  ]),
]);
