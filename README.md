# 📊 Dados do Zero — Python e SQL

App de estudo (PWA) para aprender **Python** e **SQL** do zero ao avançado, com foco em **Análise e Ciência de Dados**.
Aprendizado imediato: ~80% prática, ~20% teoria. Funciona no **celular (prioridade)** e no PC, e **100% offline** depois do primeiro acesso.

- 🐍 **Trilha Python** — 45 lições, 324 exercícios (variáveis → laços → estruturas → funções → POO → geradores/decoradores → estatística e limpeza de dados → boas práticas)
- 🗄️ **Trilha SQL** — 48 lições, 352 exercícios (SELECT → JOINs → CTEs → window functions → DDL/DML → modelagem/índices → KPIs, coortes, funil, RFM → feature engineering e estatística → projetos finais)
- ⌨️ **Prática livre** em Python e SQL
- Código executa **de verdade no aparelho**: Python via [Pyodide](https://pyodide.org) e SQL via SQLite ([sql.js](https://sql.js.org)) em Web Workers (loops infinitos são interrompidos sozinhos)
- Banco de treino "Loja Dados" (clientes, produtos, pedidos, itens, funcionários, eventos) gerado de forma determinística
- Correção automática, dicas, solução, XP, nível e sequência diária. Progresso salvo no próprio aparelho (exportável)

## Publicar no GitHub Pages (PWA)

1. Suba este repositório para o GitHub.
2. **Settings → Pages → Build and deployment → Source: "Deploy from a branch"**, escolha a branch (ex.: `main`) e a pasta `/ (root)`.
3. Abra `https://SEU-USUARIO.github.io/NOME-DO-REPO/` no celular.
4. **Android/Chrome**: menu ⋮ → *Instalar app*. **iPhone/Safari**: Compartilhar → *Adicionar à Tela de Início*.

Na primeira visita o app baixa ~14 MB (os motores de Python e SQL) e guarda em cache; depois disso abre e roda sem internet.
Os caminhos são todos relativos, então funciona em qualquer subpasta. É necessário **HTTPS** (o GitHub Pages já fornece) ou `localhost`.

Para testar localmente: `python3 -m http.server 8080` e abra `http://localhost:8080` (não abra o `index.html` direto do disco: Workers e Service Worker exigem servidor).

> Ao publicar uma nova versão, altere `VERSION` em `sw.js` (ex.: `dz-v2`) para que os aparelhos atualizem o cache.

## Estrutura

```
index.html / styles.css / app.js   interface, editor, progresso, roteador
sw.js, manifest.webmanifest        PWA (offline + instalável)
py-worker.js, py-runner.js         execução de Python (Pyodide) isolada
sql-worker.js, db-seed.js          execução de SQL (SQLite) + banco de treino
content/                           todo o currículo (core.js = helpers)
vendor/                            Pyodide e sql.js (copiados de node_modules)
tools/validate.mjs                 valida TODOS os exercícios
```

## Escrevendo conteúdo

Cada arquivo em `content/` registra módulos com `M(...)`, lições com `L(...)` e exercícios:

| Helper | Tipo |
|---|---|
| `Q(enunciado, opções, índiceCorreto, explicação)` | múltipla escolha |
| `P(enunciado, código inicial, solução, dica, entrada)` | Python: compara a **saída** com a da solução |
| `PT(enunciado, inicial, solução, testes, dica)` | Python: roda **asserts** após o código do aluno |
| `S(enunciado, inicial, solução, dica)` | SQL: compara o **resultado** da consulta com o da solução |
| `SD(enunciado, inicial, solução, consultaDeVerificação, dica)` | SQL que altera dados: compara o **estado final** |

A teoria usa um mini-markdown: `## título`, `~código~`, `**negrito**`, `- lista`, `> 💡 dica`, `---` (nova "página"), e blocos
`@py … @` / `@sql … @` (com botão ▶ Executar), `@pyx` / `@sqlx` (só exibem) e `@out` (saída).

Depois de editar, valide tudo (roda cada solução, cada teste e cada exemplo de teoria):

```
npm install
npm run validate
```

## Atualizar os motores

`npm install && npm run vendor`
