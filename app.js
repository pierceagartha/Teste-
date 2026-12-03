'use strict';
/* Dados do Zero — app de estudo Python + SQL (PWA). Sem dependências externas. */

// ---------- utilidades ----------
const $ = (s, e = document) => e.querySelector(s);
const $$ = (s, e = document) => [...e.querySelectorAll(s)];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const todayStr = () => new Date().toISOString().slice(0, 10);
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600); }

// ---------- estado / progresso ----------
const KEY = 'dz_state_v1';
const defaults = { xp: 0, streak: 0, last: '', done: {}, lessons: {}, theme: 'auto', track: 'python', open: {}, lastLesson: '', play: { py: 'print("Olá, mundo!")', sql: 'SELECT * FROM clientes LIMIT 10;', pyin: '', mode: 'py' } };
let S;
try { S = Object.assign({}, defaults, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { S = Object.assign({}, defaults); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* modo privado */ } };
const level = () => Math.floor(S.xp / 250) + 1;
function applyTheme() {
  const dark = S.theme === 'dark' || (S.theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  const m = $('meta[name=theme-color]'); if (m) m.content = dark ? '#0b1020' : '#f5f7fb';
}
applyTheme();
function touchStreak() {
  const t = todayStr(); if (S.last === t) return;
  const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
  S.streak = S.last === y ? S.streak + 1 : 1; S.last = t;
}

// ---------- currículo ----------
const TRACKS = { python: { name: 'Python', icon: '🐍', color: 'var(--py)' }, sql: { name: 'SQL', icon: '🗄️', color: 'var(--sql)' } };
const ALL = {}; const ORDER = { python: [], sql: [] };
for (const tr of Object.keys(TRACKS)) for (const m of CURRICULUM[tr]) for (const l of m.lessons) { ALL[l.id] = l; ORDER[tr].push(l); }
const exId = (l, i) => l.id + '#' + i;
const lessonDone = (l) => !!S.lessons[l.id];
const lessonProgress = (l) => l.ex.filter((_, i) => S.done[exId(l, i)]).length;
const trackStats = (tr) => {
  const ls = ORDER[tr]; const d = ls.filter(lessonDone).length;
  return { lessons: ls.length, done: d, ex: ls.reduce((a, l) => a + l.ex.length, 0), exDone: ls.reduce((a, l) => a + lessonProgress(l), 0) };
};
const nextLesson = (tr) => ORDER[tr].find((l) => !lessonDone(l)) || null;

// ---------- minimarkdown ----------
const codeStore = [];
function inline(s) {
  const parts = s.split('~'); let out = '';
  parts.forEach((p, i) => { out += i % 2 ? '<code>' + esc(p) + '</code>' : esc(p).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>'); });
  return out;
}
function md(src) {
  const lines = src.replace(/\r/g, '').split('\n'); const out = []; let para = [], list = [], i = 0;
  const fp = () => { if (para.length) { out.push('<p>' + inline(para.join(' ')) + '</p>'); para = []; } };
  const fl = () => { if (list.length) { out.push('<ul>' + list.map((x) => '<li>' + inline(x) + '</li>').join('') + '</ul>'); list = []; } };
  while (i < lines.length) {
    const ln = lines[i]; let m;
    if ((m = ln.match(/^@(py|sql|pyx|sqlx|out)\s*$/))) {
      fp(); fl(); const buf = []; i++;
      while (i < lines.length && lines[i].trim() !== '@') buf.push(lines[i++]);
      out.push(codeBlock(m[1], buf.join('\n').replace(/^\n+|\s+$/g, '')));
    } else if (/^##\s/.test(ln)) { fp(); fl(); out.push('<h3>' + inline(ln.slice(3)) + '</h3>'); }
    else if (/^- /.test(ln)) { fp(); list.push(ln.slice(2)); }
    else if (/^>\s?/.test(ln)) { fp(); fl(); const t = ln.replace(/^>\s?/, ''); out.push('<div class="' + (/^⚠/.test(t) ? 'warn' : 'tip') + '">' + inline(t) + '</div>'); }
    else if (!ln.trim()) { fp(); fl(); }
    else para.push(ln.trim());
    i++;
  }
  fp(); fl(); return out.join('');
}
function codeBlock(kind, code) {
  const lang = kind.startsWith('py') ? 'py' : kind.startsWith('sql') ? 'sql' : 'out';
  const runnable = kind === 'py' || kind === 'sql';
  const idx = runnable ? codeStore.push({ lang, code }) - 1 : -1;
  const hl = lang === 'py' ? hlPy(code) : lang === 'sql' ? hlSql(code) : esc(code);
  return `<div class="codeblk ${lang === 'out' ? 'outb' : ''}"><pre>${hl}</pre>` +
    (runnable ? `<div class="tools"><span class="tag">${lang === 'py' ? 'Python' : 'SQL'} · exemplo</span><button class="btn sm light" data-run="${idx}">▶ Executar</button></div><div class="res"></div>` : lang === 'out' ? '' : '') + '</div>';
}

// ---------- realce de sintaxe ----------
const PYKW = new Set('and as assert async await break class continue def del elif else except finally for from global if import in is lambda None nonlocal not or pass raise return try while with yield True False match case'.split(' '));
const PYBI = new Set('print len range int float str bool list dict set tuple input type sum min max abs round sorted reversed enumerate zip map filter any all isinstance open super self format repr id iter next'.split(' '));
function hlPy(src) {
  const re = /(#[^\n]*)|([fFrRbBuU]{0,2}(?:"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?))|(\b\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?\b)|([A-Za-z_]\w*)|(@\w+)/g;
  let o = '', last = 0, m;
  while ((m = re.exec(src))) {
    o += esc(src.slice(last, m.index)); last = re.lastIndex;
    if (m[1]) o += '<span class="tc">' + esc(m[1]) + '</span>';
    else if (m[2]) o += '<span class="ts">' + esc(m[2]) + '</span>';
    else if (m[3]) o += '<span class="tn">' + m[3] + '</span>';
    else if (m[4]) o += PYKW.has(m[4]) ? '<span class="tk">' + m[4] + '</span>' : PYBI.has(m[4]) ? '<span class="tf">' + m[4] + '</span>' : m[4];
    else o += '<span class="tf">' + esc(m[5]) + '</span>';
  }
  return o + esc(src.slice(last));
}
const SQLKW = new Set('select from where group by having order limit offset as distinct and or not in is null like between exists case when then else end join inner left right full outer cross on using union all intersect except insert into values update set delete create table drop alter add column view index unique primary key foreign references default check with recursive over partition rows range unbounded preceding following current row asc desc if begin commit rollback transaction returning natural glob escape collate cast replace trigger pragma explain query plan generated always stored filter window'.split(' '));
function hlSql(src) {
  const re = /(--[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|('(?:''|[^'])*'?|"[^"\n]*"?)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)(\s*\()?/g;
  let o = '', last = 0, m;
  while ((m = re.exec(src))) {
    o += esc(src.slice(last, m.index)); last = re.lastIndex;
    if (m[1]) o += '<span class="tc">' + esc(m[1]) + '</span>';
    else if (m[2]) o += '<span class="ts">' + esc(m[2]) + '</span>';
    else if (m[3]) o += '<span class="tn">' + m[3] + '</span>';
    else {
      const w = m[4], lw = w.toLowerCase();
      if (SQLKW.has(lw) && !(m[5] && !['in', 'exists', 'over', 'values', 'on', 'using', 'as', 'with', 'from', 'where', 'and', 'or', 'not', 'select', 'by', 'then', 'else', 'when', 'union', 'all', 'except', 'intersect', 'limit', 'having', 'join', 'case', 'filter', 'check', 'unique', 'key', 'references', 'primary', 'table', 'index', 'into', 'set', 'default'].includes(lw)))
        o += '<span class="tk">' + w + '</span>' + esc(m[5] || '');
      else if (m[5]) o += '<span class="tf">' + w + '</span>' + esc(m[5]);
      else o += w;
    }
  }
  return o + esc(src.slice(last));
}

// ---------- editor ----------
function makeEditor(host, lang, value, onRun) {
  host.innerHTML = '<div class="ed"><pre aria-hidden="true"></pre><textarea rows="6" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="Editor de código"></textarea></div>';
  const ta = $('textarea', host), pre = $('pre', host), hl = lang === 'py' ? hlPy : hlSql, ind = lang === 'py' ? '    ' : '  ';
  const sync = () => { pre.innerHTML = hl(ta.value) + '\n '; ta.style.height = 'auto'; ta.style.height = Math.max(150, ta.scrollHeight + 2) + 'px'; pre.scrollLeft = ta.scrollLeft; };
  const ins = (t, back = 0) => {
    ta.focus();
    let ok = false; try { ok = document.execCommand('insertText', false, t); } catch (e) { /* */ }
    if (!ok) { ta.setRangeText(t, ta.selectionStart, ta.selectionEnd, 'end'); }
    if (back) ta.selectionStart = ta.selectionEnd = ta.selectionStart - back;
    sync();
  };
  ta.value = value || ''; sync();
  ta.addEventListener('input', sync);
  ta.addEventListener('scroll', () => { pre.scrollLeft = ta.scrollLeft; });
  ta.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') { e.preventDefault(); ins(ind); }
    else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); onRun && onRun(); }
    else if (e.key === 'Enter' && lang === 'py') {
      const v = ta.value, pos = ta.selectionStart, ls = v.lastIndexOf('\n', pos - 1) + 1, line = v.slice(ls, pos);
      const sp = line.match(/^\s*/)[0]; const extra = /:\s*$/.test(line) ? ind : '';
      e.preventDefault(); ins('\n' + sp + extra);
    }
  });
  const keysPy = [['Tab', ind], ['( )', '()', 1], ['[ ]', '[]', 1], ['{ }', '{}', 1], ['"', '""', 1], ["'", "''", 1], [':', ':'], ['=', ' = '], ['==', ' == '], ['_', '_'], ['#', '# '], ['.', '.'], [',', ', '], ['+', ' + '], ['-', ' - '], ['*', ' * '], ['/', ' / '], ['<', ' < '], ['>', ' > '], ['\\n', '\\n']];
  const keysSql = [['( )', '()', 1], ["' '", "''", 1], ['*', '*'], [',', ', '], ['.', '.'], ['=', ' = '], ['<>', ' <> '], ['<', ' < '], ['>', ' > '], ['>=', ' >= '], ['<=', ' <= '], ['%', '%'], ['||', ' || '], [';', ';'], ['Tab', ind]];
  const kb = document.createElement('div'); kb.className = 'keys';
  (lang === 'py' ? keysPy : keysSql).forEach(([l, t, b]) => { const x = document.createElement('button'); x.type = 'button'; x.textContent = l; x.setAttribute('aria-label', 'Inserir ' + l); x.addEventListener('mousedown', (e) => e.preventDefault()); x.addEventListener('click', () => ins(t, b || 0)); kb.appendChild(x); });
  host.appendChild(kb);
  return { get: () => ta.value, set: (v) => { ta.value = v; sync(); }, focus: () => ta.focus(), ta };
}

// ---------- executores (Web Workers) ----------
class RPC {
  constructor(url, opts) { this.url = url; this.opts = opts; this.w = null; this.n = 0; this.pend = new Map(); this.rd = null; }
  start() {
    if (this.rd) return this.rd;
    this.rd = new Promise((res, rej) => {
      let w; try { w = this.w = new Worker(this.url, this.opts); } catch (e) { return rej(e); }
      w.onmessage = (e) => {
        const m = e.data;
        if (m.type === 'ready') res(); else if (m.type === 'status') setStatus(m.text); else if (m.type === 'fatal') rej(new Error(m.text));
        else { const p = this.pend.get(m.id); if (p) { clearTimeout(p.t); this.pend.delete(m.id); p.res(m); } }
      };
      w.onerror = (ev) => rej(new Error(ev.message || 'falha ao iniciar'));
    });
    this.rd.catch(() => this.reset());
    return this.rd;
  }
  async call(msg, ms = 10000) {
    try { await this.start(); } catch (e) { return { fatal: String(e.message || e) }; }
    return new Promise((res) => {
      const id = ++this.n; const t = setTimeout(() => { this.reset(); res({ timeout: true }); }, ms);
      this.pend.set(id, { res, t }); this.w.postMessage(Object.assign({}, msg, { id }));
    });
  }
  reset() {
    if (this.w) this.w.terminate(); this.w = null; this.rd = null;
    for (const [, p] of this.pend) { clearTimeout(p.t); p.res({ timeout: true }); } this.pend.clear();
  }
}
let statusEl = null;
function setStatus(t) { if (statusEl && document.body.contains(statusEl)) statusEl.innerHTML = t ? '<span class="spin"></span> ' + esc(t) : ''; }

const PYTIPS = {
  NameError: 'O nome usado não existe. Confira a digitação (Python diferencia maiúsculas de minúsculas) e se a variável foi criada antes.',
  SyntaxError: 'Erro de sintaxe: falta algum parêntese, aspas, dois-pontos ou há algo escrito errado perto da linha indicada.',
  IndentationError: 'Problema de indentação (os espaços no começo da linha). Blocos dentro de if/for/def usam 4 espaços.',
  TypeError: 'Tipos incompatíveis: confira se está somando texto com número ou chamando algo com argumentos errados.',
  ZeroDivisionError: 'Divisão por zero não existe.',
  IndexError: 'Índice fora da lista: lembre que a contagem começa em 0.',
  KeyError: 'Essa chave não existe no dicionário.',
  ValueError: 'O valor tem o tipo certo, mas não é válido para a operação.',
  AttributeError: 'Esse objeto não tem esse atributo/método. Confira o nome.',
  ModuleNotFoundError: 'Módulo não disponível neste ambiente.',
};
const Py = {
  rpc: new RPC('py-worker.js', { type: 'module' }),
  async run(code, o = {}) {
    const r = await this.rpc.call({ code, inp: o.inp || '', test: o.test || '' }, o.ms || 10000);
    if (r.timeout) return { out: '', err: { kind: 'error', type: 'Tempo esgotado', msg: 'O código demorou demais — provavelmente um loop infinito (ou o Python ainda está carregando; tente de novo).', line: 0 } };
    if (r.fatal) return { out: '', err: { kind: 'error', type: 'Executor indisponível', msg: 'Não consegui iniciar o Python (' + r.fatal + '). Abra o app por um servidor (GitHub Pages ou localhost), não direto do arquivo.', line: 0 } };
    return r;
  },
};
const SQLTR = [[/^no such column: (.+)/, 'a coluna "$1" não existe'], [/^no such table: (.+)/, 'a tabela "$1" não existe'], [/^near "(.+)": syntax error/, 'erro de sintaxe perto de "$1"'], [/^ambiguous column name: (.+)/, 'a coluna "$1" é ambígua (existe em mais de uma tabela; use tabela.coluna)'], [/^incomplete input/, 'comando incompleto (falta algo no final?)'], [/^UNIQUE constraint failed: (.+)/, 'valor duplicado em coluna única: $1'], [/^NOT NULL constraint failed: (.+)/, 'coluna obrigatória sem valor: $1'], [/^FOREIGN KEY constraint failed/, 'violação de chave estrangeira (a linha referenciada não existe ou ainda é usada)'], [/^misuse of aggregate/, 'uso indevido de função de agregação (talvez precise de GROUP BY ou HAVING)'], [/^(.+) is not a function/, 'função desconhecida: $1']];
const trSql = (m) => { for (const [re, t] of SQLTR) if (re.test(m)) return m.replace(re, t) + '  [' + m + ']'; return m; };
const Sql = {
  rpc: new RPC('sql-worker.js'),
  async call(msg) {
    const r = await this.rpc.call(msg, 8000);
    if (r.timeout) return { error: 'A consulta demorou demais (talvez uma recursão sem fim). Revise a condição de parada.' };
    if (r.fatal) return { error: 'Não consegui iniciar o SQL (' + r.fatal + '). Abra o app por um servidor (GitHub Pages ou localhost).' };
    if (r.error) r.error = trSql(r.error);
    return r;
  },
  run: (sql) => Sql.call({ op: 'run', sql }),
  check: (sql, sol, check, ordered) => Sql.call({ op: 'check', sql, sol, check, ordered }),
  schema: () => Sql.call({ op: 'schema' }),
};

function tableHTML(res, max = 50) {
  if (!res) return '';
  const n = res.values.length;
  const head = res.columns.map((c) => '<th>' + esc(c) + '</th>').join('');
  const body = res.values.slice(0, max).map((r) => '<tr>' + r.map((v) => v === null ? '<td class="nl">NULL</td>' : typeof v === 'number' ? '<td class="num">' + (Number.isInteger(v) ? v : +v.toFixed(4)) + '</td>' : '<td>' + esc(v) + '</td>').join('') + '</tr>').join('');
  return `<div class="tbl"><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody><caption>${n} linha${n === 1 ? '' : 's'}${n > max ? ' (mostrando ' + max + ')' : ''}</caption></table></div>`;
}
function pyErrHTML(e) {
  const tip = PYTIPS[e.type] ? '\n💡 ' + PYTIPS[e.type] : '';
  return `<span class="er">${esc(e.type)}${e.line ? ' (linha ' + e.line + ')' : ''}: ${esc(e.msg)}</span>${esc(tip)}`;
}
async function renderRun(lang, code, el, opts = {}) {
  el.classList.add('show'); el.innerHTML = '<span class="spin"></span> executando…';
  statusEl = el;
  if (lang === 'py') {
    const r = await Py.run(code, opts); statusEl = null;
    el.innerHTML = (r.out ? esc(r.out) : '') + (r.err ? (r.out ? '\n' : '') + pyErrHTML(r.err) : (r.out ? '' : '<span style="color:#64748b">(sem saída — use print() para mostrar algo)</span>'));
    return r;
  }
  const r = await Sql.run(code); statusEl = null;
  if (r.error) el.innerHTML = '<span class="er">Erro: ' + esc(r.error) + '</span>';
  else if (r.results && r.results.length) el.innerHTML = r.results.slice(-4).map((t) => tableHTML(t, 30).replace('class="tbl"', 'class="tbl" style="margin:0 0 8px;max-height:260px"')).join('');
  else el.innerHTML = '✔ Executado com sucesso. ' + (r.mod ? r.mod + ' linha(s) afetada(s).' : '');
  return r;
}

// ---------- roteador ----------
const app = $('#app');
function go(h) { if (location.hash === h) route(); else location.hash = h; }
function route() {
  const h = location.hash.replace(/^#\/?/, '').split('/'); window.scrollTo(0, 0);
  closeSheet();
  if (h[0] === 'lesson' && ALL[h[1]]) return viewLesson(ALL[h[1]]);
  if (h[0] === 'play') return viewPlay(h[1]);
  return viewHome();
}
window.addEventListener('hashchange', route);

// ---------- home ----------
function header() {
  const lv = level(), into = S.xp % 250;
  return `<div class="top"><h1>📊 Dados do Zero</h1><span class="chip" title="Dias seguidos">🔥 ${S.streak}</span><span class="chip" title="Nível ${lv}">⭐ ${S.xp} XP</span><button class="ib" data-act="settings" aria-label="Configurações">⚙️</button></div>
  <div class="bar" title="Nível ${lv}"><i style="width:${into / 2.5}%"></i></div>`;
}
function viewHome() {
  const tr = S.track in TRACKS ? S.track : 'python';
  const st = trackStats(tr), nxt = nextLesson(tr);
  const mods = CURRICULUM[tr].map((m, mi) => {
    const dn = m.lessons.filter(lessonDone).length;
    const open = S.open[m.id] ? 'open' : '';
    return `<div class="card mod ${open}" data-mod="${m.id}"><button data-act="mod" data-id="${m.id}"><span class="ico">${m.icon}</span><span class="t"><b>${mi + 1}. ${esc(m.title)}</b><small>${esc(m.desc)}</small></span><span class="cnt">${dn}/${m.lessons.length}</span></button>
    <div class="lessons">${m.lessons.map((l, li) => `<button class="les ${lessonDone(l) ? 'done' : ''}" data-act="lesson" data-id="${l.id}"><span class="n">${lessonDone(l) ? '✓' : li + 1}</span><span class="nm">${esc(l.title)}<br><small>${lessonProgress(l)}/${l.ex.length} exercícios</small></span><span>›</span></button>`).join('')}</div></div>`;
  }).join('');
  const pct = Math.round((st.exDone / st.ex) * 100) || 0;
  app.innerHTML = header() + `
  <div class="tabs"><button class="${tr === 'python' ? 'on' : ''}" data-act="track" data-id="python">🐍 Python</button><button class="${tr === 'sql' ? 'on' : ''}" data-act="track" data-id="sql">🗄️ SQL</button><button data-act="play">⌨️ Praticar livre</button></div>
  <div class="card hero"><h2>${nxt ? (S.lastLesson && ALL[S.lastLesson] && ALL[S.lastLesson].track === tr && !lessonDone(ALL[S.lastLesson]) ? 'Continue de onde parou' : 'Próxima lição') : '🏆 Trilha concluída!'}</h2>
    <p>${nxt ? esc(nxt.title) : 'Você completou todas as lições de ' + TRACKS[tr].name + '. Revise quando quiser!'}</p>
    <div class="bar"><i style="width:${pct}%"></i></div><p style="margin:6px 0 12px;font-size:.85rem">${st.done}/${st.lessons} lições · ${st.exDone}/${st.ex} exercícios (${pct}%)</p>
    ${nxt ? `<button class="btn light" data-act="lesson" data-id="${(S.lastLesson && ALL[S.lastLesson] && ALL[S.lastLesson].track === tr && !lessonDone(ALL[S.lastLesson]) ? S.lastLesson : nxt.id)}">▶ Estudar agora</button>` : ''}</div>
  ${mods}
  <p class="prog" style="text-align:center;margin-top:20px">Dica: faça 1 lição por dia. Pouco e todo dia vence muito de uma vez.</p>`;
}

// ---------- configurações ----------
let deferredInstall = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredInstall = e; });
function openSheet(html) {
  closeSheet(); const d = document.createElement('div'); d.className = 'sheet'; d.innerHTML = `<div class="box">${html}</div>`;
  d.addEventListener('click', (e) => { if (e.target === d) closeSheet(); }); document.body.appendChild(d); return d;
}
function closeSheet() { $$('.sheet').forEach((s) => s.remove()); }
function viewSettings() {
  const s = openSheet(`<div class="hd"><b>⚙️ Configurações</b><button class="ib" data-act="close">✕</button></div>
  <div class="card"><b>Tema</b><div class="row" style="margin-top:8px">${['auto', 'light', 'dark'].map((t) => `<button class="btn ${S.theme === t ? '' : 'ghost'} sm" data-act="theme" data-id="${t}">${{ auto: 'Automático', light: 'Claro', dark: 'Escuro' }[t]}</button>`).join('')}</div></div>
  <div class="card"><b>Seu progresso</b><p class="prog">Nível ${level()} · ${S.xp} XP · 🔥 ${S.streak} dia(s) seguidos · ${Object.keys(S.done).length} exercícios feitos</p>
  <div class="row"><button class="btn sec sm" data-act="export">⬇ Exportar</button><label class="btn sec sm">⬆ Importar<input type="file" accept=".json" hidden id="imp"></label><button class="btn ghost sm" data-act="reset" style="color:var(--bad)">Zerar</button></div></div>
  <div class="card"><b>Instalar / offline</b><p class="prog">${'serviceWorker' in navigator ? 'Instale na tela inicial para usar como app. Depois do primeiro carregamento tudo funciona sem internet.' : 'Este navegador não suporta modo offline.'}</p>${deferredInstall ? '<button class="btn sm" data-act="install">📲 Instalar app</button>' : '<p class="prog">No iPhone: Compartilhar → "Adicionar à Tela de Início". No Android/Chrome: menu ⋮ → "Instalar app".</p>'}</div>`);
  $('#imp', s).addEventListener('change', (e) => {
    const f = e.target.files[0]; if (!f) return; const rd = new FileReader();
    rd.onload = () => { try { const d = JSON.parse(rd.result); if (typeof d.xp !== 'number') throw 0; S = Object.assign({}, defaults, d); save(); applyTheme(); closeSheet(); route(); toast('Progresso importado!'); } catch (x) { toast('Arquivo inválido'); } }; rd.readAsText(f);
  });
}

// ---------- lição ----------
let cur = null;
function viewLesson(l) {
  S.lastLesson = l.id; save();
  const pages = l.theory.split(/\n---\n/).map((p) => p.trim()).filter(Boolean);
  cur = { l, pages, step: 0, st: l.ex.map(() => ({ tries: 0, hint: false, solved: false, shown: false, wrong: [] })), xp: 0, first: 0 };
  drawLesson();
}
const nSteps = () => cur.pages.length + cur.l.ex.length;
function stepbar() {
  const n = nSteps(); let h = '<div class="stepbar">';
  for (let i = 0; i < n; i++) {
    const isEx = i >= cur.pages.length; const done = isEx ? cur.st[i - cur.pages.length].solved || cur.st[i - cur.pages.length].shown : i < cur.step;
    h += `<i class="${i === cur.step ? 'cur' : done ? 'done' : !isEx ? 'th' : ''}"></i>`;
  }
  return h + '</div>';
}
function drawLesson() {
  const { l } = cur; const isTheory = cur.step < cur.pages.length;
  const head = `<div class="top"><button class="ib" data-act="home" aria-label="Voltar">←</button><h1>${esc(l.title)}</h1><span class="chip">⭐ ${S.xp}</span></div>${stepbar()}`;
  if (cur.step >= nSteps()) return drawDone(head);
  if (isTheory) {
    app.innerHTML = head + `<div class="card theory"><div class="lbl" style="color:var(--mut)">📖 Aprenda · ${cur.step + 1}/${cur.pages.length}</div>${md(cur.pages[cur.step])}</div>
    <div class="nav"><div class="in">${cur.step > 0 ? '<button class="btn ghost" data-act="prev" style="flex:.5">←</button>' : ''}<button class="btn" data-act="next">${cur.step === cur.pages.length - 1 ? '✍️ Praticar agora →' : 'Próximo →'}</button></div></div>`;
    return;
  }
  const i = cur.step - cur.pages.length, ex = l.ex[i], st = cur.st[i];
  app.innerHTML = head + `<div class="card"><div class="lbl" style="color:var(--mut)">✍️ Exercício ${i + 1}/${l.ex.length}${S.done[exId(l, i)] ? ' · ✓ já feito' : ''}</div><div class="q" id="stmt">${md(ex.q)}</div><div id="exbody"></div></div>
  <div class="nav"><div class="in"><button class="btn ghost" data-act="theory" style="flex:.6">📖 Teoria</button><button class="btn ok" id="cont" data-act="next" ${st.solved || st.shown ? '' : 'disabled'}>Continuar →</button></div></div>`;
  if (ex.t === 'q') drawQuiz(ex, st, i); else drawCode(ex, st, i);
}
function award(i, ok) {
  const st = cur.st[i], id = exId(cur.l, i);
  st.solved = true; touchStreak();
  if (!S.done[id]) { const x = 10 + (st.tries === 0 && !st.hint ? 5 : 0); S.xp += x; cur.xp += x; S.done[id] = 1; if (st.tries === 0 && !st.hint) cur.first++; }
  save(); $('#cont').disabled = false;
}
function drawQuiz(ex, st, i) {
  if (!st.order) { st.order = ex.opts.map((_, k) => k); for (let k = st.order.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [st.order[k], st.order[j]] = [st.order[j], st.order[k]]; } }
  const b = $('#exbody');
  b.innerHTML = '<div class="opts">' + st.order.map((k, n) => `<button class="opt ${st.solved ? (k === ex.ans ? 'ok' : 'dim') : st.wrong.includes(k) ? 'bad dim' : ''}" data-opt="${k}" ${st.solved || st.wrong.includes(k) ? 'disabled' : ''}><b>${'ABCDEFG'[n]}</b><span>${inline(ex.opts[k])}</span></button>`).join('') + '</div><div id="fb"></div>';
  if (st.solved && ex.why) $('#fb').innerHTML = `<div class="fb ok"><b>✔ Correto!</b> ${inline(ex.why)}</div>`;
  else if (st.wrong.length) $('#fb').innerHTML = '<div class="fb bad">Ainda não — tente outra opção.</div>';
  $$('.opt', b).forEach((o) => o.addEventListener('click', () => {
    const k = +o.dataset.opt;
    if (k === ex.ans) { award(i); drawQuiz(ex, st, i); } else { st.tries++; st.wrong.push(k); drawQuiz(ex, st, i); }
  }));
}
const normOut = (s) => String(s).replace(/\r/g, '').split('\n').map((x) => x.replace(/\s+$/, '')).join('\n').replace(/\s+$/, '');
const expCache = new Map();
function drawCode(ex, st, i) {
  const lang = ex.t === 'py' || ex.t === 'pt' ? 'py' : 'sql';
  const b = $('#exbody');
  b.innerHTML = `${lang === 'sql' ? '<div class="row" style="margin-bottom:8px"><button class="btn sec sm" data-act="schema">📋 Ver tabelas</button></div>' : ''}<div id="edhost"></div>
  <div class="acts"><button class="btn sec" id="brun">▶ Executar</button><button class="btn" id="bchk">✔ Verificar</button></div>
  <div class="acts" style="margin-top:-2px"><button class="btn ghost sm" id="bhint">💡 Dica</button><button class="btn ghost sm" id="bsol" ${st.tries >= 2 || st.hint ? '' : 'style="display:none"'}>👁 Ver solução</button></div>
  <div class="status" id="stat"></div><div id="res"></div><div id="fb"></div>`;
  const ed = makeEditor($('#edhost'), lang, st.code != null ? st.code : ex.starter || '', () => $('#bchk').click());
  ed.ta.addEventListener('input', () => { st.code = ed.get(); });
  const res = $('#res'), fb = $('#fb'); statusEl = $('#stat');
  const solBtn = () => { if (st.tries >= 2 || st.hint) $('#bsol').style.display = ''; };
  const runBox = () => { res.innerHTML = '<div class="out"></div>'; return $('.out', res); };
  if (st.solved) fb.innerHTML = '<div class="fb ok"><b>✔ Você já resolveu este exercício.</b></div>';

  $('#brun').onclick = async () => {
    const code = ed.get(); if (!code.trim()) return toast('Escreva algo primeiro 🙂');
    fb.innerHTML = ''; $('#brun').disabled = true;
    const box = runBox(); await renderRun(lang, code, box, { inp: ex.inp }); $('#brun').disabled = false;
  };
  $('#bhint').onclick = () => {
    st.hint = true; solBtn();
    fb.innerHTML = `<div class="fb info"><b>💡 Dica:</b> ${inline(ex.hint || (lang === 'sql' ? 'Releia a teoria, olhe as tabelas (📋) e monte a consulta por partes: FROM → WHERE → SELECT.' : 'Releia a teoria, rode seu código aos poucos e confira o que cada linha imprime.'))}</div>`;
  };
  $('#bsol').onclick = () => {
    st.shown = true; $('#cont').disabled = false; const id = exId(cur.l, i); if (!S.done[id]) { S.done[id] = 2; save(); }
    const code = lang === 'py' ? hlPy(ex.sol) : hlSql(ex.sol);
    fb.innerHTML = `<div class="fb info"><b>👁 Solução</b> (estude, depois tente reescrever sem olhar!)<div class="codeblk" style="margin-top:8px"><pre>${code}</pre></div><button class="btn sec sm" id="usesol">Copiar para o editor</button></div>`;
    $('#usesol').onclick = () => { ed.set(ex.sol); st.code = ex.sol; };
  };
  $('#bchk').onclick = async () => {
    const code = ed.get(); if (!code.trim()) return toast('Escreva seu código primeiro 🙂');
    $('#bchk').disabled = true; fb.innerHTML = ''; const box = runBox();
    let ok = false, msg = '';
    try {
      if (ex.t === 'pt') {
        const r = await renderRun('py', code, box, { test: ex.test });
        if (!r.err) ok = true; else msg = r.err.kind === 'test' ? '🧪 Teste falhou: ' + esc(r.err.msg) : 'Seu código deu erro. Leia a mensagem acima.';
        if (r.err && r.err.kind === 'test') box.innerHTML += '\n<span class="er">🧪 ' + esc(r.err.msg) + '</span>';
      } else if (ex.t === 'py') {
        const key = exId(cur.l, i); if (!expCache.has(key)) expCache.set(key, await Py.run(ex.sol, { inp: ex.inp }));
        const exp = expCache.get(key); const r = await renderRun('py', code, box, { inp: ex.inp });
        if (!r.err && normOut(r.out) === normOut(exp.out)) ok = true;
        else if (r.err) msg = 'Seu código deu erro. Leia a mensagem acima.';
        else msg = `A saída não é a esperada.<br><b>Esperado:</b><pre>${esc(exp.out)}</pre>`;
      } else {
        const sol = ex.sol, ordered = /order\s+by/i.test(sol.replace(/over\s*\((?:[^()]|\([^()]*\))*\)/gi, ''));
        const r = await Sql.check(code, sol, ex.check, ordered); statusEl = null;
        if (r.error) { box.innerHTML = '<span class="er">Erro: ' + esc(r.error) + '</span>'; msg = 'Sua consulta deu erro. Leia a mensagem acima.'; }
        else { box.outerHTML = r.got ? tableHTML(r.got, 30) : '<div class="out">(nenhuma tabela retornada)</div>'; if (r.ok) ok = true; else msg = esc(r.msg); }
      }
    } catch (e) { msg = 'Erro inesperado: ' + esc(e.message); }
    $('#bchk').disabled = false;
    if (ok) {
      award(i); const bonus = st.tries === 0 && !st.hint;
      fb.innerHTML = `<div class="fb ok"><b>🎉 Correto!${bonus ? ' +5 XP de bônus (de primeira!)' : ''}</b></div>`;
    } else {
      st.tries++; solBtn(); fb.innerHTML = `<div class="fb bad"><b>Quase lá.</b> ${msg}${st.tries >= 2 ? '<br><small>Travou? Use 💡 Dica ou 👁 Ver solução.</small>' : ''}</div>`;
    }
  };
}
function drawDone(head) {
  const { l } = cur; const first = !S.lessons[l.id]; const total = l.ex.length;
  const solved = cur.st.filter((s) => s.solved).length;
  if (first) { S.lessons[l.id] = 1; S.xp += 25; cur.xp += 25; touchStreak(); save(); }
  const nxt = ORDER[l.track][ORDER[l.track].indexOf(l) + 1];
  app.innerHTML = head + `<div class="card done-screen"><div class="big">${solved === total ? '🏆' : '✅'}</div><h2>Lição concluída!</h2><p>${esc(l.title)}</p>
  <div class="stat" style="color:var(--ink)"><div style="background:var(--priSoft)"><b>+${cur.xp}</b>XP</div><div style="background:var(--priSoft)"><b>${solved}/${total}</b>resolvidos</div><div style="background:var(--priSoft)"><b>${cur.first}</b>de primeira</div></div></div>
  <div class="nav"><div class="in"><button class="btn ghost" data-act="home">Início</button>${nxt ? `<button class="btn" data-act="lesson" data-id="${nxt.id}">Próxima lição →</button>` : ''}</div></div>`;
}

// ---------- tabelas do banco ----------
async function showSchema() {
  const s = openSheet('<div class="hd"><b>📋 Tabelas do banco "Loja Dados"</b><button class="ib" data-act="close">✕</button></div><div id="sc"><span class="spin"></span> carregando…</div>');
  const r = await Sql.schema(); const el = $('#sc', s);
  if (r.error) return (el.textContent = r.error);
  el.innerHTML = '<p class="prog">Banco SQLite de uma loja online. Toque numa tabela para ver colunas e amostra. Datas são texto no formato AAAA-MM-DD. ' + 'Cada execução começa com o banco original — pode experimentar à vontade.</p>' +
    r.schema.map((t) => `<details class="tb" ${t.name === 'clientes' ? 'open' : ''}><summary>${t.name} <small class="prog">(${t.n} linhas)</small></summary><div class="cols">${t.cols.map((c) => `<span class="${c.pk ? 'pk' : ''}">${c.pk ? '🔑 ' : ''}${esc(c.n)} <em>${esc(c.t)}</em></span>`).join('')}</div>${tableHTML(t.sample, 3)}</details>`).join('');
}

// ---------- prática livre ----------
let playEd = null;
function viewPlay(mode) {
  mode = mode === 'sql' || mode === 'py' ? mode : S.play.mode || 'py'; S.play.mode = mode; save();
  app.innerHTML = `<div class="top"><button class="ib" data-act="home" aria-label="Voltar">←</button><h1>⌨️ Prática livre</h1></div>
  <div class="tabs"><button class="${mode === 'py' ? 'on' : ''}" data-act="playmode" data-id="py">🐍 Python</button><button class="${mode === 'sql' ? 'on' : ''}" data-act="playmode" data-id="sql">🗄️ SQL</button></div>
  <div class="card">${mode === 'sql' ? '<div class="row" style="margin-bottom:8px"><button class="btn sec sm" data-act="schema">📋 Ver tabelas</button><span class="prog">Use ; para separar comandos. Cada execução recria o banco.</span></div>' : ''}
  <div id="edhost"></div>${mode === 'py' ? '<details style="margin-top:8px"><summary class="prog">Entrada para input() (uma linha por input)</summary><textarea class="inp" id="pin" placeholder="Ex.: Ana&#10;25"></textarea></details>' : ''}
  <div class="acts"><button class="btn" id="brun">▶ Executar</button><button class="btn ghost" id="bclr">Limpar</button></div><div class="status" id="stat"></div><div id="res"></div></div>`;
  playEd = makeEditor($('#edhost'), mode, S.play[mode], () => $('#brun').click());
  playEd.ta.addEventListener('input', () => { S.play[mode] = playEd.get(); save(); });
  if (mode === 'py') { $('#pin').value = S.play.pyin || ''; $('#pin').oninput = (e) => { S.play.pyin = e.target.value; save(); }; }
  statusEl = $('#stat');
  $('#bclr').onclick = () => { playEd.set(''); S.play[mode] = ''; save(); $('#res').innerHTML = ''; };
  $('#brun').onclick = async () => {
    const code = playEd.get(); if (!code.trim()) return; $('#brun').disabled = true;
    $('#res').innerHTML = '<div class="out"></div>'; await renderRun(mode, code, $('.out', $('#res')), { inp: mode === 'py' ? S.play.pyin : '' }); $('#brun').disabled = false;
  };
}

// ---------- eventos globais ----------
document.addEventListener('click', async (e) => {
  const rb = e.target.closest('[data-run]');
  if (rb) {
    const { lang, code } = codeStore[+rb.dataset.run]; const res = rb.closest('.codeblk').querySelector('.res');
    rb.disabled = true; await renderRun(lang, code, res); rb.disabled = false; return;
  }
  const a = e.target.closest('[data-act]'); if (!a) return;
  const id = a.dataset.id;
  switch (a.dataset.act) {
    case 'settings': viewSettings(); break;
    case 'close': closeSheet(); break;
    case 'track': S.track = id; save(); viewHome(); break;
    case 'mod': S.open[id] = !S.open[id]; save(); a.closest('.mod').classList.toggle('open'); break;
    case 'lesson': go('#/lesson/' + id); break;
    case 'home': go('#/'); break;
    case 'play': go('#/play'); break;
    case 'playmode': go('#/play/' + id); break;
    case 'next': cur.step++; drawLesson(); window.scrollTo(0, 0); break;
    case 'prev': cur.step--; drawLesson(); window.scrollTo(0, 0); break;
    case 'theory': {
      const html = cur.pages.map((p) => md(p)).join('<hr style="border:0;border-top:1px solid var(--line);margin:14px 0">');
      openSheet(`<div class="hd"><b>📖 ${esc(cur.l.title)}</b><button class="ib" data-act="close">✕</button></div><div class="theory">${html}</div>`); break;
    }
    case 'schema': showSchema(); break;
    case 'theme': S.theme = id; save(); applyTheme(); viewSettings(); break;
    case 'export': {
      const b = new Blob([JSON.stringify(S)], { type: 'application/json' }), u = URL.createObjectURL(b), x = document.createElement('a');
      x.href = u; x.download = 'dados-do-zero-progresso.json'; x.click(); setTimeout(() => URL.revokeObjectURL(u), 2000); break;
    }
    case 'reset': if (confirm('Apagar TODO o seu progresso? Isso não pode ser desfeito.')) { S = Object.assign({}, defaults, { theme: S.theme }); save(); closeSheet(); route(); toast('Progresso zerado'); } break;
    case 'install': if (deferredInstall) { deferredInstall.prompt(); deferredInstall = null; closeSheet(); } break;
  }
});

// ---------- PWA ----------
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
  navigator.serviceWorker.addEventListener('message', (e) => { if (e.data === 'offline-ready') toast('✅ Pronto para uso offline!'); });
}
route();
// aquece os executores em segundo plano quando o aparelho estiver ocioso
setTimeout(() => { const t = ALL[S.lastLesson]; if (location.protocol !== 'file:') { (t && t.track === 'sql' ? Sql : Py).rpc.start().catch(() => {}); } }, 1500);
