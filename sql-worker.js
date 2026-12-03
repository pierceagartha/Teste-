/* Worker: executa SQL (SQLite via sql.js) em um banco novo a cada execução. */
importScripts('db-seed.js', 'vendor/sqljs/sql-wasm.js');
let SQL = null, tpl = null;
const ready = initSqlJs({ locateFile: (f) => 'vendor/sqljs/' + f }).then((S) => {
  SQL = S;
  const db = new SQL.Database();
  db.exec(buildSeedSQL());
  tpl = db.export();
  db.close();
  postMessage({ type: 'ready' });
});

const fresh = () => { const d = new SQL.Database(tpl); d.exec('PRAGMA foreign_keys=ON;'); return d; };
const nv = (v) => (typeof v === 'number' ? Math.round(v * 1e4) / 1e4 : v);
const key = (row) => JSON.stringify(row.map(nv));

function lastResult(res) { return res.length ? res[res.length - 1] : null; }

function compare(got, exp, ordered) {
  if (!got) return { ok: false, msg: 'Sua consulta não devolveu nenhuma tabela de resultado. Termine com um SELECT.' };
  if (got.columns.length !== exp.columns.length)
    return { ok: false, msg: `Número de colunas diferente: você retornou ${got.columns.length}, o esperado são ${exp.columns.length}.` };
  if (got.values.length !== exp.values.length)
    return { ok: false, msg: `Número de linhas diferente: você retornou ${got.values.length}, o esperado são ${exp.values.length}.` };
  let a = got.values.map(key), b = exp.values.map(key);
  if (!ordered) { a = a.slice().sort(); b = b.slice().sort(); }
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) {
      return { ok: false, msg: ordered && [...a].sort().join() === [...b].sort().join()
        ? 'As linhas estão certas, mas a ORDEM é diferente da pedida.'
        : 'O formato está certo, mas os valores não batem com o esperado. Revise filtros, cálculos e agrupamentos.' };
    }
  }
  return { ok: true };
}

onmessage = async (e) => {
  await ready;
  const { id, op, sql, sol, check, ordered } = e.data;
  try {
    if (op === 'run') {
      const db = fresh();
      try { const results = db.exec(sql); postMessage({ id, results, mod: db.getRowsModified() }); } finally { db.close(); }
    } else if (op === 'schema') {
      const db = fresh();
      try {
        const t = db.exec("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY rowid")[0].values.map((v) => v[0]);
        const out = t.map((n) => ({
          name: n,
          cols: db.exec(`PRAGMA table_info(${n})`)[0].values.map((c) => ({ n: c[1], t: c[2], pk: c[5] })),
          n: db.exec(`SELECT COUNT(*) FROM ${n}`)[0].values[0][0],
          sample: db.exec(`SELECT * FROM ${n} LIMIT 3`)[0],
        }));
        postMessage({ id, schema: out });
      } finally { db.close(); }
    } else if (op === 'check') {
      const d1 = fresh(), d2 = fresh();
      try {
        const rs = d2.exec(sol);
        let got, exp, userRes = null;
        const ru = d1.exec(sql);
        if (check) { got = lastResult(d1.exec(check)); exp = lastResult(d2.exec(check)); userRes = lastResult(ru); }
        else { got = lastResult(ru); exp = lastResult(rs); userRes = got; }
        const v = compare(got, exp, ordered);
        postMessage({ id, ok: v.ok, msg: v.msg || '', got: userRes, expRows: exp ? exp.values.length : 0 });
      } finally { d1.close(); d2.close(); }
    }
  } catch (err) {
    postMessage({ id, error: String(err.message || err) });
  }
};
