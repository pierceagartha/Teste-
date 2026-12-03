/* Estrutura do currículo e helpers para escrever conteúdo.
   M = módulo, L = lição, Q = quiz, P = exercício Python (compara a saída),
   PT = exercício Python com testes automáticos, S = exercício SQL (compara o resultado),
   SD = SQL que altera dados (compara o estado final por uma consulta de verificação). */
(function (root) {
  const C = (root.CURRICULUM = { python: [], sql: [] });
  root.r = String.raw;
  root.M = (track, id, icon, title, desc, lessons) => {
    lessons.forEach((l) => { l.id = id + '-' + l.id; l.track = track; l.module = id; });
    C[track].push({ id, icon, title, desc, lessons });
  };
  root.L = (id, title, theory, ex) => ({ id, title, theory, ex });
  root.Q = (q, opts, ans, why) => ({ t: 'q', q, opts, ans, why: why || '' });
  root.P = (q, starter, sol, hint, inp) => ({ t: 'py', q, starter, sol, hint: hint || '', inp: inp || '' });
  root.PT = (q, starter, sol, test, hint) => ({ t: 'pt', q, starter, sol, test, hint: hint || '' });
  root.S = (q, starter, sol, hint) => ({ t: 'sql', q, starter, sol, hint: hint || '' });
  root.SD = (q, starter, sol, check, hint) => ({ t: 'sqld', q, starter, sol, check, hint: hint || '' });
})(typeof self !== 'undefined' ? self : globalThis);
