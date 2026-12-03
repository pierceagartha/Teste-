/* Worker (módulo): executa Python (Pyodide) fora da thread principal. */
import './py-runner.js';
import { loadPyodide } from './vendor/pyodide/pyodide.mjs';
let py = null, runner = null;
(async () => {
  postMessage({ type: 'status', text: 'Carregando o Python (só na primeira vez)…' });
  py = await loadPyodide({ indexURL: 'vendor/pyodide/' });
  py.runPython(PY_RUNNER_SRC);
  runner = py.globals.get('_executar');
  postMessage({ type: 'ready' });
})().catch((e) => postMessage({ type: 'fatal', text: String(e) }));

self.onmessage = async (e) => {
  const { id, code, inp, test } = e.data;
  try {
    const res = runner(code, inp || '', test || '');
    postMessage(Object.assign({ id }, JSON.parse(res)));
  } catch (err) {
    postMessage({ id, out: '', err: { kind: 'error', type: 'Erro interno', msg: String(err), line: 0 } });
  }
};
