/* SQL — Módulos 3 e 4: agregação e JOINs */

M('sql', 's3', '📊', 'Agregação e agrupamento', 'COUNT, SUM, AVG, GROUP BY, HAVING e agregação condicional', [
  L('agregacoes', 'Funções de agregação', r`
## Resumindo muitas linhas em uma
Funções de agregação transformam várias linhas em **um único valor**:

@sql
SELECT COUNT(*)      AS total_clientes,
       COUNT(email)  AS com_email,
       MIN(data_cadastro) AS primeiro,
       MAX(data_cadastro) AS ultimo
FROM clientes;
@

- ~COUNT(*)~: conta **linhas**
- ~COUNT(coluna)~: conta valores **não nulos** da coluna
- ~SUM~, ~AVG~, ~MIN~, ~MAX~: ignoram ~NULL~
---
## Contando únicos e calculando
@sql
SELECT COUNT(DISTINCT cidade) AS cidades,
       ROUND(AVG(preco), 2)   AS preco_medio
FROM clientes, produtos
LIMIT 1;
@

Funções de agregação aceitam expressões: a **receita total** é a soma de quantidade × preço de cada item.

@sql
SELECT SUM(quantidade * preco_unitario) AS receita FROM itens_pedido;
@

> ⚠️ Não misture colunas "normais" e agregações no SELECT sem ~GROUP BY~ (próxima lição).
`, [
    Q('Qual a diferença entre ~COUNT(*)~ e ~COUNT(email)~?', ['Nenhuma', 'COUNT(*) conta todas as linhas; COUNT(email) só as com e-mail preenchido', 'COUNT(email) conta e-mails distintos', 'COUNT(*) ignora NULL'], 1, 'COUNT(coluna) ignora valores NULL.'),
    S(r`Quantos clientes existem? (uma linha, uma coluna)`, '', r`SELECT COUNT(*) FROM clientes;`),
    S(r`Quantos clientes **têm e-mail** cadastrado? (use ~COUNT(coluna)~)`, '', r`SELECT COUNT(email) FROM clientes;`),
    S(r`Mostre o **preço médio** dos produtos arredondado a 2 casas.`, '', r`SELECT ROUND(AVG(preco), 2) FROM produtos;`),
    S(r`Mostre o **menor** e o **maior** preço dos produtos (duas colunas, nessa ordem).`, '', r`SELECT MIN(preco), MAX(preco) FROM produtos;`),
    S(r`Quantas **cidades diferentes** existem entre os clientes?`, '', r`SELECT COUNT(DISTINCT cidade) FROM clientes;`),
    S(r`Quantas **unidades** foram vendidas no total (soma de ~quantidade~ em ~itens_pedido~)?`, '', r`SELECT SUM(quantidade) FROM itens_pedido;`),
    S(r`Calcule a **receita total** (soma de ~quantidade * preco_unitario~) arredondada a 2 casas.`, '', r`SELECT ROUND(SUM(quantidade * preco_unitario), 2) FROM itens_pedido;`),
    S(r`Quantos pedidos foram feitos em 2024? (~data_pedido >= '2024-01-01'~)`, '', r`SELECT COUNT(*) FROM pedidos WHERE data_pedido >= '2024-01-01';`),
  ]),

  L('groupby', 'GROUP BY: agrupar e agregar', r`
## Uma linha por grupo
~GROUP BY~ separa as linhas em grupos e aplica a agregação em **cada grupo**:

@sql
SELECT status, COUNT(*) AS qtd
FROM pedidos
GROUP BY status;
@

Regra de ouro: toda coluna do ~SELECT~ que **não** é agregação precisa estar no ~GROUP BY~.
---
## Vários níveis e ordenação
@sql
SELECT canal, status, COUNT(*) AS qtd
FROM pedidos
GROUP BY canal, status
ORDER BY canal, qtd DESC;
@

Agrupe por **expressões** também, como o mês:

@sql
SELECT strftime('%Y-%m', data_pedido) AS mes, COUNT(*) AS pedidos
FROM pedidos
GROUP BY mes
ORDER BY mes
LIMIT 6;
@

> 💡 Pense assim: GROUP BY = "para cada ...". *Para cada status, quantos pedidos?*
`, [
    S(r`**Para cada status**, quantos pedidos existem? Colunas: ~status~, ~qtd~. Ordene por ~status~.`, '', r`SELECT status, COUNT(*) AS qtd FROM pedidos GROUP BY status ORDER BY status;`),
    S(r`Quantos clientes há **por estado**? Ordene por quantidade (maior primeiro) e depois por ~estado~.`, '', r`SELECT estado, COUNT(*) AS qtd FROM clientes GROUP BY estado ORDER BY qtd DESC, estado;`),
    S(r`Mostre o **preço médio** (2 casas) dos produtos **por ~categoria_id~**, ordenado por ~categoria_id~.`, '', r`SELECT categoria_id, ROUND(AVG(preco), 2) FROM produtos GROUP BY categoria_id ORDER BY categoria_id;`),
    S(r`Conte os pedidos por ~canal~ e ~status~ (colunas ~canal~, ~status~, ~qtd~), ordenado por ~canal~, ~status~.`, '', r`SELECT canal, status, COUNT(*) AS qtd FROM pedidos GROUP BY canal, status ORDER BY canal, status;`),
    S(r`Quantos pedidos por **mês** (~'%Y-%m'~)? Colunas ~mes~ e ~pedidos~, ordenado por ~mes~, só os 6 primeiros.`, '', r`SELECT strftime('%Y-%m', data_pedido) AS mes, COUNT(*) AS pedidos FROM pedidos GROUP BY mes ORDER BY mes LIMIT 6;`),
    S(r`Mostre a **receita de cada pedido** (~pedido_id~ e soma de quantidade × preço, 2 casas) dos 5 pedidos de maior receita (desempate: ~pedido_id~).`, '', r`SELECT pedido_id, ROUND(SUM(quantidade * preco_unitario), 2) AS receita FROM itens_pedido GROUP BY pedido_id ORDER BY receita DESC, pedido_id LIMIT 5;`),
    S(r`Mostre por **ano** (~'%Y'~) o número de pedidos e de clientes distintos que compraram (~COUNT(DISTINCT cliente_id)~). Colunas: ~ano~, ~pedidos~, ~clientes~, ordenado por ano.`, '', r`SELECT strftime('%Y', data_pedido) AS ano, COUNT(*) AS pedidos, COUNT(DISTINCT cliente_id) AS clientes FROM pedidos GROUP BY ano ORDER BY ano;`),
    Q('Qual consulta está **errada**?', ['~SELECT estado, COUNT(*) FROM clientes GROUP BY estado~', '~SELECT estado, nome FROM clientes GROUP BY estado~ (sem agregação em nome)', '~SELECT COUNT(*) FROM clientes~', '~SELECT estado FROM clientes GROUP BY estado~'], 1, 'Em padrão SQL, ~nome~ não está agrupado nem agregado — qual nome mostrar para cada estado? (SQLite deixa passar, mas outros bancos dão erro; evite.)'),
  ]),

  L('having', 'HAVING: filtrando grupos', r`
## WHERE × HAVING
- ~WHERE~ filtra **linhas** antes de agrupar
- ~HAVING~ filtra **grupos** depois de agregar

@sql
SELECT estado, COUNT(*) AS qtd
FROM clientes
GROUP BY estado
HAVING COUNT(*) >= 5
ORDER BY qtd DESC;
@
---
## Ordem lógica de execução
O SQL executa nesta ordem (diferente da ordem em que escrevemos!):

1. ~FROM~ / ~JOIN~
2. ~WHERE~
3. ~GROUP BY~
4. ~HAVING~
5. ~SELECT~
6. ~ORDER BY~
7. ~LIMIT~

Por isso ~WHERE~ **não** pode usar agregações (elas ainda não existem) e ~HAVING~ sim.

@sql
SELECT cliente_id, COUNT(*) AS pedidos
FROM pedidos
WHERE status = 'entregue'      -- filtra linhas
GROUP BY cliente_id
HAVING COUNT(*) >= 6           -- filtra grupos
ORDER BY pedidos DESC;
@
`, [
    Q('Qual cláusula filtra com base no resultado de ~COUNT(*)~?', ['WHERE', 'HAVING', 'ORDER BY', 'LIMIT'], 1, 'HAVING age sobre os grupos já agregados.'),
    S(r`Liste os **estados com 5 ou mais clientes**: ~estado~, ~qtd~, ordenado por ~qtd~ desc e ~estado~.`, '', r`SELECT estado, COUNT(*) AS qtd FROM clientes GROUP BY estado HAVING COUNT(*) >= 5 ORDER BY qtd DESC, estado;`),
    S(r`Liste as **categorias** (~categoria_id~) cujo preço médio dos produtos é **maior que 150**: colunas ~categoria_id~ e ~media~ (2 casas), por ~categoria_id~.`, '', r`SELECT categoria_id, ROUND(AVG(preco), 2) AS media FROM produtos GROUP BY categoria_id HAVING AVG(preco) > 150 ORDER BY categoria_id;`),
    S(r`Quais **clientes** (~cliente_id~) fizeram **8 ou mais pedidos**? Colunas ~cliente_id~ e ~pedidos~, por ~pedidos~ desc e ~cliente_id~.`, '', r`SELECT cliente_id, COUNT(*) AS pedidos FROM pedidos GROUP BY cliente_id HAVING COUNT(*) >= 8 ORDER BY pedidos DESC, cliente_id;`),
    S(r`Quais pedidos (~pedido_id~) têm **mais de 3 itens**? Colunas ~pedido_id~ e ~itens~, ordenado por ~pedido_id~.`, '', r`SELECT pedido_id, COUNT(*) AS itens FROM itens_pedido GROUP BY pedido_id HAVING COUNT(*) > 3 ORDER BY pedido_id;`),
    S(r`Considerando só pedidos **entregues**, quais clientes têm **5 ou mais**? Colunas ~cliente_id~, ~entregues~; por ~entregues~ desc, ~cliente_id~.`, '', r`SELECT cliente_id, COUNT(*) AS entregues FROM pedidos WHERE status = 'entregue' GROUP BY cliente_id HAVING COUNT(*) >= 5 ORDER BY entregues DESC, cliente_id;`, 'WHERE antes de agrupar, HAVING depois.'),
    S(r`Quais **produtos** (~produto_id~) venderam **mais de 40 unidades** no total? Colunas ~produto_id~, ~unidades~; ordenado por ~unidades~ desc, ~produto_id~.`, '', r`SELECT produto_id, SUM(quantidade) AS unidades FROM itens_pedido GROUP BY produto_id HAVING SUM(quantidade) > 40 ORDER BY unidades DESC, produto_id;`),
  ]),

  L('condicional', 'Agregação condicional e pivot', r`
## CASE dentro de SUM/COUNT
Conte ou some **apenas** o que atende a uma condição, sem filtrar o resto:

@sql
SELECT COUNT(*) AS total,
       SUM(CASE WHEN status = 'cancelado' THEN 1 ELSE 0 END) AS cancelados,
       ROUND(100.0 * SUM(CASE WHEN status = 'cancelado' THEN 1 ELSE 0 END) / COUNT(*), 1) AS pct_cancel
FROM pedidos;
@

SQLite (e PostgreSQL) também aceitam a forma curta ~FILTER~:

@sql
SELECT COUNT(*) FILTER (WHERE canal = 'app') AS pelo_app,
       COUNT(*) FILTER (WHERE canal = 'site') AS pelo_site
FROM pedidos;
@
---
## Pivot manual: linhas → colunas
Transforme categorias em colunas com um ~CASE~ para cada valor:

@sql
SELECT strftime('%Y', data_pedido) AS ano,
       SUM(CASE WHEN canal = 'site' THEN 1 ELSE 0 END) AS site,
       SUM(CASE WHEN canal = 'app'  THEN 1 ELSE 0 END) AS app,
       SUM(CASE WHEN canal = 'loja' THEN 1 ELSE 0 END) AS loja
FROM pedidos
GROUP BY ano;
@

Esse padrão é a base de relatórios cruzados (tabelas dinâmicas).
`, [
    S(r`Em **uma linha**, mostre: total de pedidos e quantos foram **entregues** (~SUM(CASE ...)~). Colunas ~total~, ~entregues~.`, '', r`SELECT COUNT(*) AS total, SUM(CASE WHEN status = 'entregue' THEN 1 ELSE 0 END) AS entregues FROM pedidos;`),
    S(r`Calcule a **taxa de cancelamento** em % (cancelados ÷ total × 100), arredondada a 1 casa.`, '', r`SELECT ROUND(100.0 * SUM(CASE WHEN status = 'cancelado' THEN 1 ELSE 0 END) / COUNT(*), 1) FROM pedidos;`),
    S(r`Com ~COUNT(*) FILTER (WHERE ...)~ mostre quantos pedidos vieram do ~'app'~ e quantos da ~'loja'~ (duas colunas).`, '', r`SELECT COUNT(*) FILTER (WHERE canal = 'app'), COUNT(*) FILTER (WHERE canal = 'loja') FROM pedidos;`),
    S(r`Pivot: para cada ~canal~ mostre quantos pedidos de **2023** e de **2024** (colunas ~canal~, ~p2023~, ~p2024~), ordenado por ~canal~.`, '', r`SELECT canal, SUM(CASE WHEN strftime('%Y', data_pedido) = '2023' THEN 1 ELSE 0 END) AS p2023, SUM(CASE WHEN strftime('%Y', data_pedido) = '2024' THEN 1 ELSE 0 END) AS p2024 FROM pedidos GROUP BY canal ORDER BY canal;`),
    S(r`Pivot por status: para cada ~canal~ mostre as colunas ~entregue~, ~cancelado~ e ~outros~ (qualquer outro status), ordenado por ~canal~.`, '', r`SELECT canal, SUM(CASE WHEN status = 'entregue' THEN 1 ELSE 0 END) AS entregue, SUM(CASE WHEN status = 'cancelado' THEN 1 ELSE 0 END) AS cancelado, SUM(CASE WHEN status NOT IN ('entregue','cancelado') THEN 1 ELSE 0 END) AS outros FROM pedidos GROUP BY canal ORDER BY canal;`),
    S(r`Agrupe produtos por **faixa de preço**: ~'até 100'~ (< 100), ~'100-300'~ (< 300) e ~'acima de 300'~. Colunas ~faixa~ e ~produtos~ (contagem), ordenado por ~faixa~.`, '', r`SELECT CASE WHEN preco < 100 THEN 'até 100' WHEN preco < 300 THEN '100-300' ELSE 'acima de 300' END AS faixa, COUNT(*) AS produtos FROM produtos GROUP BY faixa ORDER BY faixa;`, 'Dá para agrupar por um alias de CASE.'),
    S(r`Mostre o **valor em estoque** (~SUM(preco * estoque)~, 2 casas) separado em duas colunas: produtos **com** estoque baixo (< 20) e os demais (~baixo~, ~demais~).`, '', r`SELECT ROUND(SUM(CASE WHEN estoque < 20 THEN preco * estoque ELSE 0 END), 2) AS baixo, ROUND(SUM(CASE WHEN estoque >= 20 THEN preco * estoque ELSE 0 END), 2) AS demais FROM produtos;`),
  ]),
]);

