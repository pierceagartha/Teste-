/* Banco de dados de treino ("Loja Dados") gerado de forma 100% determinística.
   Usado pelo worker de SQL (navegador) e pelo validador (Node). */
(function (root) {
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const DAY = 86400000, BASE = Date.UTC(2022, 0, 1);
  const dstr = (n) => new Date(BASE + n * DAY).toISOString().slice(0, 10);
  const dnum = (s) => Math.round((Date.parse(s + 'T00:00:00Z') - BASE) / DAY);
  const q = (v) => (v === null ? 'NULL' : typeof v === 'number' ? String(v) : "'" + String(v).replace(/'/g, "''") + "'");
  const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z]/g, '');

  function buildSeedSQL() {
    const r = mulberry32(42);
    const ri = (a, b) => a + Math.floor(r() * (b - a + 1));
    const pick = (a) => a[Math.floor(r() * a.length)];
    const rows = [];
    const ins = (t, cols, vals) => rows.push('INSERT INTO ' + t + ' (' + cols + ') VALUES (' + vals.map(q).join(',') + ');');

    const ddl = `
PRAGMA foreign_keys=OFF;
CREATE TABLE categorias (id INTEGER PRIMARY KEY, nome TEXT NOT NULL);
CREATE TABLE produtos (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, categoria_id INTEGER NOT NULL REFERENCES categorias(id), preco REAL NOT NULL, custo REAL NOT NULL, estoque INTEGER NOT NULL);
CREATE TABLE clientes (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, email TEXT, cidade TEXT NOT NULL, estado TEXT NOT NULL, data_cadastro TEXT NOT NULL);
CREATE TABLE funcionarios (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, cargo TEXT NOT NULL, departamento TEXT NOT NULL, salario REAL NOT NULL, gerente_id INTEGER REFERENCES funcionarios(id), data_admissao TEXT NOT NULL);
CREATE TABLE pedidos (id INTEGER PRIMARY KEY, cliente_id INTEGER NOT NULL REFERENCES clientes(id), data_pedido TEXT NOT NULL, status TEXT NOT NULL, canal TEXT NOT NULL, vendedor_id INTEGER REFERENCES funcionarios(id));
CREATE TABLE itens_pedido (id INTEGER PRIMARY KEY, pedido_id INTEGER NOT NULL REFERENCES pedidos(id), produto_id INTEGER NOT NULL REFERENCES produtos(id), quantidade INTEGER NOT NULL, preco_unitario REAL NOT NULL);
CREATE TABLE eventos (id INTEGER PRIMARY KEY, cliente_id INTEGER NOT NULL REFERENCES clientes(id), tipo TEXT NOT NULL, data_evento TEXT NOT NULL);
`;

    // categorias
    ['Eletrônicos', 'Livros', 'Casa', 'Esporte', 'Moda', 'Games'].forEach((n, i) => ins('categorias', 'id,nome', [i + 1, n]));

    // produtos [nome, categoria, preco, custo]
    const prods = [
      ['Fone Bluetooth', 1, 199.9, 110], ['Smartwatch', 1, 459, 280], ['Carregador Turbo', 1, 89.9, 40], ['Caixa de Som', 1, 249, 140], ['Webcam Full HD', 1, 179, 95],
      ['Python para Dados', 2, 89.9, 35], ['SQL na Prática', 2, 79.9, 30], ['Estatística Básica', 2, 69, 28], ['Romance Clássico', 2, 39.9, 15], ['Ficção Científica', 2, 49.9, 20],
      ['Cafeteira', 3, 219, 120], ['Aspirador Robô', 3, 899, 550], ['Luminária LED', 3, 59.9, 25], ['Jogo de Panelas', 3, 329, 180], ['Ventilador', 3, 189, 100],
      ['Tênis de Corrida', 4, 349, 190], ['Bola de Futebol', 4, 99, 45], ['Kit Halteres', 4, 159, 85], ['Corda de Pular', 4, 29.9, 10], ['Tapete de Yoga', 4, 79, 35],
      ['Camiseta Básica', 5, 49.9, 18], ['Calça Jeans', 5, 139, 65], ['Jaqueta', 5, 259, 130], ['Mochila', 5, 119, 55], ['Boné', 5, 39, 14],
      ['Controle Sem Fio', 6, 299, 170], ['Headset Gamer', 6, 229, 120], ['Mouse Gamer', 6, 149, 70], ['Teclado Mecânico', 6, 349, 190], ['Cadeira Gamer', 6, 1199, 700],
    ];
    prods.forEach((p, i) => ins('produtos', 'id,nome,categoria_id,preco,custo,estoque', [i + 1, p[0], p[1], p[2], p[3], (i + 1) % 7 === 0 ? 0 : ri(5, 200)]));

    // clientes
    const first = ['Ana', 'Bruno', 'Carla', 'Daniel', 'Eduarda', 'Felipe', 'Gabriela', 'Henrique', 'Iara', 'João', 'Karina', 'Lucas', 'Mariana', 'Nicolas', 'Olívia', 'Pedro', 'Rafaela', 'Sérgio', 'Tatiana', 'Vinícius'];
    const last = ['Silva', 'Santos', 'Oliveira', 'Souza', 'Lima', 'Pereira', 'Almeida', 'Carvalho', 'Ribeiro', 'Gomes', 'Barbosa', 'Araújo'];
    const cities = [['São Paulo', 'SP'], ['São Paulo', 'SP'], ['Campinas', 'SP'], ['Rio de Janeiro', 'RJ'], ['Niterói', 'RJ'], ['Belo Horizonte', 'MG'], ['Uberlândia', 'MG'], ['Curitiba', 'PR'], ['Porto Alegre', 'RS'], ['Salvador', 'BA'], ['Recife', 'PE'], ['Fortaleza', 'CE'], ['Brasília', 'DF']];
    const used = new Set(); const NC = 60; const cad = [];
    for (let i = 1; i <= NC; i++) {
      let nome; do { nome = pick(first) + ' ' + pick(last); } while (used.has(nome)); used.add(nome);
      const c = pick(cities); const d = ri(0, dnum('2024-06-30')); cad[i] = d;
      const email = i % 9 === 0 ? null : norm(nome) + '@email.com';
      ins('clientes', 'id,nome,email,cidade,estado,data_cadastro', [i, nome, email, c[0], c[1], dstr(d)]);
    }

    // funcionarios
    [
      [1, 'Helena Duarte', 'Diretora', 'Diretoria', 28000, null, '2015-03-01'], [2, 'Marcos Teixeira', 'Gerente de Vendas', 'Vendas', 15000, 1, '2017-06-12'],
      [3, 'Patrícia Lima', 'Gerente de TI', 'TI', 16500, 1, '2016-09-05'], [4, 'Rogério Alves', 'Gerente de Marketing', 'Marketing', 14000, 1, '2018-01-22'],
      [5, 'Camila Souza', 'Vendedora', 'Vendas', 5200, 2, '2019-02-11'], [6, 'Diego Martins', 'Vendedor', 'Vendas', 4800, 2, '2020-07-01'],
      [7, 'Fernanda Costa', 'Vendedora', 'Vendas', 5600, 2, '2018-11-19'], [8, 'Gustavo Rocha', 'Vendedor', 'Vendas', 4500, 2, '2022-03-14'],
      [9, 'Isabela Nunes', 'Analista de Dados', 'TI', 9800, 3, '2020-01-27'], [10, 'Joana Pires', 'Cientista de Dados', 'TI', 13500, 3, '2019-05-20'],
      [11, 'Kleber Santos', 'Desenvolvedor', 'TI', 10200, 3, '2021-08-09'], [12, 'Larissa Melo', 'Desenvolvedora', 'TI', 9600, 3, '2022-10-03'],
      [13, 'Murilo Ferreira', 'Analista de Marketing', 'Marketing', 6800, 4, '2021-04-12'], [14, 'Natália Barros', 'Designer', 'Marketing', 6200, 4, '2023-01-16'],
      [15, 'Otávio Ramos', 'Analista de Dados', 'TI', 9400, 3, '2023-05-08'], [16, 'Paula Cardoso', 'Estagiária', 'Marketing', 2200, 4, '2024-02-05'],
      [17, 'Rafael Gomes', 'Vendedor', 'Vendas', 4700, 2, '2023-09-18'], [18, 'Sabrina Freitas', 'Analista Financeiro', 'Financeiro', 8200, 1, '2019-10-14'],
      [19, 'Thiago Moreira', 'Analista Financeiro', 'Financeiro', 7900, 18, '2021-12-06'], [20, 'Úrsula Vieira', 'Contadora', 'Financeiro', 8800, 18, '2020-06-29'],
    ].forEach((f) => ins('funcionarios', 'id,nome,cargo,departamento,salario,gerente_id,data_admissao', f));

    // pedidos (clientes 1..54 compram; 55..60 nunca compram)
    const NP = 300, lo = dnum('2023-01-01'), hi = dnum('2024-12-31'), cut = dnum('2024-12-01');
    const ped = [];
    for (let i = 0; i < NP; i++) {
      const cid = ri(1, 54); const d = ri(Math.max(lo, cad[cid]), hi); ped.push({ cid, d });
    }
    ped.sort((a, b) => a.d - b.d);
    const vend = [5, 6, 7, 8, 17];
    ped.forEach((p, i) => {
      const id = i + 1; let st;
      if (p.d < cut) st = r() < 0.86 ? 'entregue' : 'cancelado';
      else st = pick(['enviado', 'pendente', 'entregue', 'cancelado', 'enviado']);
      const x = r(); const canal = x < 0.5 ? 'site' : x < 0.85 ? 'app' : 'loja';
      ins('pedidos', 'id,cliente_id,data_pedido,status,canal,vendedor_id', [id, p.cid, dstr(p.d), st, canal, canal === 'loja' ? pick(vend) : null]);
      const n = ri(1, 4); const ps = new Set();
      while (ps.size < n) ps.add(ri(1, 30));
      ps.forEach((pid) => { const qtd = r() < 0.7 ? 1 : ri(2, 3); ins('itens_pedido', 'pedido_id,produto_id,quantidade,preco_unitario', [id, pid, qtd, prods[pid - 1][2]]); });
    });

    // eventos (funil de e-commerce, out-dez/2024)
    const e0 = dnum('2024-10-01'), e1 = dnum('2024-12-31');
    for (let c = 1; c <= 54; c++) {
      if (r() < 0.25) continue;
      const d = ri(e0, e1 - 6);
      ins('eventos', 'cliente_id,tipo,data_evento', [c, 'visualizou', dstr(d)]);
      if (r() < 0.65) {
        const d2 = d + ri(0, 3); ins('eventos', 'cliente_id,tipo,data_evento', [c, 'carrinho', dstr(d2)]);
        if (r() < 0.55) ins('eventos', 'cliente_id,tipo,data_evento', [c, 'comprou', dstr(d2 + ri(0, 3))]);
      }
    }
    return ddl + rows.join('\n') + '\nPRAGMA foreign_keys=ON;';
  }
  root.buildSeedSQL = buildSeedSQL;
})(typeof self !== 'undefined' ? self : globalThis);
