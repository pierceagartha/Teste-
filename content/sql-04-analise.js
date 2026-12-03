/* SQL — Módulos 8 a 11: modelagem/performance, análise de dados, ciência de dados e projetos */

M('sql', 's8', '🏛️', 'Modelagem e performance', 'Como bancos são desenhados, índices, planos de execução e dialetos', [
  L('modelagem', 'Modelagem relacional', r`
## Por que dividir em tabelas?
Imagine guardar tudo numa planilha única: o nome e a cidade do cliente se repetiriam em **cada pedido**. Se o cliente mudar de cidade, é preciso corrigir centenas de linhas — e é fácil errar. Isso é **redundância** e causa **anomalias**.

**Normalização** é o processo de organizar os dados para eliminar redundância:

- **1FN**: cada célula guarda um valor só (nada de "SP, RJ" numa célula)
- **2FN**: cada coluna depende da chave **inteira**
- **3FN**: colunas não dependem de outras colunas não-chave (a cidade depende do cliente, não do pedido)
---
## Relacionamentos
- **1:N** (um cliente tem muitos pedidos): a chave estrangeira fica no lado **N** (~pedidos.cliente_id~)
- **N:N** (um pedido tem muitos produtos; um produto está em muitos pedidos): precisa de uma **tabela associativa** (~itens_pedido~) com duas chaves estrangeiras
- **1:1**: raro; geralmente separa dados opcionais/sensíveis

Para **análise**, usa-se muito o **modelo estrela**: uma tabela **fato** (eventos mensuráveis, ex.: vendas) cercada por tabelas **dimensão** (descrições: cliente, produto, tempo). É a base de data warehouses e BI.

> 💡 Normalizado = ótimo para sistemas transacionais (OLTP). Desnormalizado/estrela = ótimo para análises (OLAP).
`, [
    Q('Em qual lado de um relacionamento **1:N** fica a chave estrangeira?', ['No lado 1', 'No lado N', 'Em ambos', 'Em nenhum'], 1, 'Cada pedido (N) guarda o cliente_id do seu cliente (1).'),
    Q('Como se modela um relacionamento **N:N** (ex.: alunos e cursos)?', ['Uma coluna com lista de ids', 'Uma tabela associativa com as duas chaves estrangeiras', 'Duplicando as linhas', 'Não é possível'], 1, 'A tabela do meio (matrículas) liga as duas; no nosso banco, itens_pedido liga pedidos e produtos.'),
    Q('Qual violação da 1FN?', ['Coluna ~telefones~ com "9999-1111, 8888-2222"', 'Chave primária numérica', 'Coluna de data', 'Tabela com 10 colunas'], 0, 'Cada célula deve ter um único valor; telefones deveriam estar em outra tabela.'),
    Q('Em um modelo estrela, a tabela ~vendas~ (com valores e quantidades) é uma...', ['Dimensão', 'Fato', 'View', 'Chave'], 1, 'Fatos guardam medidas numéricas dos eventos; dimensões descrevem o contexto.'),
    SD(r`Modele a tabela associativa ~matriculas~ (alunos × cursos): ~aluno_id INTEGER NOT NULL~, ~curso_id INTEGER NOT NULL~, ~data TEXT~ e **chave primária composta** ~(aluno_id, curso_id)~.`, '', r`CREATE TABLE matriculas (aluno_id INTEGER NOT NULL, curso_id INTEGER NOT NULL, data TEXT, PRIMARY KEY (aluno_id, curso_id));`, "SELECT name, type, \"notnull\", pk FROM pragma_table_info('matriculas')"),
    SD(r`Crie a tabela ~enderecos~: ~id INTEGER PRIMARY KEY~, ~cliente_id INTEGER NOT NULL REFERENCES clientes(id)~ e ~rua TEXT~. (Relacionamento 1:N de cliente para endereços.)`, '', r`CREATE TABLE enderecos (id INTEGER PRIMARY KEY, cliente_id INTEGER NOT NULL REFERENCES clientes(id), rua TEXT);`, "SELECT name, type, \"notnull\", pk FROM pragma_table_info('enderecos') UNION ALL SELECT 'fk_para', \"table\", 0, 0 FROM pragma_foreign_key_list('enderecos')"),
    S(r`Para provar a normalização na prática, mostre: quantas ~cidades~ distintas existem em ~clientes~ **e** quantas combinações distintas ~(cidade, estado)~. (Duas colunas.) Se forem iguais, ~cidade~ determina ~estado~.`, '', r`SELECT COUNT(DISTINCT cidade), COUNT(DISTINCT cidade || '|' || estado) FROM clientes;`),
  ]),

  L('indices', 'Índices e planos de execução', r`
## Como o banco encontra os dados
Sem índice, uma busca por ~cliente_id = 5~ precisa **ler a tabela inteira** (**SCAN**, custo O(n)). Com índice, o banco "pula direto" (**SEARCH**, O(log n)).

Use ~EXPLAIN QUERY PLAN~ para ver o que o banco vai fazer:

@sql
EXPLAIN QUERY PLAN
SELECT * FROM pedidos WHERE cliente_id = 5;
@

Agora com um índice:

@sql
CREATE INDEX idx_pedidos_cliente ON pedidos (cliente_id);
EXPLAIN QUERY PLAN
SELECT * FROM pedidos WHERE cliente_id = 5;
@
---
## Quando indexar (e quando não)
**Indexe** colunas usadas em ~WHERE~, ~JOIN~ e ~ORDER BY~ de consultas frequentes, com muitas linhas e valores bem variados.

**Cuidado:** índices ocupam espaço e deixam ~INSERT/UPDATE/DELETE~ mais lentos. Não crie em tabelas pequenas ou colunas com poucos valores (ex.: ~status~ com 4 valores).

Consultas **sargable** (que conseguem usar índice) evitam aplicar funções na coluna filtrada:

- ❌ ~WHERE strftime('%Y', data_pedido) = '2024'~ (aplica função em cada linha)
- ✅ ~WHERE data_pedido >= '2024-01-01' AND data_pedido < '2025-01-01'~
- ❌ ~WHERE LOWER(nome) = 'ana'~  ✅ ~WHERE nome = 'Ana'~ (ou índice em expressão)
- ❌ ~WHERE nome LIKE '%ana'~ (curinga no início)  ✅ ~LIKE 'ana%'~
`, [
    Q('No plano de execução, o que indica que o banco leu a tabela inteira?', ['SEARCH ... USING INDEX', 'SCAN tabela', 'COVERING INDEX', 'PRIMARY KEY'], 1, 'SCAN = leitura completa; SEARCH com INDEX = busca indexada.'),
    S(r`Mostre o plano de execução (~EXPLAIN QUERY PLAN~) da consulta ~SELECT * FROM pedidos WHERE cliente_id = 5~.`, '', r`EXPLAIN QUERY PLAN SELECT * FROM pedidos WHERE cliente_id = 5;`),
    S(r`Crie o índice ~idx_pedidos_cliente~ em ~pedidos(cliente_id)~ e **depois** mostre o plano da mesma consulta (~cliente_id = 5~). O resultado deve mostrar uso do índice.`, '', r`CREATE INDEX idx_pedidos_cliente ON pedidos (cliente_id);
EXPLAIN QUERY PLAN SELECT * FROM pedidos WHERE cliente_id = 5;`),
    S(r`**Reescreva para ser sargable**: este filtro aplica função na coluna. Mostre ~id~ e ~data_pedido~ dos pedidos de 2024 usando intervalo de datas (~>= '2024-01-01' AND < '2025-01-01'~), ordenado por ~id~.`, "SELECT id, data_pedido\nFROM pedidos\nWHERE strftime('%Y', data_pedido) = '2024'\nORDER BY id;", r`SELECT id, data_pedido FROM pedidos WHERE data_pedido >= '2024-01-01' AND data_pedido < '2025-01-01' ORDER BY id;`, 'Troque a comparação por um intervalo.'),
    S(r`Crie um **índice composto** ~idx_itens~ em ~itens_pedido(pedido_id, produto_id)~ e mostre o plano de ~SELECT * FROM itens_pedido WHERE pedido_id = 10 AND produto_id = 3~.`, '', r`CREATE INDEX idx_itens ON itens_pedido (pedido_id, produto_id);
EXPLAIN QUERY PLAN SELECT * FROM itens_pedido WHERE pedido_id = 10 AND produto_id = 3;`),
    Q('Qual coluna **menos** se beneficia de um índice?', ['~cliente_id~ em pedidos (milhões de linhas)', '~status~ com 4 valores possíveis', '~email~ único', '~data_pedido~ usada em filtros'], 1, 'Baixa seletividade: cada valor corresponde a uma grande fração da tabela.'),
    Q('Qual filtro é **sargable**?', ["~WHERE UPPER(nome) = 'ANA'~", "~WHERE nome LIKE '%ana'~", "~WHERE data_pedido >= '2024-06-01'~", '~WHERE preco + 10 > 100~'], 2, 'Comparação direta com a coluna, sem funções nem operações sobre ela.'),
  ]),

  L('dialetos', 'Dialetos de SQL e boas práticas', r`
## SQL é um padrão... com sotaques
O núcleo (SELECT, JOIN, GROUP BY, CTE, window functions) é igual em todos os bancos. Mudam as **funções** e alguns detalhes:

- **Datas**: SQLite ~strftime~ · PostgreSQL ~DATE_TRUNC('month', d)~, ~EXTRACT(YEAR FROM d)~ · MySQL ~DATE_FORMAT~, ~DATEDIFF~ · BigQuery ~DATE_TRUNC~, ~DATE_DIFF~ · SQL Server ~DATEPART~, ~DATEDIFF~
- **Limite**: ~LIMIT n~ (SQLite, PostgreSQL, MySQL, BigQuery) · ~TOP n~ / ~FETCH FIRST~ (SQL Server, Oracle)
- **Concatenar**: ~||~ (SQLite, PostgreSQL, Oracle) · ~CONCAT()~ (MySQL) · ~+~ (SQL Server)
- **Texto sem caixa**: ~ILIKE~ (PostgreSQL) · ~LIKE~ (MySQL é case-insensitive por padrão)
- **Estatística**: PostgreSQL tem ~STDDEV~, ~PERCENTILE_CONT~, ~MEDIAN~ em alguns (Oracle, Snowflake)

> 💡 Quem domina o núcleo muda de banco em poucos dias: é só consultar a documentação das funções.
---
## Hábitos de quem escreve SQL profissional
1. **Formate**: uma cláusula por linha, palavras-chave em maiúsculas, indentação
2. **Nunca ~SELECT *~ em código de produção** — liste as colunas
3. **Qualifique** colunas com apelido de tabela em joins
4. **Use CTEs** com nomes claros em vez de subconsultas aninhadas
5. **Cuidado com NULL**: ~= NULL~, ~NOT IN~, médias que ignoram NULL
6. **Teste contagens** antes e depois de joins
7. **Comente** a intenção de regras de negócio
8. Sempre rode um ~SELECT~ antes de ~UPDATE/DELETE~ e use transações
`, [
    Q('Qual forma limita o resultado a 5 linhas no SQL Server?', ['LIMIT 5', 'SELECT TOP 5 ...', 'ROWNUM <= 5 apenas', 'FIRST 5'], 1, 'SQL Server usa TOP (ou OFFSET/FETCH). LIMIT é de outros bancos.'),
    Q('Para truncar uma data para o mês no PostgreSQL você usaria...', ["strftime('%Y-%m', d)", "DATE_TRUNC('month', d)", 'MONTH_START(d)', 'd[:7]'], 1, 'DATE_TRUNC é o equivalente — no SQLite usamos strftime/date modifiers.'),
    Q('Por que evitar ~SELECT *~ em código de produção?', ['É proibido', 'Traz colunas desnecessárias, piora desempenho e quebra se a tabela mudar', 'Não funciona com JOIN', 'Só funciona com LIMIT'], 1, 'Liste as colunas que precisa: mais rápido, mais claro e mais estável.'),
    S(r`Formate/arrume e **execute**: mostre ~estado~ e a quantidade de clientes de cada estado com **mais de 4 clientes**, ordenado por quantidade desc e estado (~qtd~).`, 'select estado,count(*) qtd from clientes group by estado having count(*)>4 order by qtd desc,estado', r`SELECT estado, COUNT(*) AS qtd FROM clientes GROUP BY estado HAVING COUNT(*) > 4 ORDER BY qtd DESC, estado;`, 'O código já funciona; deixe-o legível em várias linhas e confirme o resultado.'),
    S(r`**Cuidado com NULL**: quantos clientes têm e-mail **diferente** de ~'x'~ (ou seja, ~email <> 'x'~)? Rode e perceba que quem tem e-mail NULL **não** entra. Mostre a contagem.`, '', r`SELECT COUNT(*) FROM clientes WHERE email <> 'x';`),
    S(r`Agora conte os clientes cujo e-mail é diferente de ~'x'~ **incluindo** os sem e-mail (~email <> 'x' OR email IS NULL~).`, '', r`SELECT COUNT(*) FROM clientes WHERE email <> 'x' OR email IS NULL;`),
    Q('O que o resultado "médio" de ~AVG(coluna)~ faz com linhas NULL?', ['Conta como zero', 'Ignora as linhas NULL', 'Dá erro', 'Usa o valor anterior'], 1, 'AVG ignora NULLs — pode distorcer análises se NULL significa "zero".'),
  ]),
]);

