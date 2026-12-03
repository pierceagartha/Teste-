/* Código Python que executa o código do aluno de forma isolada.
   Usado pelo worker (navegador) e pelo validador (Node). */
(function (root) {
  root.PY_RUNNER_SRC = String.raw`
import sys, io, json, traceback, builtins

def _executar(code, inp, test):
    saida = io.StringIO()
    ant = (sys.stdout, sys.stderr, sys.stdin)
    sys.stdout = sys.stderr = saida
    sys.stdin = io.StringIO(inp or '')
    ns = {'__name__': '__main__'}
    err = None
    try:
        try:
            exec(compile(code, '<codigo>', 'exec'), ns)
        except SystemExit:
            pass
        if test:
            try:
                exec(compile(test, '<teste>', 'exec'), ns)
            except AssertionError as e:
                err = {'kind': 'test', 'type': 'AssertionError', 'msg': str(e) or 'O teste automático falhou.', 'line': 0}
    except BaseException as e:
        line = 0
        if isinstance(e, SyntaxError):
            line = e.lineno or 0
            msg = e.msg
            if e.text:
                msg += '\n    ' + e.text.strip()
        else:
            for fr in traceback.extract_tb(e.__traceback__):
                if fr.filename == '<codigo>':
                    line = fr.lineno
            msg = str(e)
        err = {'kind': 'error', 'type': type(e).__name__, 'msg': msg, 'line': line}
    finally:
        sys.stdout, sys.stderr, sys.stdin = ant
    return json.dumps({'out': saida.getvalue(), 'err': err})
`;
})(typeof self !== 'undefined' ? self : globalThis);