M('sql', 's4', '🔗', 'JOINs: combinando tabelas', 'INNER, LEFT, múltiplas tabelas, self join e armadilhas', [
  L('inner', 'INNER JOIN: ligando tabelas', r`
## Por que várias tabelas?
Dados bem organizados **não se repetem**: o nome do cliente fica em ~clientes~ e o pedido só guarda o ~cliente_id~ (uma **chave estrangeira**). Para ver tudo junto, fazemos um **JOIN**.

@sql
SELECT p.id, p.data_pedido, c.nome
FROM pedidos p
JOIN clientes c ON c.id = p.cliente_id
LIMIT 5;
@

- ~p~ e ~c~ são **apelidos** das tabelas (encurtam o texto)
- ~ON~ diz **como** as linhas se casam
- ~INNER JOIN~ (ou só ~JOIN~) mantém **somente** linhas com par nos dois lados
---
## Qualificando colunas
Quando duas tabelas têm colunas com o mesmo nome (~id~, ~nome~), é obrigatório qualificar: ~tabela.coluna~. Boa prática: qualifique sempre.

@sql
SELECT pr.nome AS produto, ca.nome AS categoria, pr.preco
FROM produtos pr
JOIN categorias ca ON ca.id = pr.categoria_id
ORDER BY pr.id
LIMIT 6;
@

Filtros normais (~WHERE~) funcionam sobre as colunas de qualquer tabela do JOIN.
`, [
    Q('O que o ~INNER JOIN~ devolve?', ['Todas as linhas da tabela da esquerda', 'Somente as linhas que têm correspondência nas duas tabelas', 'Todas as combinações possíveis', 'Só as linhas sem correspondência'], 1, 'Só as linhas casadas pela condição ON.'),
    S(r`Mostre ~id~ do pedido e ~nome~ do cliente (colunas ~pedido~, ~cliente~), dos 10 primeiros pedidos por ~id~.`, '', r`SELECT p.id AS pedido, c.nome AS cliente FROM pedidos p JOIN clientes c ON c.id = p.cliente_id ORDER BY p.id LIMIT 10;`),
    S(r`Mostre ~nome~ do produto e ~nome~ da categoria (colunas ~produto~, ~categoria~), ordenado pelo ~id~ do produto.`, '', r`SELECT pr.nome AS produto, ca.nome AS categoria FROM produtos pr JOIN categorias ca ON ca.id = pr.categoria_id ORDER BY pr.id;`),
    S(r`Mostre o ~nome~ do cliente e a ~data_pedido~ dos pedidos de clientes de ~'SP'~ feitos em ~2024-12-01~ ou depois, ordenado por ~data_pedido~ e depois ~nome~.`, '', r`SELECT c.nome, p.data_pedido FROM pedidos p JOIN clientes c ON c.id = p.cliente_id WHERE c.estado = 'SP' AND p.data_pedido >= '2024-12-01' ORDER BY p.data_pedido, c.nome;`),
    S(r`Mostre ~nome~ e ~preco~ dos produtos da categoria **'Games'** (filtre pelo **nome** da categoria, não pelo id), ordenado por ~preco~ desc e ~nome~.`, '', r`SELECT pr.nome, pr.preco FROM produtos pr JOIN categorias ca ON ca.id = pr.categoria_id WHERE ca.nome = 'Games' ORDER BY pr.preco DESC, pr.nome;`),
    S(r`Mostre os itens do **pedido 1**: ~pedido_id~ (de itens), ~nome~ do produto e ~quantidade~, ordenado por ~i.id~.`, '', r`SELECT i.pedido_id, pr.nome, i.quantidade FROM itens_pedido i JOIN produtos pr ON pr.id = i.produto_id WHERE i.pedido_id = 1 ORDER BY i.id;`),
    S(r`Mostre ~nome~ dos clientes e ~cidade~ que fizeram pedidos pelo canal ~'loja'~, **sem repetir** o cliente, ordenado por ~nome~.`, '', r`SELECT DISTINCT c.nome, c.cidade FROM pedidos p JOIN clientes c ON c.id = p.cliente_id WHERE p.canal = 'loja' ORDER BY c.nome;`),
    S(r`Mostre ~nome~ do funcionário-vendedor e ~data_pedido~ dos pedidos que ele fez (tabela ~pedidos~, coluna ~vendedor_id~). Ordene por ~data_pedido~ e depois ~nome~; 8 linhas.`, '', r`SELECT f.nome, p.data_pedido FROM pedidos p JOIN funcionarios f ON f.id = p.vendedor_id ORDER BY p.data_pedido, f.nome LIMIT 8;`),
  ]),

  L('multi', 'Juntando 3 ou mais tabelas', r`
## Encadeando JOINs
Um pedido liga a itens, que ligam a produtos, que ligam a categorias. Basta encadear:

@sql
SELECT ca.nome AS categoria,
       ROUND(SUM(i.quantidade * i.preco_unitario), 2) AS receita
FROM itens_pedido i
JOIN produtos pr   ON pr.id = i.produto_id
JOIN categorias ca ON ca.id = pr.categoria_id
GROUP BY ca.nome
ORDER BY receita DESC;
@
---
## Estratégia para consultas grandes
1. Liste as tabelas necessárias e como elas se ligam (chaves)
2. Monte o ~FROM ... JOIN ...~ e confira com ~LIMIT 5~
3. Acrescente ~WHERE~
4. Só depois agregue (~GROUP BY~) e ordene

> 💡 Desenhar no papel "pedido → itens → produto → categoria" ajuda muito.
`, [
    S(r`Mostre a **receita por categoria**: ~categoria~ (nome) e ~receita~ (soma quantidade × preço unitário, 2 casas), da maior para a menor.`, '', r`SELECT ca.nome AS categoria, ROUND(SUM(i.quantidade * i.preco_unitario), 2) AS receita FROM itens_pedido i JOIN produtos pr ON pr.id = i.produto_id JOIN categorias ca ON ca.id = pr.categoria_id GROUP BY ca.nome ORDER BY receita DESC;`),
    S(r`Mostre os **5 produtos mais vendidos em unidades**: ~produto~ (nome) e ~unidades~. Desempate por ~nome~.`, '', r`SELECT pr.nome AS produto, SUM(i.quantidade) AS unidades FROM itens_pedido i JOIN produtos pr ON pr.id = i.produto_id GROUP BY pr.id, pr.nome ORDER BY unidades DESC, pr.nome LIMIT 5;`),
    S(r`Mostre a **receita por estado** do cliente considerando só pedidos **entregues**: ~estado~ e ~receita~ (2 casas), da maior para a menor (desempate ~estado~).`, '', r`SELECT c.estado, ROUND(SUM(i.quantidade * i.preco_unitario), 2) AS receita FROM itens_pedido i JOIN pedidos p ON p.id = i.pedido_id JOIN clientes c ON c.id = p.cliente_id WHERE p.status = 'entregue' GROUP BY c.estado ORDER BY receita DESC, c.estado;`),
    S(r`Mostre os **5 clientes com mais pedidos**: ~nome~ e ~pedidos~. Desempate por ~nome~.`, '', r`SELECT c.nome, COUNT(*) AS pedidos FROM pedidos p JOIN clientes c ON c.id = p.cliente_id GROUP BY c.id, c.nome ORDER BY pedidos DESC, c.nome LIMIT 5;`),
    S(r`Mostre a **receita por canal** de pedidos (~canal~, ~receita~ com 2 casas), da maior para a menor.`, '', r`SELECT p.canal, ROUND(SUM(i.quantidade * i.preco_unitario), 2) AS receita FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id GROUP BY p.canal ORDER BY receita DESC;`),
    S(r`Mostre o **lucro por categoria**: soma de ~quantidade * (preco_unitario - custo)~ (custo vem de ~produtos~). Colunas ~categoria~ e ~lucro~ (2 casas), do maior para o menor.`, '', r`SELECT ca.nome AS categoria, ROUND(SUM(i.quantidade * (i.preco_unitario - pr.custo)), 2) AS lucro FROM itens_pedido i JOIN produtos pr ON pr.id = i.produto_id JOIN categorias ca ON ca.id = pr.categoria_id GROUP BY ca.nome ORDER BY lucro DESC;`),
    S(r`Quais **vendedores** (funcionários) mais venderam em pedidos? Mostre ~nome~ e ~pedidos~ (quantidade de pedidos em que ele é ~vendedor_id~), do maior para o menor (desempate ~nome~).`, '', r`SELECT f.nome, COUNT(*) AS pedidos FROM pedidos p JOIN funcionarios f ON f.id = p.vendedor_id GROUP BY f.id, f.nome ORDER BY pedidos DESC, f.nome;`),
    S(r`Mostre a **receita por mês** de 2024 (~mes~ ~'%Y-%m'~ e ~receita~ 2 casas), em ordem cronológica, apenas pedidos **não cancelados**.`, '', r`SELECT strftime('%Y-%m', p.data_pedido) AS mes, ROUND(SUM(i.quantidade * i.preco_unitario), 2) AS receita FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id WHERE p.status <> 'cancelado' AND p.data_pedido >= '2024-01-01' GROUP BY mes ORDER BY mes;`),
  ]),

  L('left', 'LEFT JOIN: mantendo quem não tem par', r`
## Quando o INNER JOIN esconde linhas
Clientes que nunca compraram **somem** num INNER JOIN com pedidos. O ~LEFT JOIN~ mantém **todas as linhas da esquerda**; onde não há par, as colunas da direita vêm como ~NULL~.

@sql
SELECT c.id, c.nome, p.id AS pedido
FROM clientes c
LEFT JOIN pedidos p ON p.cliente_id = c.id
ORDER BY c.id DESC
LIMIT 8;
@
---
## Anti-join: quem NÃO tem
Filtre os ~NULL~ do lado direito para achar o que está faltando:

@sql
SELECT c.id, c.nome
FROM clientes c
LEFT JOIN pedidos p ON p.cliente_id = c.id
WHERE p.id IS NULL;
@

Contando com LEFT JOIN, use ~COUNT(coluna_da_direita)~ (não ~COUNT(*)~), senão quem não tem pedido conta 1:

@sql
SELECT c.nome, COUNT(p.id) AS pedidos
FROM clientes c LEFT JOIN pedidos p ON p.cliente_id = c.id
GROUP BY c.id, c.nome
ORDER BY pedidos, c.nome
LIMIT 7;
@
`, [
    Q('Cliente sem nenhum pedido aparece em ~clientes LEFT JOIN pedidos~?', ['Não', 'Sim, com colunas de pedidos NULL', 'Só se tiver email', 'Dá erro'], 1, 'O LEFT JOIN preserva todas as linhas da esquerda.'),
    S(r`Quais **clientes nunca fizeram pedido**? Mostre ~id~ e ~nome~, ordenado por ~id~.`, '', r`SELECT c.id, c.nome FROM clientes c LEFT JOIN pedidos p ON p.cliente_id = c.id WHERE p.id IS NULL ORDER BY c.id;`, 'LEFT JOIN + WHERE direita.id IS NULL'),
    S(r`Quantos **produtos nunca foram vendidos**? (anti-join com ~COUNT(*)~; o resultado pode ser 0 — e isso também é uma resposta válida!)`, '', r`SELECT COUNT(*) FROM produtos pr LEFT JOIN itens_pedido i ON i.produto_id = pr.id WHERE i.id IS NULL;`),
    S(r`Mostre cada cliente e **quantos pedidos fez** (incluindo 0). Colunas ~nome~, ~pedidos~; ordene por ~pedidos~ crescente e ~nome~; 8 linhas.`, '', r`SELECT c.nome, COUNT(p.id) AS pedidos FROM clientes c LEFT JOIN pedidos p ON p.cliente_id = c.id GROUP BY c.id, c.nome ORDER BY pedidos, c.nome LIMIT 8;`),
    S(r`Mostre todos os **funcionários** e quantos pedidos cada um vendeu (~nome~, ~vendas~; 0 se nenhum), ordenado por ~vendas~ desc e ~nome~, 8 linhas.`, '', r`SELECT f.nome, COUNT(p.id) AS vendas FROM funcionarios f LEFT JOIN pedidos p ON p.vendedor_id = f.id GROUP BY f.id, f.nome ORDER BY vendas DESC, f.nome LIMIT 8;`),
    S(r`Quais **funcionários nunca** foram vendedores de um pedido? Mostre ~nome~, ordenado por ~nome~.`, '', r`SELECT f.nome FROM funcionarios f LEFT JOIN pedidos p ON p.vendedor_id = f.id WHERE p.id IS NULL ORDER BY f.nome;`),
    S(r`Mostre cada **produto** com o **total de unidades vendidas** (0 se nunca vendido; use ~COALESCE~): ~nome~, ~unidades~; as 6 linhas com **menos** unidades (desempate ~nome~).`, '', r`SELECT pr.nome, COALESCE(SUM(i.quantidade), 0) AS unidades FROM produtos pr LEFT JOIN itens_pedido i ON i.produto_id = pr.id GROUP BY pr.id, pr.nome ORDER BY unidades, pr.nome LIMIT 6;`),
    S(r`Liste os **clientes que fizeram pedido mas todos cancelados**... mais simples: clientes **sem nenhum pedido entregue**. Use ~LEFT JOIN~ com a condição de status **no ON** e filtre ~IS NULL~. Mostre ~id~, ~nome~, ordenado por ~id~.`, '', r`SELECT c.id, c.nome FROM clientes c LEFT JOIN pedidos p ON p.cliente_id = c.id AND p.status = 'entregue' WHERE p.id IS NULL ORDER BY c.id;`, 'Condição do lado direito vai no ON, não no WHERE.'),
  ]),

  L('self', 'Self join, CROSS JOIN e junções por desigualdade', r`
## Self join: a tabela com ela mesma
Em ~funcionarios~, ~gerente_id~ aponta para outro funcionário. Use apelidos diferentes:

@sql
SELECT e.nome AS funcionario, g.nome AS gerente
FROM funcionarios e
LEFT JOIN funcionarios g ON g.id = e.gerente_id
ORDER BY e.id;
@
---
## Pares e CROSS JOIN
Comparando linhas da mesma tabela (use ~a.id < b.id~ para não repetir pares):

@sql
SELECT a.nome, b.nome
FROM funcionarios a
JOIN funcionarios b ON a.departamento = b.departamento AND a.id < b.id
WHERE a.departamento = 'Marketing';
@

~CROSS JOIN~ gera **todas as combinações** (produto cartesiano) — útil para montar grades completas:

@sql
SELECT c.nome AS categoria, k.canal
FROM categorias c
CROSS JOIN (SELECT DISTINCT canal FROM pedidos) k
ORDER BY c.id, k.canal;
@

> ⚠️ Esquecer o ~ON~ em um JOIN equivale a um CROSS JOIN: 300 pedidos × 60 clientes = 18.000 linhas!
`, [
    S(r`Mostre ~funcionario~ e ~gerente~ (nomes) de todos os funcionários, ordenado pelo ~id~ do funcionário. (A diretora não tem gerente: use ~LEFT JOIN~.)`, '', r`SELECT e.nome AS funcionario, g.nome AS gerente FROM funcionarios e LEFT JOIN funcionarios g ON g.id = e.gerente_id ORDER BY e.id;`),
    S(r`Quantos **subordinados diretos** cada gerente tem? Mostre ~gerente~ e ~subordinados~, do maior para o menor (desempate ~gerente~).`, '', r`SELECT g.nome AS gerente, COUNT(*) AS subordinados FROM funcionarios e JOIN funcionarios g ON g.id = e.gerente_id GROUP BY g.id, g.nome ORDER BY subordinados DESC, g.nome;`),
    S(r`Mostre ~funcionario~, seu ~salario~, o ~salario~ do gerente e a **diferença** (gerente − funcionário) como ~diferenca~. Os 5 funcionários com **maior diferença** (desempate pelo nome do funcionário). Colunas: ~funcionario~, ~salario~, ~salario_gerente~, ~diferenca~.`, '', r`SELECT e.nome AS funcionario, e.salario, g.salario AS salario_gerente, g.salario - e.salario AS diferenca FROM funcionarios e JOIN funcionarios g ON g.id = e.gerente_id ORDER BY diferenca DESC, e.nome LIMIT 5;`),
    S(r`Liste os **pares de funcionários do departamento ~Vendas~** (sem repetir): ~a.nome~, ~b.nome~, ordenado por ~a.id~, ~b.id~.`, '', r`SELECT a.nome, b.nome FROM funcionarios a JOIN funcionarios b ON a.departamento = b.departamento AND a.id < b.id WHERE a.departamento = 'Vendas' ORDER BY a.id, b.id;`),
    S(r`Gere **todas as combinações** de categoria e canal (~categoria~, ~canal~) com ~CROSS JOIN~ entre ~categorias~ e os canais distintos de ~pedidos~. Ordene por ~c.id~, ~canal~.`, '', r`SELECT c.nome AS categoria, k.canal FROM categorias c CROSS JOIN (SELECT DISTINCT canal FROM pedidos) k ORDER BY c.id, k.canal;`),
    S(r`Pares de clientes da cidade **São Paulo** (~a.nome~, ~b.nome~, sem repetir, ~a.id < b.id~), ordenados por ~a.id~, ~b.id~, 10 linhas.`, '', r`SELECT a.nome, b.nome FROM clientes a JOIN clientes b ON a.cidade = b.cidade AND a.id < b.id WHERE a.cidade = 'São Paulo' ORDER BY a.id, b.id LIMIT 10;`),
    Q('Para comparar uma tabela com ela mesma, é preciso...', ['Usar apelidos diferentes para cada "cópia"', 'Criar uma tabela nova', 'Usar DISTINCT', 'Usar HAVING'], 0, 'Ex.: funcionarios e JOIN funcionarios g — apelidos distinguem os papéis.'),
  ]),

  L('armadilhas', 'Armadilhas dos JOINs', r`
## Multiplicação de linhas (fan-out)
Ao ligar um lado **1** a um lado **N**, o lado 1 se repete. Contar ou somar colunas do lado 1 depois do join **infla** o resultado.

@sql
-- 300 pedidos, mas o join com itens gera uma linha POR ITEM:
SELECT COUNT(*) AS linhas, COUNT(DISTINCT p.id) AS pedidos_distintos
FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id;
@

Soluções: ~COUNT(DISTINCT ...)~, agregar **antes** do join (subconsulta/CTE), ou somar uma medida do lado N.
---
## Checklist anti-erro
- Colunas com mesmo nome → qualifique (~p.id~, ~c.id~): senão "ambiguous column name"
- Esqueceu o ~ON~ → produto cartesiano gigante
- ~LEFT JOIN~ + ~WHERE direita.coluna = x~ vira INNER JOIN (o WHERE derruba os NULL); ponha a condição no ~ON~
- Conferir **contagens** antes/depois do join é o melhor teste
`, [
    Q('Depois de ~pedidos JOIN itens_pedido~, ~COUNT(*)~ conta...', ['Pedidos', 'Itens (uma linha por item)', 'Clientes', 'Produtos'], 1, 'Cada pedido aparece uma vez por item; o COUNT(*) conta as linhas resultantes.'),
    S(r`Mostre quantos **pedidos distintos** contêm pelo menos um produto da categoria ~'Games'~. Uma linha, uma coluna.`, '', r`SELECT COUNT(DISTINCT p.id) FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id JOIN produtos pr ON pr.id = i.produto_id JOIN categorias ca ON ca.id = pr.categoria_id WHERE ca.nome = 'Games';`),
    S(r`O código abaixo dá erro de **coluna ambígua**. Corrija para mostrar ~id~ do pedido e ~nome~ do cliente dos 5 primeiros pedidos (ordenado pelo id do pedido).`, 'SELECT id, nome\nFROM pedidos p\nJOIN clientes c ON c.id = p.cliente_id\nORDER BY id\nLIMIT 5;', r`SELECT p.id, c.nome FROM pedidos p JOIN clientes c ON c.id = p.cliente_id ORDER BY p.id LIMIT 5;`, 'Escreva p.id (id do pedido).'),
    S(r`Calcule a **média de itens por pedido**: total de linhas em ~itens_pedido~ ÷ pedidos distintos, arredondada a 2 casas (use ~1.0 *~ para não ser divisão inteira).`, '', r`SELECT ROUND(1.0 * COUNT(*) / COUNT(DISTINCT pedido_id), 2) FROM itens_pedido;`),
    S(r`Quantos **clientes distintos** compraram algum produto da categoria ~'Livros'~?`, '', r`SELECT COUNT(DISTINCT p.cliente_id) FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id JOIN produtos pr ON pr.id = i.produto_id JOIN categorias ca ON ca.id = pr.categoria_id WHERE ca.nome = 'Livros';`),
    S(r`Mostre o **ticket médio por canal** = receita ÷ pedidos distintos (2 casas): ~canal~, ~ticket~, ordenado por ~ticket~ desc.`, '', r`SELECT p.canal, ROUND(SUM(i.quantidade * i.preco_unitario) / COUNT(DISTINCT p.id), 2) AS ticket FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id GROUP BY p.canal ORDER BY ticket DESC;`, 'Divida por COUNT(DISTINCT p.id).'),
    Q('Por que ~LEFT JOIN b ... WHERE b.status = "x"~ pode virar um INNER JOIN na prática?', ['Porque o WHERE descarta as linhas com b NULL', 'Porque LEFT JOIN não existe', 'Porque b.status é texto', 'Não vira'], 0, 'As linhas sem par têm b.status NULL e são eliminadas pelo WHERE. Coloque o filtro no ON para preservá-las.'),
  ]),
]);