M('sql', 's9', '💼', 'SQL para Análise de Dados', 'KPIs, séries temporais, segmentação, funil, coortes e qualidade de dados', [
  L('kpis', 'KPIs de negócio com SQL', r`
## Do pedido ao indicador
Analistas transformam dados brutos em **indicadores (KPIs)** que respondem perguntas do negócio:

- **Receita**: ~SUM(quantidade * preco_unitario)~
- **Ticket médio**: receita ÷ nº de pedidos
- **Taxa de cancelamento**: cancelados ÷ total
- **Margem**: (receita − custo) ÷ receita
- **Itens por pedido**, **clientes ativos**, **taxa de recompra**

Um padrão útil é calcular todos os KPIs **em uma linha só**, com agregações condicionais:

@sql
SELECT COUNT(DISTINCT p.id) AS pedidos,
       ROUND(SUM(i.quantidade * i.preco_unitario), 2) AS receita,
       ROUND(SUM(i.quantidade * i.preco_unitario) / COUNT(DISTINCT p.id), 2) AS ticket
FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id
WHERE p.status <> 'cancelado';
@

> ⚠️ Defina **sempre** o que conta: a receita inclui cancelados? (Quase nunca.) Documentar a regra de negócio é parte do trabalho.
`, [
    S(r`**Receita líquida**: receita (2 casas) só dos pedidos **não cancelados**.`, '', r`SELECT ROUND(SUM(i.quantidade * i.preco_unitario), 2) FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id WHERE p.status <> 'cancelado';`),
    S(r`Mostre em uma linha, para pedidos **entregues**: ~pedidos~ (distintos), ~receita~ e ~ticket_medio~ (receita ÷ pedidos), 2 casas.`, '', r`SELECT COUNT(DISTINCT p.id) AS pedidos, ROUND(SUM(i.quantidade * i.preco_unitario), 2) AS receita, ROUND(SUM(i.quantidade * i.preco_unitario) / COUNT(DISTINCT p.id), 2) AS ticket_medio FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id WHERE p.status = 'entregue';`),
    S(r`**Margem bruta %** da loja nos pedidos entregues: ~(receita − custo) ÷ receita × 100~, 1 casa. (custo = ~quantidade * produtos.custo~)`, '', r`SELECT ROUND(100.0 * (SUM(i.quantidade * i.preco_unitario) - SUM(i.quantidade * pr.custo)) / SUM(i.quantidade * i.preco_unitario), 1) FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id JOIN produtos pr ON pr.id = i.produto_id WHERE p.status = 'entregue';`),
    S(r`**Taxa de cancelamento por canal** (%, 1 casa): ~canal~, ~pct_cancel~, ordenado por ~pct_cancel~ desc e ~canal~.`, '', r`SELECT canal, ROUND(100.0 * SUM(CASE WHEN status = 'cancelado' THEN 1 ELSE 0 END) / COUNT(*), 1) AS pct_cancel FROM pedidos GROUP BY canal ORDER BY pct_cancel DESC, canal;`),
    S(r`**Clientes ativos**: quantos clientes distintos compraram (pedido não cancelado) em **2024**? Uma coluna.`, '', r`SELECT COUNT(DISTINCT cliente_id) FROM pedidos WHERE status <> 'cancelado' AND data_pedido >= '2024-01-01' AND data_pedido < '2025-01-01';`),
    S(r`**Taxa de recompra**: entre os clientes que compraram (pedidos não cancelados), qual % fez **2 ou mais** pedidos? (1 casa)`, '', r`WITH c AS (SELECT cliente_id, COUNT(*) AS n FROM pedidos WHERE status <> 'cancelado' GROUP BY cliente_id) SELECT ROUND(100.0 * SUM(CASE WHEN n >= 2 THEN 1 ELSE 0 END) / COUNT(*), 1) FROM c;`),
    S(r`**Lucro por produto**: ~nome~ e ~lucro~ (soma de ~quantidade * (preco_unitario − custo)~, 2 casas) dos 5 produtos mais lucrativos (pedidos não cancelados). Desempate ~nome~.`, '', r`SELECT pr.nome, ROUND(SUM(i.quantidade * (i.preco_unitario - pr.custo)), 2) AS lucro FROM itens_pedido i JOIN pedidos p ON p.id = i.pedido_id JOIN produtos pr ON pr.id = i.produto_id WHERE p.status <> 'cancelado' GROUP BY pr.id, pr.nome ORDER BY lucro DESC, pr.nome LIMIT 5;`),
    S(r`**Receita por região** (cliente): ~'Sudeste'~ (SP, RJ, MG), ~'Sul'~ (PR, RS) e ~'Outras'~ — pedidos não cancelados. Colunas ~regiao~ e ~receita~ (2 casas), por receita desc.`, '', r`SELECT CASE WHEN c.estado IN ('SP','RJ','MG') THEN 'Sudeste' WHEN c.estado IN ('PR','RS') THEN 'Sul' ELSE 'Outras' END AS regiao, ROUND(SUM(i.quantidade * i.preco_unitario), 2) AS receita FROM pedidos p JOIN clientes c ON c.id = p.cliente_id JOIN itens_pedido i ON i.pedido_id = p.id WHERE p.status <> 'cancelado' GROUP BY regiao ORDER BY receita DESC;`),
  ]),

  L('tempo', 'Séries temporais: MoM, YoY e acumulados', r`
## Análises ao longo do tempo
Quase toda análise de negócio é uma **série temporal**: receita por dia/mês, usuários ativos, churn.

- **MoM** (month over month): este mês vs. mês anterior → ~LAG~
- **YoY** (year over year): este mês vs. mesmo mês do ano passado → ~LAG(…, 12)~ ou self-join
- **YTD** (year to date): acumulado do ano → ~SUM() OVER (PARTITION BY ano ORDER BY mes)~
- **Média móvel**: suaviza sazonalidade

@sql
WITH m AS (
  SELECT strftime('%Y', p.data_pedido) AS ano,
         strftime('%m', p.data_pedido) AS mes,
         SUM(i.quantidade * i.preco_unitario) AS receita
  FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id
  WHERE p.status <> 'cancelado'
  GROUP BY ano, mes
)
SELECT ano, mes, ROUND(receita, 2) AS receita,
       ROUND(SUM(receita) OVER (PARTITION BY ano ORDER BY mes), 2) AS acumulado_ano
FROM m ORDER BY ano, mes LIMIT 6;
@
`, [
    S(r`Receita **por mês** (pedidos não cancelados): ~mes~ (~'%Y-%m'~) e ~receita~ (2 casas), ordem cronológica, 6 últimos meses (use subconsulta/CTE para pegar os últimos).`, '', r`WITH m AS (SELECT strftime('%Y-%m', p.data_pedido) AS mes, ROUND(SUM(i.quantidade * i.preco_unitario), 2) AS receita FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id WHERE p.status <> 'cancelado' GROUP BY mes ORDER BY mes DESC LIMIT 6) SELECT * FROM m ORDER BY mes;`),
    S(r`**Crescimento YoY**: para cada mês de 2024 mostre ~mes~ (~'%m'~), ~r2024~, ~r2023~ e ~yoy_pct~ (variação %, 1 casa) — só pedidos não cancelados e meses presentes nos dois anos, ordenado por ~mes~.`, '', r`WITH m AS (SELECT strftime('%Y', p.data_pedido) AS ano, strftime('%m', p.data_pedido) AS mes, SUM(i.quantidade * i.preco_unitario) AS receita FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id WHERE p.status <> 'cancelado' GROUP BY ano, mes) SELECT a.mes, ROUND(a.receita, 2) AS r2024, ROUND(b.receita, 2) AS r2023, ROUND(100.0 * (a.receita - b.receita) / b.receita, 1) AS yoy_pct FROM m a JOIN m b ON b.mes = a.mes AND b.ano = '2023' WHERE a.ano = '2024' ORDER BY a.mes;`, 'Self-join da CTE: a = 2024, b = 2023, ligados pelo mês.'),
    S(r`**Receita acumulada no ano (YTD)**: ~ano~, ~mes~ (~'%m'~), ~receita~ e ~ytd~ (2 casas) — pedidos não cancelados, ordem por ~ano~, ~mes~, apenas 2024.`, '', r`WITH m AS (SELECT strftime('%Y', p.data_pedido) AS ano, strftime('%m', p.data_pedido) AS mes, SUM(i.quantidade * i.preco_unitario) AS receita FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id WHERE p.status <> 'cancelado' GROUP BY ano, mes) SELECT ano, mes, ROUND(receita, 2) AS receita, ROUND(SUM(receita) OVER (PARTITION BY ano ORDER BY mes), 2) AS ytd FROM m WHERE ano = '2024' ORDER BY ano, mes;`),
    S(r`**Sazonalidade semanal**: pedidos por **dia da semana** (~'%w'~ 0=domingo): ~dia~ e ~pedidos~, ordenado por ~dia~.`, '', r`SELECT strftime('%w', data_pedido) AS dia, COUNT(*) AS pedidos FROM pedidos GROUP BY dia ORDER BY dia;`),
    S(r`**Melhor mês da história**: ~mes~ (~'%Y-%m'~) e ~receita~ (2 casas) do mês com maior receita (pedidos não cancelados).`, '', r`SELECT strftime('%Y-%m', p.data_pedido) AS mes, ROUND(SUM(i.quantidade * i.preco_unitario), 2) AS receita FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id WHERE p.status <> 'cancelado' GROUP BY mes ORDER BY SUM(i.quantidade * i.preco_unitario) DESC LIMIT 1;`),
    S(r`**Média móvel de 3 meses da receita** (2 casas): ~mes~, ~receita~, ~mm3~, últimos 6 meses cronologicamente. (Calcule a média móvel sobre todos os meses e depois pegue os últimos 6.)`, '', r`WITH m AS (SELECT strftime('%Y-%m', p.data_pedido) AS mes, SUM(i.quantidade * i.preco_unitario) AS receita FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id WHERE p.status <> 'cancelado' GROUP BY mes), x AS (SELECT mes, ROUND(receita, 2) AS receita, ROUND(AVG(receita) OVER (ORDER BY mes ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS mm3 FROM m) SELECT * FROM x ORDER BY mes DESC LIMIT 6;`, 'Ordene DESC com LIMIT 6 só no final (a janela foi calculada antes).'),
    S(r`**Dias sem venda em dezembro/2024**: use um calendário recursivo e mostre os ~dia~ em que **não houve nenhum pedido** (qualquer status), em ordem.`, '', r`WITH RECURSIVE d(dia) AS (SELECT '2024-12-01' UNION ALL SELECT date(dia, '+1 day') FROM d WHERE dia < '2024-12-31') SELECT d.dia FROM d LEFT JOIN pedidos p ON p.data_pedido = d.dia WHERE p.id IS NULL ORDER BY d.dia;`),
  ]),

  L('segmentos', 'Segmentação: Pareto (ABC) e RFM', r`
## Curva ABC (Pareto)
Em geral, ~20% dos produtos geram ~80% da receita. A **curva ABC** classifica itens pela participação acumulada:

- **A**: até 80% acumulado · **B**: até 95% · **C**: o restante

@sql
WITH r AS (
  SELECT pr.nome, SUM(i.quantidade * i.preco_unitario) AS receita
  FROM itens_pedido i JOIN produtos pr ON pr.id = i.produto_id
  GROUP BY pr.id, pr.nome
)
SELECT nome, ROUND(receita, 2) AS receita,
       ROUND(100.0 * SUM(receita) OVER (ORDER BY receita DESC, nome) / SUM(receita) OVER (), 1) AS pct_acum
FROM r ORDER BY receita DESC, nome LIMIT 6;
@
---
## RFM: segmentando clientes
Três métricas por cliente:

- **R**ecência: há quantos dias comprou pela última vez
- **F**requência: quantas compras
- **M**onetário: quanto gastou

Combinando (por quartis ou faixas) identificamos *campeões*, *em risco*, *novos*… e direcionamos o marketing.

@sql
SELECT cliente_id,
       CAST(julianday('2024-12-31') - julianday(MAX(data_pedido)) AS INTEGER) AS recencia,
       COUNT(*) AS frequencia
FROM pedidos WHERE status <> 'cancelado'
GROUP BY cliente_id ORDER BY recencia LIMIT 5;
@
`, [
    S(r`**Receita por produto** (~nome~, ~receita~ 2 casas) e **participação acumulada** (~pct_acum~, 1 casa) — do maior para o menor, 8 primeiros. Use ~SUM() OVER (ORDER BY receita DESC, nome)~ e divida por ~SUM() OVER ()~. Todos os pedidos.`, '', r`WITH r AS (SELECT pr.nome, SUM(i.quantidade * i.preco_unitario) AS receita FROM itens_pedido i JOIN produtos pr ON pr.id = i.produto_id GROUP BY pr.id, pr.nome) SELECT nome, ROUND(receita, 2) AS receita, ROUND(100.0 * SUM(receita) OVER (ORDER BY receita DESC, nome) / SUM(receita) OVER (), 1) AS pct_acum FROM r ORDER BY receita DESC, nome LIMIT 8;`),
    S(r`**Classe ABC**: para cada produto, ~nome~ e ~classe~ (**A** se o % acumulado ≤ 80, **B** se ≤ 95, senão **C**). Mostre quantos produtos há em cada classe: colunas ~classe~, ~produtos~, ordenado por ~classe~.`, '', r`WITH r AS (SELECT pr.nome, SUM(i.quantidade * i.preco_unitario) AS receita FROM itens_pedido i JOIN produtos pr ON pr.id = i.produto_id GROUP BY pr.id, pr.nome), a AS (SELECT nome, 100.0 * SUM(receita) OVER (ORDER BY receita DESC, nome) / SUM(receita) OVER () AS pct FROM r) SELECT CASE WHEN pct <= 80 THEN 'A' WHEN pct <= 95 THEN 'B' ELSE 'C' END AS classe, COUNT(*) AS produtos FROM a GROUP BY classe ORDER BY classe;`),
    S(r`**Recência e frequência** por cliente (pedidos não cancelados, referência ~2024-12-31~): ~cliente_id~, ~recencia~ (dias, inteiro desde o último pedido), ~frequencia~. Os 8 clientes mais recentes (ordem ~recencia~, ~cliente_id~).`, '', r`SELECT cliente_id, CAST(julianday('2024-12-31') - julianday(MAX(data_pedido)) AS INTEGER) AS recencia, COUNT(*) AS frequencia FROM pedidos WHERE status <> 'cancelado' GROUP BY cliente_id ORDER BY recencia, cliente_id LIMIT 8;`),
    S(r`Tabela **RFM completa**: ~cliente_id~, ~recencia~ (dias), ~frequencia~ e ~valor~ (2 casas) dos 6 clientes de **maior valor** (pedidos não cancelados; desempate ~cliente_id~).`, '', r`SELECT p.cliente_id, CAST(julianday('2024-12-31') - julianday(MAX(p.data_pedido)) AS INTEGER) AS recencia, COUNT(DISTINCT p.id) AS frequencia, ROUND(SUM(i.quantidade * i.preco_unitario), 2) AS valor FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id WHERE p.status <> 'cancelado' GROUP BY p.cliente_id ORDER BY SUM(i.quantidade * i.preco_unitario) DESC, p.cliente_id LIMIT 6;`),
    S(r`**Segmentos simples**: classifique clientes (com pedidos não cancelados) como ~'ativo'~ (última compra há ≤ 90 dias de 2024-12-31), ~'em risco'~ (≤ 365) ou ~'inativo'~. Mostre ~segmento~ e ~clientes~, ordenado por ~segmento~.`, '', r`WITH u AS (SELECT cliente_id, julianday('2024-12-31') - julianday(MAX(data_pedido)) AS dias FROM pedidos WHERE status <> 'cancelado' GROUP BY cliente_id) SELECT CASE WHEN dias <= 90 THEN 'ativo' WHEN dias <= 365 THEN 'em risco' ELSE 'inativo' END AS segmento, COUNT(*) AS clientes FROM u GROUP BY segmento ORDER BY segmento;`),
    S(r`**Ranking de cidades** por receita (pedidos não cancelados): ~cidade~, ~receita~ (2 casas) e ~posicao~ (~RANK()~ por receita desc). Mostre as 5 primeiras posições (ordenado por ~posicao~, ~cidade~).`, '', r`WITH c AS (SELECT cl.cidade, SUM(i.quantidade * i.preco_unitario) AS receita FROM pedidos p JOIN clientes cl ON cl.id = p.cliente_id JOIN itens_pedido i ON i.pedido_id = p.id WHERE p.status <> 'cancelado' GROUP BY cl.cidade) SELECT cidade, ROUND(receita, 2) AS receita, RANK() OVER (ORDER BY receita DESC) AS posicao FROM c ORDER BY posicao, cidade LIMIT 5;`),
    Q('Na análise RFM, o "R" mede...', ['Receita', 'Recência da última compra', 'Retenção', 'Região'], 1, 'Recência: há quanto tempo o cliente comprou pela última vez.'),
  ]),

  L('funil', 'Funil de conversão, coortes e retenção', r`
## Funil
A tabela ~eventos~ registra a jornada: ~visualizou~ → ~carrinho~ → ~comprou~. O **funil** mede quantos clientes chegam a cada etapa:

@sql
SELECT tipo, COUNT(DISTINCT cliente_id) AS clientes
FROM eventos
GROUP BY tipo;
@

A **taxa de conversão** de uma etapa para a seguinte = clientes da etapa seguinte ÷ clientes da etapa anterior.
---
## Coortes e retenção
Uma **coorte** é um grupo de clientes definido por um ponto de partida comum (ex.: mês da **primeira compra**). A **retenção** mostra quantos deles voltam nos meses seguintes.

@sql
WITH primeira AS (
  SELECT cliente_id, MIN(strftime('%Y-%m', data_pedido)) AS coorte
  FROM pedidos WHERE status <> 'cancelado' GROUP BY cliente_id
)
SELECT coorte, COUNT(*) AS clientes FROM primeira GROUP BY coorte ORDER BY coorte LIMIT 6;
@

Combine a coorte com os pedidos seguintes (join) para ver a atividade mês a mês.
`, [
    S(r`**Funil**: para cada ~tipo~ de evento, quantos clientes distintos (~clientes~). Ordene por ~clientes~ desc e ~tipo~.`, '', r`SELECT tipo, COUNT(DISTINCT cliente_id) AS clientes FROM eventos GROUP BY tipo ORDER BY clientes DESC, tipo;`),
    S(r`**Funil em uma linha**: ~visualizaram~, ~carrinho~, ~compraram~ (clientes distintos de cada etapa, via ~COUNT(DISTINCT CASE ...)~).`, '', r`SELECT COUNT(DISTINCT CASE WHEN tipo = 'visualizou' THEN cliente_id END) AS visualizaram, COUNT(DISTINCT CASE WHEN tipo = 'carrinho' THEN cliente_id END) AS carrinho, COUNT(DISTINCT CASE WHEN tipo = 'comprou' THEN cliente_id END) AS compraram FROM eventos;`),
    S(r`**Taxas de conversão** (%, 1 casa): ~visualizou→carrinho~ (~v_c~) e ~carrinho→comprou~ (~c_p~), em uma linha, usando clientes distintos.`, '', r`WITH f AS (SELECT COUNT(DISTINCT CASE WHEN tipo = 'visualizou' THEN cliente_id END) AS v, COUNT(DISTINCT CASE WHEN tipo = 'carrinho' THEN cliente_id END) AS c, COUNT(DISTINCT CASE WHEN tipo = 'comprou' THEN cliente_id END) AS p FROM eventos) SELECT ROUND(100.0 * c / v, 1) AS v_c, ROUND(100.0 * p / c, 1) AS c_p FROM f;`),
    S(r`**Abandono de carrinho**: ~cliente_id~ dos clientes que colocaram no carrinho mas **nunca compraram** (nos eventos), ordenado.`, '', r`SELECT DISTINCT cliente_id FROM eventos WHERE tipo = 'carrinho' EXCEPT SELECT cliente_id FROM eventos WHERE tipo = 'comprou' ORDER BY cliente_id;`),
    S(r`**Coortes**: número de clientes por **mês da primeira compra** (pedidos não cancelados): ~coorte~ (~'%Y-%m'~) e ~clientes~, ordenado por ~coorte~, 8 primeiras.`, '', r`WITH p AS (SELECT cliente_id, MIN(strftime('%Y-%m', data_pedido)) AS coorte FROM pedidos WHERE status <> 'cancelado' GROUP BY cliente_id) SELECT coorte, COUNT(*) AS clientes FROM p GROUP BY coorte ORDER BY coorte LIMIT 8;`),
    S(r`**Novos × recorrentes por ano**: para pedidos não cancelados de **2024**, quantos pedidos vieram de clientes cuja **primeira compra foi em 2024** (~novos~) e quantos de clientes que já tinham comprado antes (~recorrentes~). Uma linha.`, '', r`WITH f AS (SELECT cliente_id, MIN(data_pedido) AS primeira FROM pedidos WHERE status <> 'cancelado' GROUP BY cliente_id) SELECT SUM(CASE WHEN f.primeira >= '2024-01-01' THEN 1 ELSE 0 END) AS novos, SUM(CASE WHEN f.primeira < '2024-01-01' THEN 1 ELSE 0 END) AS recorrentes FROM pedidos p JOIN f ON f.cliente_id = p.cliente_id WHERE p.status <> 'cancelado' AND p.data_pedido >= '2024-01-01';`),
    S(r`**Retenção 2023→2024**: dos clientes que compraram em **2023**, quantos (e que %, 1 casa) voltaram a comprar em **2024**? Colunas ~clientes_2023~, ~voltaram~, ~retencao_pct~ (pedidos não cancelados).`, '', r`WITH a AS (SELECT DISTINCT cliente_id FROM pedidos WHERE status <> 'cancelado' AND data_pedido < '2024-01-01'), b AS (SELECT DISTINCT cliente_id FROM pedidos WHERE status <> 'cancelado' AND data_pedido >= '2024-01-01') SELECT COUNT(*) AS clientes_2023, SUM(CASE WHEN b.cliente_id IS NOT NULL THEN 1 ELSE 0 END) AS voltaram, ROUND(100.0 * SUM(CASE WHEN b.cliente_id IS NOT NULL THEN 1 ELSE 0 END) / COUNT(*), 1) AS retencao_pct FROM a LEFT JOIN b ON b.cliente_id = a.cliente_id;`),
  ]),

  L('qualidade', 'Qualidade de dados: duplicados, nulos e outliers', r`
## Antes de analisar, audite
Dados reais têm problemas. Boas queries de auditoria:

- **Nulos**: ~SUM(CASE WHEN col IS NULL THEN 1 ELSE 0 END)~
- **Duplicados**: ~GROUP BY colunas HAVING COUNT(*) > 1~
- **Integridade**: itens sem produto, pedidos sem cliente (~LEFT JOIN ... IS NULL~)
- **Intervalos**: valores impossíveis (preço negativo, data futura)
- **Outliers**: valores muito distantes do padrão

@sql
SELECT COUNT(*) AS total,
       SUM(CASE WHEN email IS NULL THEN 1 ELSE 0 END) AS sem_email,
       ROUND(100.0 * SUM(CASE WHEN email IS NULL THEN 1 ELSE 0 END) / COUNT(*), 1) AS pct_sem_email
FROM clientes;
@
---
## Outliers com estatística
Z-score: ~(x − média) / desvio~. Valores com |z| > 2 merecem atenção. Em SQLite calculamos o desvio manualmente: ~SQRT(AVG(x*x) − AVG(x)*AVG(x))~.

@sql
WITH t AS (SELECT pedido_id, SUM(quantidade * preco_unitario) AS total FROM itens_pedido GROUP BY pedido_id),
s AS (SELECT AVG(total) AS m, SQRT(AVG(total * total) - AVG(total) * AVG(total)) AS d FROM t)
SELECT pedido_id, ROUND(total, 2) AS total, ROUND((total - m) / d, 2) AS z
FROM t, s WHERE (total - m) / d > 2 ORDER BY z DESC LIMIT 5;
@
`, [
    S(r`**Auditoria de nulos** em ~clientes~: total de clientes, quantos **sem e-mail** e a % (1 casa). Colunas ~total~, ~sem_email~, ~pct~.`, '', r`SELECT COUNT(*) AS total, SUM(CASE WHEN email IS NULL THEN 1 ELSE 0 END) AS sem_email, ROUND(100.0 * SUM(CASE WHEN email IS NULL THEN 1 ELSE 0 END) / COUNT(*), 1) AS pct FROM clientes;`),
    S(r`**Duplicados**: quantos **nomes de clientes** aparecem mais de uma vez? Use uma subconsulta com ~GROUP BY nome HAVING COUNT(*) > 1~ e conte as linhas (pode dar 0 — e isso é uma boa notícia!).`, '', r`SELECT COUNT(*) FROM (SELECT nome FROM clientes GROUP BY nome HAVING COUNT(*) > 1) t;`),
    S(r`**Integridade**: existem itens de pedido cujo ~preco_unitario~ é **diferente** do ~preco~ atual do produto? Mostre a contagem de itens divergentes. (Dica: preços mudam com o tempo, então divergências são esperadas/comuns.)`, '', r`SELECT COUNT(*) FROM itens_pedido i JOIN produtos pr ON pr.id = i.produto_id WHERE i.preco_unitario <> pr.preco;`),
    S(r`**Datas inválidas**: existe pedido feito **antes** do cadastro do cliente? Mostre a contagem (~p.data_pedido < c.data_cadastro~).`, '', r`SELECT COUNT(*) FROM pedidos p JOIN clientes c ON c.id = p.cliente_id WHERE p.data_pedido < c.data_cadastro;`),
    S(r`**Outliers** de valor de pedido: calcule o total por pedido, a média e o desvio padrão populacional (~SQRT(AVG(t*t) - AVG(t)*AVG(t))~) e liste os ~pedido_id~ com **z > 2** (~total~, ~z~ com 2 casas), do maior para o menor ~z~.`, '', r`WITH t AS (SELECT pedido_id, SUM(quantidade * preco_unitario) AS total FROM itens_pedido GROUP BY pedido_id), s AS (SELECT AVG(total) AS m, SQRT(AVG(total * total) - AVG(total) * AVG(total)) AS d FROM t) SELECT pedido_id, ROUND(total, 2) AS total, ROUND((total - m) / d, 2) AS z FROM t, s WHERE (total - m) / d > 2 ORDER BY z DESC, pedido_id;`),
    S(r`**Pedidos órfãos de itens**: quantos pedidos **não têm nenhum item**? (anti-join). Uma coluna.`, '', r`SELECT COUNT(*) FROM pedidos p LEFT JOIN itens_pedido i ON i.pedido_id = p.id WHERE i.id IS NULL;`),
    Q('Para encontrar registros duplicados por e-mail, o padrão é...', ['SELECT DISTINCT email', 'GROUP BY email HAVING COUNT(*) > 1', 'ORDER BY email', 'WHERE email IS NULL'], 1, 'Agrupe pela chave "natural" e filtre grupos com mais de uma linha.'),
  ]),
]);

