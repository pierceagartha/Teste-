// Valida TODO o conteúdo: roda cada solução, cada teste e cada exemplo da teoria.
// Uso:  DEPS=/caminho/com/node_modules node tools/validate.mjs [filtro-de-modulo]
import fs from 'fs';
import vm from 'vm';
import path from 'path';
import { createRequire } from 'module';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const DEPS = process.env.DEPS || root;
const require = createRequire(DEPS + '/');
const { loadPyodide } = require('pyodide');
const initSqlJs = require('sql.js');
const filter = process.argv[2] || '';

const ctx = vm.createContext({ console });
const load = (f) => vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
load('db-seed.js'); load('py-runner.js'); load('content/core.js');
const files = fs.readdirSync(path.join(root, 'content')).filter((f) => f.endsWith('.js') && f !== 'core.js').sort();
files.forEach((f) => load('content/' + f));
const C = vm.runInContext('CURRICULUM', ctx);
const seedSQL = vm.runInContext('buildSeedSQL()', ctx);

const py = await loadPyodide();
py.runPython(vm.runInContext('PY_RUNNER_SRC', ctx));
const runner = py.globals.get('_executar');
const runPy = (code, inp = '', test = '') => JSON.parse(runner(code, inp, test));

const SQL = await initSqlJs();
const base = new SQL.Database(); base.exec(seedSQL); const tpl = base.export(); base.close();
const fresh = () => { const d = new SQL.Database(tpl); d.exec('PRAGMA foreign_keys=ON;'); return d; };
const last = (res) => (res.length ? res[res.length - 1] : null);

const errs = [], warns = []; let nEx = 0, nTheory = 0, nLessons = 0;
const ids = new Set();
const E = (where, m) => errs.push(`✗ ${where}: ${m}`);
const W = (where, m) => warns.push(`! ${where}: ${m}`);
const fmtErr = (e) => `${e.type}: ${e.msg}${e.line ? ' (linha ' + e.line + ')' : ''}`;

for (const track of ['python', 'sql']) {
  for (const mod of C[track]) {
    if (filter && !mod.id.includes(filter)) continue;
    for (const les of mod.lessons) {
      nLessons++;
      if (ids.has(les.id)) E(les.id, 'id de lição duplicado'); ids.add(les.id);
      // exemplos da teoria
      const re = /^@(py|sql)\s*\n([\s\S]*?)\n@\s*$/gm; let m;
      while ((m = re.exec(les.theory))) {
        nTheory++;
        if (m[1] === 'py') { const r = runPy(m[2]); if (r.err) E(`${les.id} [teoria py]`, fmtErr(r.err) + '\n' + m[2]); }
        else { const d = fresh(); try { d.exec(m[2]); } catch (e) { E(`${les.id} [teoria sql]`, e.message + '\n' + m[2]); } finally { d.close(); } }
      }
      if (les.ex.length < 4) W(les.id, `poucos exercícios (${les.ex.length})`);
      les.ex.forEach((ex, i) => {
        nEx++; const w = `${les.id}#${i + 1}`;
        if (!ex.q) E(w, 'sem enunciado');
        if (ex.t === 'q') {
          if (!Array.isArray(ex.opts) || ex.opts.length < 2) E(w, 'quiz sem opções');
          if (!Number.isInteger(ex.ans) || ex.ans < 0 || ex.ans >= ex.opts.length) E(w, 'gabarito inválido');
        } else if (ex.t === 'py') {
          const r = runPy(ex.sol, ex.inp);
          if (r.err) E(w, 'solução falhou: ' + fmtErr(r.err));
          else if (!r.out.trim()) W(w, 'solução não imprime nada');
          if (ex.starter && ex.starter.trim()) { const s = runPy(ex.starter, ex.inp); if (!s.err && s.out === r.out) W(w, 'o código inicial já passa'); }
        } else if (ex.t === 'pt') {
          const r = runPy(ex.sol, '', ex.test);
          if (r.err) E(w, 'solução falhou: ' + fmtErr(r.err));
          const s = runPy(ex.starter || '', '', ex.test); if (!s.err) W(w, 'o código inicial já passa nos testes');
        } else if (ex.t === 'sql') {
          const d = fresh();
          try {
            const res = last(d.exec(ex.sol));
            if (!res) E(w, 'solução não retorna linhas/colunas'); else if (res.values.length === 0) W(w, 'solução retorna 0 linhas');
            else if (res.values.length > 400) W(w, 'solução retorna muitas linhas: ' + res.values.length);
          } catch (e) { E(w, 'solução falhou: ' + e.message); } finally { d.close(); }
        } else if (ex.t === 'sqld') {
          const d = fresh(), b = fresh();
          try {
            d.exec(ex.sol);
            const a = JSON.stringify(last(d.exec(ex.check)));
            let z = 'ERR'; try { z = JSON.stringify(last(b.exec(ex.check))); } catch (e) { /* tabela nova: mudou */ }
            if (a === z && !/rollback/i.test(ex.sol)) W(w, 'a solução não altera o resultado da consulta de verificação');
          } catch (e) { E(w, 'solução falhou: ' + e.message); } finally { d.close(); b.close(); }
        } else E(w, 'tipo desconhecido ' + ex.t);
      });
    }
  }
}
console.log(`\nLições: ${nLessons} | Exercícios: ${nEx} | Exemplos de teoria: ${nTheory}`);
for (const k of ['python', 'sql']) console.log(`  ${k}: ${C[k].reduce((a, m) => a + m.lessons.length, 0)} lições, ${C[k].reduce((a, m) => a + m.lessons.reduce((b, l) => b + l.ex.length, 0), 0)} exercícios`);
warns.forEach((x) => console.log(x));
errs.forEach((x) => console.log(x));
console.log(errs.length ? `\n${errs.length} ERRO(S)` : '\nTudo OK ✔', `(${warns.length} avisos)`);
process.exit(errs.length ? 1 : 0);