M('sql', 's10', '🧪', 'SQL para Ciência de Dados', 'Feature engineering, estatística, comparação de grupos e integração com Python', [
  L('features', 'Feature engineering com SQL', r`
## Do banco ao modelo
Antes de treinar um modelo, é preciso montar uma **tabela de features**: uma linha por entidade (cliente) e colunas que a descrevem. SQL é a ferramenta ideal — os dados já estão lá, e as agregações são rápidas.

Features comuns para clientes:
- **Comportamento**: nº pedidos, ticket médio, itens por pedido, dias desde a última compra
- **Preferências**: categoria mais comprada, canal preferido
- **Perfil**: tempo de cadastro, estado

@sql
SELECT p.cliente_id,
       COUNT(DISTINCT p.id) AS n_pedidos,
       ROUND(SUM(i.quantidade * i.preco_unitario), 2) AS gasto_total,
       COUNT(DISTINCT i.produto_id) AS produtos_distintos
FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id
WHERE p.status <> 'cancelado'
GROUP BY p.cliente_id
ORDER BY gasto_total DESC LIMIT 5;
@
---
## Cuidado com vazamento de dados (leakage)
Ao criar um **alvo** (label) — por exemplo "o cliente comprou nos últimos 60 dias?" — as features devem usar **só informações anteriores** à data de corte. Misturar futuro nas features gera modelos que parecem ótimos e falham em produção.

Também é comum dividir treino/teste de forma **determinística** com o módulo do id: ~id % 5 = 0~ → teste (20%).
`, [
    S(r`Monte features por cliente (pedidos **não cancelados**): ~cliente_id~, ~n_pedidos~ (distintos), ~gasto_total~ (2 casas) e ~itens~ (soma de ~quantidade~). Os 6 maiores por ~gasto_total~ (desempate ~cliente_id~).`, '', r`SELECT p.cliente_id, COUNT(DISTINCT p.id) AS n_pedidos, ROUND(SUM(i.quantidade * i.preco_unitario), 2) AS gasto_total, SUM(i.quantidade) AS itens FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id WHERE p.status <> 'cancelado' GROUP BY p.cliente_id ORDER BY SUM(i.quantidade * i.preco_unitario) DESC, p.cliente_id LIMIT 6;`),
    S(r`Acrescente o **ticket médio** (~gasto ÷ pedidos~, 2 casas) e os **dias desde a última compra** até ~2024-12-31~ (inteiro): ~cliente_id~, ~ticket~, ~dias_ultima~. Os 6 clientes de **maior ticket** (desempate ~cliente_id~).`, '', r`SELECT p.cliente_id, ROUND(SUM(i.quantidade * i.preco_unitario) / COUNT(DISTINCT p.id), 2) AS ticket, CAST(julianday('2024-12-31') - julianday(MAX(p.data_pedido)) AS INTEGER) AS dias_ultima FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id WHERE p.status <> 'cancelado' GROUP BY p.cliente_id ORDER BY SUM(i.quantidade * i.preco_unitario) / COUNT(DISTINCT p.id) DESC, p.cliente_id LIMIT 6;`),
    S(r`**Canal preferido**: para cada cliente (pedidos não cancelados), o ~canal~ em que mais comprou (desempate: ordem alfabética do canal). Colunas ~cliente_id~, ~canal_preferido~. Ordene por ~cliente_id~, 8 linhas. (CTE + ~ROW_NUMBER~)`, '', r`WITH c AS (SELECT cliente_id, canal, COUNT(*) AS n FROM pedidos WHERE status <> 'cancelado' GROUP BY cliente_id, canal), r AS (SELECT cliente_id, canal, ROW_NUMBER() OVER (PARTITION BY cliente_id ORDER BY n DESC, canal) AS rn FROM c) SELECT cliente_id, canal AS canal_preferido FROM r WHERE rn = 1 ORDER BY cliente_id LIMIT 8;`),
    S(r`**Rótulo (label)**: marque ~1~ se o cliente fez pelo menos um pedido não cancelado a partir de ~2024-11-01~ (~comprou_recente~), senão ~0~. Para **todos** os clientes (use ~LEFT JOIN~ ou ~EXISTS~). Mostre ~comprou_recente~ e ~clientes~, ordenado por ~comprou_recente~.`, '', r`SELECT CASE WHEN EXISTS (SELECT 1 FROM pedidos p WHERE p.cliente_id = c.id AND p.status <> 'cancelado' AND p.data_pedido >= '2024-11-01') THEN 1 ELSE 0 END AS comprou_recente, COUNT(*) AS clientes FROM clientes c GROUP BY comprou_recente ORDER BY comprou_recente;`),
    S(r`**Features sem vazamento**: considerando só pedidos **anteriores a ~2024-11-01~** (não cancelados), mostre por cliente ~cliente_id~, ~n_pedidos_antes~. Os 5 com mais pedidos (desempate ~cliente_id~).`, '', r`SELECT cliente_id, COUNT(*) AS n_pedidos_antes FROM pedidos WHERE status <> 'cancelado' AND data_pedido < '2024-11-01' GROUP BY cliente_id ORDER BY n_pedidos_antes DESC, cliente_id LIMIT 5;`),
    S(r`**Divisão treino/teste determinística**: classifique clientes em ~'teste'~ (se ~id % 5 = 0~) ou ~'treino'~. Mostre ~conjunto~ e ~clientes~, ordenado por ~conjunto~.`, '', r`SELECT CASE WHEN id % 5 = 0 THEN 'teste' ELSE 'treino' END AS conjunto, COUNT(*) AS clientes FROM clientes GROUP BY conjunto ORDER BY conjunto;`),
    S(r`**Variável categórica → numérica (one-hot)**: por ~cliente_id~ (primeiros 6 por id, só clientes com pedidos não cancelados), crie ~compra_games~ (1 se comprou algo de 'Games', senão 0) e ~compra_livros~ (idem 'Livros'). Use ~MAX(CASE ...)~.`, '', r`SELECT p.cliente_id, MAX(CASE WHEN ca.nome = 'Games' THEN 1 ELSE 0 END) AS compra_games, MAX(CASE WHEN ca.nome = 'Livros' THEN 1 ELSE 0 END) AS compra_livros FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id JOIN produtos pr ON pr.id = i.produto_id JOIN categorias ca ON ca.id = pr.categoria_id WHERE p.status <> 'cancelado' GROUP BY p.cliente_id ORDER BY p.cliente_id LIMIT 6;`),
    Q('O que é "vazamento de dados" (data leakage) ao criar features?', ['Perder dados do servidor', 'Usar informação do futuro (ou do próprio alvo) como feature', 'Usar muitas colunas', 'Exportar dados sem permissão'], 1, 'O modelo "enxerga" o que não saberia na hora da previsão, e o desempenho real despenca.'),
  ]),

  L('estatistica', 'Estatística descritiva em SQL', r`
## Média, variância e desvio padrão
SQLite não tem ~STDDEV~ nativo, mas a fórmula é simples:

- **Variância populacional**: ~AVG(x*x) − AVG(x)*AVG(x)~
- **Desvio padrão**: ~SQRT(variância)~

@sql
SELECT ROUND(AVG(preco), 2) AS media,
       ROUND(SQRT(AVG(preco * preco) - AVG(preco) * AVG(preco)), 2) AS desvio
FROM produtos;
@

Para **amostral**, multiplique a variância por ~n / (n − 1)~.
---
## Correlação e percentis
- **Correlação** de Pearson: ~(E[xy] − E[x]E[y]) / (σx · σy)~
- **Percentis**: use ~NTILE~/~ROW_NUMBER~ ou ~PERCENT_RANK()~

@sql
SELECT nome, preco,
       ROUND(PERCENT_RANK() OVER (ORDER BY preco), 2) AS percentil
FROM produtos ORDER BY preco LIMIT 5;
@

> 💡 Em PostgreSQL/BigQuery: ~STDDEV()~, ~VARIANCE()~, ~CORR(x, y)~, ~PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY x)~.
`, [
    S(r`Mostre a **média** e o **desvio padrão populacional** (2 casas) do ~preco~ dos produtos (~media~, ~desvio~).`, '', r`SELECT ROUND(AVG(preco), 2) AS media, ROUND(SQRT(AVG(preco * preco) - AVG(preco) * AVG(preco)), 2) AS desvio FROM produtos;`),
    S(r`Calcule o **desvio padrão amostral** (divide por n−1) dos ~salario~ dos funcionários (2 casas): ~SQRT((SUM(x*x) - SUM(x)*SUM(x)/COUNT(*)) / (COUNT(*) - 1))~.`, '', r`SELECT ROUND(SQRT((SUM(salario * salario) - SUM(salario) * SUM(salario) / COUNT(*)) / (COUNT(*) - 1)), 2) FROM funcionarios;`),
    S(r`**Coeficiente de variação** (desvio ÷ média, em %, 1 casa) do ~preco~ **por categoria** (~categoria_id~, ~cv_pct~), ordenado por ~categoria_id~. Use desvio populacional.`, '', r`SELECT categoria_id, ROUND(100.0 * SQRT(AVG(preco * preco) - AVG(preco) * AVG(preco)) / AVG(preco), 1) AS cv_pct FROM produtos GROUP BY categoria_id ORDER BY categoria_id;`),
    S(r`**Correlação** entre ~preco~ e ~estoque~ dos produtos (Pearson, 3 casas): ~(AVG(x*y) - AVG(x)*AVG(y)) / (σx * σy)~ com desvios populacionais.`, '', r`SELECT ROUND((AVG(preco * estoque) - AVG(preco) * AVG(estoque)) / (SQRT(AVG(preco * preco) - AVG(preco) * AVG(preco)) * SQRT(AVG(estoque * estoque) - AVG(estoque) * AVG(estoque))), 3) FROM produtos;`),
    S(r`**Percentil** de cada produto por preço (~PERCENT_RANK~, 2 casas): ~nome~, ~percentil~ dos 6 mais caros (ordem ~preco~ desc, ~nome~).`, '', r`SELECT nome, ROUND(PERCENT_RANK() OVER (ORDER BY preco), 2) AS percentil FROM produtos ORDER BY preco DESC, nome LIMIT 6;`),
    S(r`**Mediana do total por pedido** (2 casas): total por pedido em uma CTE e o truque do ~ROW_NUMBER~ com ~COUNT(*) OVER ()~.`, '', r`WITH t AS (SELECT pedido_id, SUM(quantidade * preco_unitario) AS total FROM itens_pedido GROUP BY pedido_id), r AS (SELECT total, ROW_NUMBER() OVER (ORDER BY total, pedido_id) AS rn, COUNT(*) OVER () AS n FROM t) SELECT ROUND(AVG(total), 2) FROM r WHERE rn IN ((n + 1) / 2, (n + 2) / 2);`),
    S(r`Compare **média × mediana** do total por pedido: se a média é bem maior, há cauda longa. Mostre ~media~ e ~mediana~ (2 casas) em uma linha.`, '', r`WITH t AS (SELECT pedido_id, SUM(quantidade * preco_unitario) AS total FROM itens_pedido GROUP BY pedido_id), r AS (SELECT total, ROW_NUMBER() OVER (ORDER BY total, pedido_id) AS rn, COUNT(*) OVER () AS n FROM t) SELECT ROUND((SELECT AVG(total) FROM t), 2) AS media, ROUND((SELECT AVG(total) FROM r WHERE rn IN ((n + 1) / 2, (n + 2) / 2)), 2) AS mediana;`),
  ]),

  L('comparar', 'Comparando grupos e testes A/B', r`
## Diferença entre grupos
Muito do trabalho de ciência de dados é comparar **grupos**: app vs. site, campanha A vs. B, antes vs. depois. Primeiro as **taxas**:

@sql
SELECT canal, COUNT(*) AS pedidos,
       ROUND(100.0 * SUM(CASE WHEN status = 'cancelado' THEN 1 ELSE 0 END) / COUNT(*), 1) AS pct_cancel
FROM pedidos GROUP BY canal;
@
---
## Significância estatística (z de duas proporções)
Uma diferença entre taxas pode ser apenas **acaso**. O teste z para duas proporções:

~z = (p1 − p2) / √( p·(1 − p)·(1/n1 + 1/n2) )~, onde ~p~ é a proporção combinada.

Regra prática: **|z| > 1,96** → diferença significativa ao nível de 95%.

> ⚠️ Amostras pequenas ⇒ pouco poder estatístico. Nunca conclua "A é melhor que B" só olhando as taxas brutas.
`, [
    S(r`Para cada ~canal~: ~pedidos~ e ~pct_cancel~ (1 casa), ordenado por ~canal~.`, '', r`SELECT canal, COUNT(*) AS pedidos, ROUND(100.0 * SUM(CASE WHEN status = 'cancelado' THEN 1 ELSE 0 END) / COUNT(*), 1) AS pct_cancel FROM pedidos GROUP BY canal ORDER BY canal;`),
    S(r`Compare **ticket médio** (por pedido não cancelado, 2 casas) entre canais ~'app'~ e ~'site'~: ~canal~, ~ticket~, ordenado por ~canal~.`, '', r`SELECT p.canal, ROUND(SUM(i.quantidade * i.preco_unitario) / COUNT(DISTINCT p.id), 2) AS ticket FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id WHERE p.status <> 'cancelado' AND p.canal IN ('app', 'site') GROUP BY p.canal ORDER BY p.canal;`),
    S(r`Compare a **conversão de carrinho para compra** (clientes distintos, %) entre o **primeiro semestre** (~data_evento < '2024-11-15'~) e o **restante** nos ~eventos~. Colunas ~periodo~ (~'antes'~/~'depois'~), ~carrinho~, ~compra~ (clientes distintos), ordenado por ~periodo~.`, '', r`SELECT CASE WHEN data_evento < '2024-11-15' THEN 'antes' ELSE 'depois' END AS periodo, COUNT(DISTINCT CASE WHEN tipo = 'carrinho' THEN cliente_id END) AS carrinho, COUNT(DISTINCT CASE WHEN tipo = 'comprou' THEN cliente_id END) AS compra FROM eventos GROUP BY periodo ORDER BY periodo;`),
    S(r`**Teste z de duas proporções** para a taxa de cancelamento entre ~'app'~ (grupo 1) e ~'site'~ (grupo 2). Mostre ~p_app~, ~p_site~ (3 casas) e ~z~ (3 casas). Use ~SQRT~, com ~p~ combinado = (x1+x2)/(n1+n2).`, '', r`WITH g AS (SELECT canal, COUNT(*) AS n, SUM(CASE WHEN status = 'cancelado' THEN 1 ELSE 0 END) AS x FROM pedidos WHERE canal IN ('app', 'site') GROUP BY canal), a AS (SELECT n AS n1, x AS x1 FROM g WHERE canal = 'app'), s AS (SELECT n AS n2, x AS x2 FROM g WHERE canal = 'site'), c AS (SELECT 1.0 * x1 / n1 AS p1, 1.0 * x2 / n2 AS p2, 1.0 * (x1 + x2) / (n1 + n2) AS p, n1, n2 FROM a, s) SELECT ROUND(p1, 3) AS p_app, ROUND(p2, 3) AS p_site, ROUND((p1 - p2) / SQRT(p * (1 - p) * (1.0 / n1 + 1.0 / n2)), 3) AS z FROM c;`),
    S(r`A diferença do exercício anterior é significativa? Mostre ~'sim'~ ou ~'não'~ (coluna ~significativo~) conforme |z| > 1.96.`, '', r`WITH g AS (SELECT canal, COUNT(*) AS n, SUM(CASE WHEN status = 'cancelado' THEN 1 ELSE 0 END) AS x FROM pedidos WHERE canal IN ('app', 'site') GROUP BY canal), a AS (SELECT n AS n1, x AS x1 FROM g WHERE canal = 'app'), s AS (SELECT n AS n2, x AS x2 FROM g WHERE canal = 'site'), c AS (SELECT 1.0 * x1 / n1 AS p1, 1.0 * x2 / n2 AS p2, 1.0 * (x1 + x2) / (n1 + n2) AS p, n1, n2 FROM a, s) SELECT CASE WHEN ABS((p1 - p2) / SQRT(p * (1 - p) * (1.0 / n1 + 1.0 / n2))) > 1.96 THEN 'sim' ELSE 'não' END AS significativo FROM c;`),
    Q('Duas taxas diferentes (ex.: 12% e 14%) sempre significam que os grupos são realmente diferentes?', ['Sim, sempre', 'Não — pode ser ruído; é preciso um teste estatístico e amostras suficientes', 'Só se a diferença for maior que 1%', 'Só em SQL'], 1, 'Variação amostral existe. Testes (como o z) quantificam a chance de a diferença ser acaso.'),
  ]),

  L('python-sql', 'Juntando SQL e Python', r`
## O fluxo de trabalho real
Na prática, cientistas de dados usam **SQL para buscar e agregar** (perto dos dados, rápido) e **Python para modelar e visualizar**.

O Python tem o módulo ~sqlite3~ na biblioteca padrão e o **pandas** lê o resultado direto:

@pyx
import sqlite3
import pandas as pd

con = sqlite3.connect("loja.db")
df = pd.read_sql_query("""
    SELECT cliente_id, COUNT(*) AS n_pedidos
    FROM pedidos
    GROUP BY cliente_id
""", con)
print(df.describe())
@
---
## Boas práticas na integração
- **Agregue no SQL**, traga só o necessário para o Python (milhares de linhas, não milhões)
- Use **parâmetros** em vez de montar SQL com f-strings (evita **SQL injection**):

@pyx
cur = con.execute("SELECT nome FROM clientes WHERE estado = ?", ("SP",))
print(cur.fetchall())
@

- Versione suas queries em arquivos ~.sql~; use CTEs para deixá-las legíveis
- Para grandes volumes: data warehouses (BigQuery, Snowflake, Redshift) + ferramentas como **dbt**
`, [
    Q('Por que usar parâmetros (~?~) em vez de concatenar texto no SQL em Python?', ['É mais rápido digitar', 'Evita SQL injection e problemas com aspas', 'O banco exige', 'Permite usar JOIN'], 1, 'Valores concatenados podem alterar a consulta (injeção). Parâmetros são tratados como dados.'),
    Q('Qual divisão de tarefas é mais eficiente?', ['Trazer todas as linhas e agregar em Python', 'Agregar/filtrar no SQL e levar o resultado ao Python', 'Fazer tudo em Python sem banco', 'Fazer modelagem em SQL'], 1, 'O banco é otimizado para agregações sobre grandes volumes.'),
    S(r`Antes de levar dados ao Python, **reduza no SQL**: mostre ~estado~ e ~qtd~ de clientes por estado (uma linha por estado), ordenado por ~qtd~ desc e ~estado~.`, '', r`SELECT estado, COUNT(*) AS qtd FROM clientes GROUP BY estado ORDER BY qtd DESC, estado;`),
    S(r`Um modelo precisa de uma tabela "larga". Gere por ~canal~ as colunas ~pedidos~, ~cancelados~ e ~entregues~ (contagens), ordenado por ~canal~.`, '', r`SELECT canal, COUNT(*) AS pedidos, SUM(CASE WHEN status = 'cancelado' THEN 1 ELSE 0 END) AS cancelados, SUM(CASE WHEN status = 'entregue' THEN 1 ELSE 0 END) AS entregues FROM pedidos GROUP BY canal ORDER BY canal;`),
    S(r`Um **dataset pronto para ML**: por cliente (que tem pedidos não cancelados), ~cliente_id~, ~n_pedidos~, ~gasto~ (2 casas) e ~estado~ (da tabela clientes). Os 6 de maior gasto (desempate ~cliente_id~).`, '', r`SELECT c.id AS cliente_id, COUNT(DISTINCT p.id) AS n_pedidos, ROUND(SUM(i.quantidade * i.preco_unitario), 2) AS gasto, c.estado FROM clientes c JOIN pedidos p ON p.cliente_id = c.id JOIN itens_pedido i ON i.pedido_id = p.id WHERE p.status <> 'cancelado' GROUP BY c.id, c.estado ORDER BY SUM(i.quantidade * i.preco_unitario) DESC, c.id LIMIT 6;`),
    S(r`**Amostragem reprodutível**: selecione ~id~ e ~nome~ de uma amostra de ~20%~ dos clientes de forma determinística (~id % 5 = 1~), ordenado por ~id~.`, '', r`SELECT id, nome FROM clientes WHERE id % 5 = 1 ORDER BY id;`),
  ]),
]);

M('sql', 's11', '🏆', 'Projetos finais', 'Desafios integradores: entrevistas, painel executivo e análise completa', [
  L('entrevista', 'Desafios de entrevista técnica', r`
## Os clássicos
Entrevistas de dados repetem os mesmos padrões. Domine-os e você resolve 80% das perguntas:

1. **N-ésimo maior** valor (salário, venda)
2. **Duplicados** e deduplicação
3. **Top-N por grupo**
4. **Acumulados** e comparação com o período anterior
5. **Quem nunca fez X** (anti-join)
6. **Sequências consecutivas** (gaps and islands)
7. **Pivot** e agregação condicional

Aqui vão problemas desse tipo, no nosso banco. Leia com calma, planeje (qual tabela? qual agrupamento?) e escreva.

> 💡 Em entrevistas, explique seu raciocínio em voz alta: "primeiro agrego por cliente, depois ranqueio…".
`, [
    S(r`**Segundo maior salário** da empresa (valor distinto). Uma coluna. (Dica: ~DISTINCT~, ~ORDER BY~ desc, ~LIMIT 1 OFFSET 1~.)`, '', r`SELECT DISTINCT salario FROM funcionarios ORDER BY salario DESC LIMIT 1 OFFSET 1;`),
    S(r`Em cada **departamento**, mostre o ~nome~ e o ~salario~ dos funcionários com **o 2º maior salário** (~DENSE_RANK~). Colunas ~departamento~, ~nome~, ~salario~, ordenado por ~departamento~.`, '', r`WITH r AS (SELECT departamento, nome, salario, DENSE_RANK() OVER (PARTITION BY departamento ORDER BY salario DESC) AS rk FROM funcionarios) SELECT departamento, nome, salario FROM r WHERE rk = 2 ORDER BY departamento, nome;`),
    S(r`**Clientes com o mesmo estado e quantidade de pedidos acima da média do seu estado**: mostre ~estado~, ~cliente_id~ e ~pedidos~ para clientes cuja contagem de pedidos é **maior que a média dos clientes do mesmo estado** (média sobre clientes que compraram). Ordene por ~estado~, ~cliente_id~.`, '', r`WITH c AS (SELECT cl.estado, p.cliente_id, COUNT(*) AS pedidos FROM pedidos p JOIN clientes cl ON cl.id = p.cliente_id GROUP BY cl.estado, p.cliente_id), m AS (SELECT estado, cliente_id, pedidos, AVG(pedidos) OVER (PARTITION BY estado) AS media FROM c) SELECT estado, cliente_id, pedidos FROM m WHERE pedidos > media ORDER BY estado, cliente_id;`),
    S(r`**Gaps and islands**: dias **consecutivos** com pedido. Para o mês de dezembro/2024, agrupe os dias distintos com pedido em "ilhas" de dias consecutivos e mostre ~inicio~, ~fim~ e ~dias~, ordenado por ~inicio~. (Truque: ~julianday(data) − ROW_NUMBER()~ é constante dentro da ilha.)`, '', r`WITH d AS (SELECT DISTINCT data_pedido AS dia FROM pedidos WHERE data_pedido >= '2024-12-01' AND data_pedido <= '2024-12-31'), g AS (SELECT dia, julianday(dia) - ROW_NUMBER() OVER (ORDER BY dia) AS grp FROM d) SELECT MIN(dia) AS inicio, MAX(dia) AS fim, COUNT(*) AS dias FROM g GROUP BY grp ORDER BY inicio;`),
    S(r`**Clientes que compraram em meses consecutivos**: ~cliente_id~ distintos que têm pedido (não cancelado) em um mês e também no mês seguinte. (Use ~LAG~ sobre os meses distintos de cada cliente; compare com ~date(... '+1 month')~.) Ordene por ~cliente_id~.`, '', r`WITH m AS (SELECT DISTINCT cliente_id, strftime('%Y-%m', data_pedido) AS mes FROM pedidos WHERE status <> 'cancelado'), x AS (SELECT cliente_id, mes, LAG(mes) OVER (PARTITION BY cliente_id ORDER BY mes) AS ant FROM m) SELECT DISTINCT cliente_id FROM x WHERE ant IS NOT NULL AND strftime('%Y-%m', date(ant || '-01', '+1 month')) = mes ORDER BY cliente_id;`),
    S(r`**Mediana por grupo**: a mediana do ~preco~ dos produtos de **cada categoria** (use ~categoria_id~). Colunas ~categoria_id~, ~mediana~ (2 casas), ordenado por ~categoria_id~. (Cada categoria tem 5 produtos → o do meio.)`, '', r`WITH r AS (SELECT categoria_id, preco, ROW_NUMBER() OVER (PARTITION BY categoria_id ORDER BY preco, id) AS rn, COUNT(*) OVER (PARTITION BY categoria_id) AS n FROM produtos) SELECT categoria_id, ROUND(AVG(preco), 2) AS mediana FROM r WHERE rn IN ((n + 1) / 2, (n + 2) / 2) GROUP BY categoria_id ORDER BY categoria_id;`),
  ]),

  L('painel', 'Projeto 1: painel executivo', r`
## Cenário
A diretoria quer um **painel mensal**. Cada exercício é uma "visualização" do painel; resolva-os como se fossem tarefas reais de um analista. **Regra de negócio**: receita considera apenas pedidos **não cancelados**.

Dica de organização: comece sempre por uma CTE ~vendas~ com uma linha por item já com a data, o canal, o cliente e a receita da linha; todas as perguntas ficam mais fáceis.

@sql
WITH vendas AS (
  SELECT p.id AS pedido_id, p.data_pedido, p.canal, p.cliente_id,
         i.produto_id, i.quantidade * i.preco_unitario AS receita
  FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id
  WHERE p.status <> 'cancelado'
)
SELECT COUNT(*) AS linhas, ROUND(SUM(receita), 2) AS receita FROM vendas;
@
`, [
    S(r`**Cartão de resumo**: ~pedidos~, ~clientes~ (distintos), ~receita~ e ~ticket~ (receita ÷ pedidos), tudo 2 casas onde couber. Uma linha.`, '', r`WITH vendas AS (SELECT p.id AS pedido_id, p.cliente_id, i.quantidade * i.preco_unitario AS receita FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id WHERE p.status <> 'cancelado') SELECT COUNT(DISTINCT pedido_id) AS pedidos, COUNT(DISTINCT cliente_id) AS clientes, ROUND(SUM(receita), 2) AS receita, ROUND(SUM(receita) / COUNT(DISTINCT pedido_id), 2) AS ticket FROM vendas;`),
    S(r`**Receita mensal de 2024 com variação MoM**: ~mes~ (~'%Y-%m'~), ~receita~ e ~mom_pct~ (1 casa; NULL em jan/2024 se não houver mês anterior **dentro do filtro** — considere todos os meses e depois filtre 2024). Ordem cronológica.`, '', r`WITH m AS (SELECT strftime('%Y-%m', p.data_pedido) AS mes, SUM(i.quantidade * i.preco_unitario) AS receita FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id WHERE p.status <> 'cancelado' GROUP BY mes), v AS (SELECT mes, ROUND(receita, 2) AS receita, ROUND(100.0 * (receita - LAG(receita) OVER (ORDER BY mes)) / LAG(receita) OVER (ORDER BY mes), 1) AS mom_pct FROM m) SELECT * FROM v WHERE mes >= '2024-01' ORDER BY mes;`),
    S(r`**Mix de canais**: ~canal~, ~receita~ (2 casas) e ~pct~ (% do total, 1 casa), do maior para o menor.`, '', r`WITH c AS (SELECT p.canal, SUM(i.quantidade * i.preco_unitario) AS receita FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id WHERE p.status <> 'cancelado' GROUP BY p.canal) SELECT canal, ROUND(receita, 2) AS receita, ROUND(100.0 * receita / SUM(receita) OVER (), 1) AS pct FROM c ORDER BY receita DESC;`),
    S(r`**Top 3 produtos de cada categoria por receita**: ~categoria~, ~produto~, ~receita~ (2 casas). Ordene por ~categoria~ e ~receita~ desc.`, '', r`WITH r AS (SELECT ca.nome AS categoria, pr.nome AS produto, SUM(i.quantidade * i.preco_unitario) AS receita FROM itens_pedido i JOIN pedidos p ON p.id = i.pedido_id JOIN produtos pr ON pr.id = i.produto_id JOIN categorias ca ON ca.id = pr.categoria_id WHERE p.status <> 'cancelado' GROUP BY ca.nome, pr.id, pr.nome), k AS (SELECT categoria, produto, receita, ROW_NUMBER() OVER (PARTITION BY categoria ORDER BY receita DESC, produto) AS rn FROM r) SELECT categoria, produto, ROUND(receita, 2) AS receita FROM k WHERE rn <= 3 ORDER BY categoria, receita DESC, produto;`),
    S(r`**Matriz mês × canal (pivot)**: para 2024, ~mes~ (~'%Y-%m'~) e a receita (2 casas) em colunas ~site~, ~app~, ~loja~. Ordem cronológica.`, '', r`SELECT strftime('%Y-%m', p.data_pedido) AS mes, ROUND(SUM(CASE WHEN p.canal = 'site' THEN i.quantidade * i.preco_unitario ELSE 0 END), 2) AS site, ROUND(SUM(CASE WHEN p.canal = 'app' THEN i.quantidade * i.preco_unitario ELSE 0 END), 2) AS app, ROUND(SUM(CASE WHEN p.canal = 'loja' THEN i.quantidade * i.preco_unitario ELSE 0 END), 2) AS loja FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id WHERE p.status <> 'cancelado' AND p.data_pedido >= '2024-01-01' GROUP BY mes ORDER BY mes;`),
    S(r`**Alerta de estoque**: produtos com ~estoque~ < 20 **e** que venderam (não cancelados) mais de 25 unidades. Mostre ~nome~, ~estoque~ e ~vendidas~, ordenado por ~vendidas~ desc e ~nome~.`, '', r`SELECT pr.nome, pr.estoque, SUM(i.quantidade) AS vendidas FROM produtos pr JOIN itens_pedido i ON i.produto_id = pr.id JOIN pedidos p ON p.id = i.pedido_id WHERE p.status <> 'cancelado' AND pr.estoque < 20 GROUP BY pr.id, pr.nome, pr.estoque HAVING SUM(i.quantidade) > 25 ORDER BY vendidas DESC, pr.nome;`),
  ]),

  L('clientes', 'Projeto 2: entendendo os clientes', r`
## Cenário
O time de marketing quer saber **quem são os melhores clientes**, **onde eles estão** e **quem está sumindo**. Você vai montar a base de análise passo a passo — o mesmo caminho de um projeto real de CRM/segmentação.

Plano:
1. Métricas por cliente (valor, frequência, recência)
2. Segmentos por faixas
3. Perfil geográfico e de canal
4. Clientes em risco de churn

Mantenha a regra: apenas pedidos **não cancelados**, data de referência ~2024-12-31~.
`, [
    S(r`**Base por cliente**: ~cliente_id~, ~pedidos~, ~valor~ (2 casas), ~ultima_compra~ (data) dos **5 clientes de maior valor** (desempate ~cliente_id~).`, '', r`SELECT p.cliente_id, COUNT(DISTINCT p.id) AS pedidos, ROUND(SUM(i.quantidade * i.preco_unitario), 2) AS valor, MAX(p.data_pedido) AS ultima_compra FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id WHERE p.status <> 'cancelado' GROUP BY p.cliente_id ORDER BY SUM(i.quantidade * i.preco_unitario) DESC, p.cliente_id LIMIT 5;`),
    S(r`**Quartis de valor**: classifique os clientes em quartis de ~valor~ (~NTILE(4)~, maior valor = quartil 1; desempate ~cliente_id~) e mostre, por ~quartil~, ~clientes~, ~valor_total~ e ~valor_medio~ (2 casas). Ordenado por ~quartil~.`, '', r`WITH v AS (SELECT p.cliente_id, SUM(i.quantidade * i.preco_unitario) AS valor FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id WHERE p.status <> 'cancelado' GROUP BY p.cliente_id), q AS (SELECT cliente_id, valor, NTILE(4) OVER (ORDER BY valor DESC, cliente_id) AS quartil FROM v) SELECT quartil, COUNT(*) AS clientes, ROUND(SUM(valor), 2) AS valor_total, ROUND(AVG(valor), 2) AS valor_medio FROM q GROUP BY quartil ORDER BY quartil;`),
    S(r`**Perfil por estado**: ~estado~, ~clientes~ (que compraram), ~valor~ (2 casas) e ~valor_por_cliente~ (2 casas), do maior para o menor ~valor_por_cliente~ (desempate ~estado~).`, '', r`SELECT c.estado, COUNT(DISTINCT c.id) AS clientes, ROUND(SUM(i.quantidade * i.preco_unitario), 2) AS valor, ROUND(SUM(i.quantidade * i.preco_unitario) / COUNT(DISTINCT c.id), 2) AS valor_por_cliente FROM clientes c JOIN pedidos p ON p.cliente_id = c.id JOIN itens_pedido i ON i.pedido_id = p.id WHERE p.status <> 'cancelado' GROUP BY c.estado ORDER BY SUM(i.quantidade * i.preco_unitario) / COUNT(DISTINCT c.id) DESC, c.estado;`),
    S(r`**Clientes em risco**: tiveram **≥ 3 pedidos** (não cancelados) mas a última compra foi há mais de **120 dias** de 2024-12-31. Mostre ~nome~, ~pedidos~ e ~dias~ (inteiro), ordenado por ~dias~ desc e ~nome~.`, '', r`SELECT c.nome, COUNT(*) AS pedidos, CAST(julianday('2024-12-31') - julianday(MAX(p.data_pedido)) AS INTEGER) AS dias FROM clientes c JOIN pedidos p ON p.cliente_id = c.id WHERE p.status <> 'cancelado' GROUP BY c.id, c.nome HAVING COUNT(*) >= 3 AND julianday('2024-12-31') - julianday(MAX(p.data_pedido)) > 120 ORDER BY dias DESC, c.nome;`),
    S(r`**Cross-sell**: quais **pares de categorias** são comprados juntos no mesmo pedido? Mostre ~cat_a~, ~cat_b~ (~a < b~ alfabeticamente) e ~pedidos~ (pedidos distintos), do mais frequente ao menos; desempate por ~cat_a~, ~cat_b~; 5 primeiros. (Self-join de itens→categorias.)`, '', r`WITH ic AS (SELECT DISTINCT i.pedido_id, ca.nome AS cat FROM itens_pedido i JOIN produtos pr ON pr.id = i.produto_id JOIN categorias ca ON ca.id = pr.categoria_id) SELECT a.cat AS cat_a, b.cat AS cat_b, COUNT(*) AS pedidos FROM ic a JOIN ic b ON a.pedido_id = b.pedido_id AND a.cat < b.cat GROUP BY a.cat, b.cat ORDER BY pedidos DESC, cat_a, cat_b LIMIT 5;`),
    S(r`**Clientes fantasmas**: cadastrados que **nunca fizeram pedido e também nunca geraram evento** de navegação (candidatos a campanha de reativação). Mostre ~id~ e ~nome~, ordenado por ~id~. (~NOT EXISTS~ duas vezes.)`, '', r`SELECT c.id, c.nome FROM clientes c WHERE NOT EXISTS (SELECT 1 FROM pedidos p WHERE p.cliente_id = c.id) AND NOT EXISTS (SELECT 1 FROM eventos e WHERE e.cliente_id = c.id) ORDER BY c.id;`),
  ]),

  L('final', 'Desafio final: o analista completo', r`
## Prova final
Você chegou ao último desafio. Os exercícios abaixo misturam **tudo** que aprendeu: junções, agregações, CTEs, window functions, tratamento de NULL e raciocínio de negócio.

Não há dicas guiadas: use o que sabe, quebre o problema em etapas e valide as contagens a cada passo.

Boa sorte — e parabéns pela jornada! Depois deste ponto, o melhor caminho é praticar com dados **seus** (um banco real do trabalho, datasets públicos) e aprofundar em: **PostgreSQL**, **modelagem dimensional**, **dbt**, **BigQuery/Snowflake**, e **Python (pandas)** para análise e modelos.
`, [
    S(r`Para os **pedidos entregues**, mostre por ~categoria~ (nome): ~receita~, ~lucro~ (receita − custo) e ~margem_pct~ (1 casa), só categorias com **lucro > 5000**, ordenadas por ~lucro~ desc. Valores com 2 casas.`, '', r`SELECT ca.nome AS categoria, ROUND(SUM(i.quantidade * i.preco_unitario), 2) AS receita, ROUND(SUM(i.quantidade * (i.preco_unitario - pr.custo)), 2) AS lucro, ROUND(100.0 * SUM(i.quantidade * (i.preco_unitario - pr.custo)) / SUM(i.quantidade * i.preco_unitario), 1) AS margem_pct FROM itens_pedido i JOIN pedidos p ON p.id = i.pedido_id JOIN produtos pr ON pr.id = i.produto_id JOIN categorias ca ON ca.id = pr.categoria_id WHERE p.status = 'entregue' GROUP BY ca.nome HAVING SUM(i.quantidade * (i.preco_unitario - pr.custo)) > 5000 ORDER BY lucro DESC;`),
    S(r`Para cada **trimestre** (~'2024-Q1'~ …) de 2024 mostre ~trimestre~, ~receita~ (2 casas, pedidos não cancelados), ~pedidos~ e a **variação % em relação ao trimestre anterior** (~var_pct~, 1 casa; considere 2023 também no cálculo e depois filtre 2024). Ordene por ~trimestre~. (Trimestre = ano || '-Q' || ((mês-1)/3+1).)`, '', r`WITH t AS (SELECT strftime('%Y', p.data_pedido) || '-Q' || ((CAST(strftime('%m', p.data_pedido) AS INTEGER) - 1) / 3 + 1) AS trimestre, SUM(i.quantidade * i.preco_unitario) AS receita, COUNT(DISTINCT p.id) AS pedidos FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id WHERE p.status <> 'cancelado' GROUP BY trimestre), v AS (SELECT trimestre, ROUND(receita, 2) AS receita, pedidos, ROUND(100.0 * (receita - LAG(receita) OVER (ORDER BY trimestre)) / LAG(receita) OVER (ORDER BY trimestre), 1) AS var_pct FROM t) SELECT * FROM v WHERE trimestre >= '2024' ORDER BY trimestre;`),
    S(r`**Os 3 melhores vendedores da loja física** (pedidos com ~vendedor_id~, não cancelados): ~vendedor~ (nome), ~pedidos~, ~receita~ (2 casas) e ~pct_loja~ (participação % na receita da loja, 1 casa). Do maior para o menor; desempate ~vendedor~.`, '', r`WITH v AS (SELECT f.nome AS vendedor, COUNT(DISTINCT p.id) AS pedidos, SUM(i.quantidade * i.preco_unitario) AS receita FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id JOIN funcionarios f ON f.id = p.vendedor_id WHERE p.status <> 'cancelado' GROUP BY f.id, f.nome) SELECT vendedor, pedidos, ROUND(receita, 2) AS receita, ROUND(100.0 * receita / SUM(receita) OVER (), 1) AS pct_loja FROM v ORDER BY receita DESC, vendedor LIMIT 3;`),
    S(r`**Cesta média por canal**: ~canal~, ~itens_por_pedido~ (soma de quantidade ÷ pedidos distintos, 2 casas) e ~produtos_por_pedido~ (linhas de item ÷ pedidos distintos, 2 casas). Pedidos não cancelados, ordenado por ~canal~.`, '', r`SELECT p.canal, ROUND(1.0 * SUM(i.quantidade) / COUNT(DISTINCT p.id), 2) AS itens_por_pedido, ROUND(1.0 * COUNT(*) / COUNT(DISTINCT p.id), 2) AS produtos_por_pedido FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id WHERE p.status <> 'cancelado' GROUP BY p.canal ORDER BY p.canal;`),
    S(r`**Clientes campeões**: estão no **topo 20% de valor** (~NTILE(5)~ = 1) **e** compraram em **pelo menos 3 meses diferentes**. Mostre ~nome~, ~valor~ (2 casas) e ~meses~ (distintos), ordenado por ~valor~ desc e ~nome~.`, '', r`WITH v AS (SELECT p.cliente_id, SUM(i.quantidade * i.preco_unitario) AS valor, COUNT(DISTINCT strftime('%Y-%m', p.data_pedido)) AS meses FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id WHERE p.status <> 'cancelado' GROUP BY p.cliente_id), q AS (SELECT cliente_id, valor, meses, NTILE(5) OVER (ORDER BY valor DESC, cliente_id) AS nt FROM v) SELECT c.nome, ROUND(q.valor, 2) AS valor, q.meses FROM q JOIN clientes c ON c.id = q.cliente_id WHERE q.nt = 1 AND q.meses >= 3 ORDER BY q.valor DESC, c.nome;`),
    S(r`**Relatório de saúde dos dados**: em uma única tabela de 4 linhas, colunas ~verificacao~ e ~problemas~: ~'clientes sem email'~, ~'produtos sem estoque'~, ~'pedidos sem itens'~, ~'clientes sem pedidos'~ (nessa ordem, use ~UNION ALL~ e ordene por uma coluna auxiliar ou mantenha a ordem escrita).`, '', r`SELECT 'clientes sem email' AS verificacao, COUNT(*) AS problemas FROM clientes WHERE email IS NULL UNION ALL SELECT 'produtos sem estoque', COUNT(*) FROM produtos WHERE estoque = 0 UNION ALL SELECT 'pedidos sem itens', COUNT(*) FROM pedidos p WHERE NOT EXISTS (SELECT 1 FROM itens_pedido i WHERE i.pedido_id = p.id) UNION ALL SELECT 'clientes sem pedidos', COUNT(*) FROM clientes c WHERE NOT EXISTS (SELECT 1 FROM pedidos p WHERE p.cliente_id = c.id);`),
    Q('Você terminou a trilha de SQL! Qual é o melhor próximo passo para virar especialista?', ['Parar de praticar', 'Praticar com dados reais, aprender um banco de produção (PostgreSQL) e ferramentas como dbt/BigQuery', 'Decorar todas as funções', 'Evitar Python'], 1, 'Prática constante com problemas reais + um banco de produção + ferramentas do ecossistema de dados. Parabéns!'),
  ]),
]);
