// Um Worker por linguagem. Apenas expressões de campo e atribuições simples.
let engine;
async function loadEngine(c) {
  if (c) {
    importScripts('/runtimes/c/dist/clang-wasm.global.js');
    return clangWasm.createCompiler('c', { baseUrl: new URL('/runtimes/c/assets/', location.href).href });
  }
  importScripts('/runtimes/python/pyodide.js');
  return loadPyodide({ indexURL: '/runtimes/python/' });
}

function validate(line, c, kind, variables) {
  if (!line || line.length > 120 || /[\r\n]/.test(line)) return false;
  const name = '(?:' + variables.join('|') + ')';
  const field = c ? ' *-> *' : ' *[.] *';
  const node = name + '(?:' + field + 'next){0,3}';
  const value = node + field + 'value';
  const pattern = kind === 'value' ? value :
    kind === 'condition' ? '(?:' + value + ' *== *[0-9]+|[0-9]+ *== *' + value + ')' :
    node + ' *= *' + node + (c ? ' *;' : '');
  return new RegExp('^' + pattern + '$').test(line);
}

self.onmessage = async ({ data: { c, line, kind, variables, cases } }) => {
  if (!validate(line, c, kind, variables)) {
    postMessage({ error: 'Confira os nomes e a sintaxe.' + (c ? ' Use -> para campos e ; no fim de atribuições.' : '') });
    return;
  }
  try {
    const runtime = await (engine ??= loadEngine(c));
    for (const [prefix, suffix] of cases) {
      const code = prefix + line + suffix;
      if (c) {
        const result = await runtime.run(code);
        if (result.exitCode !== 0 || result.errors?.length) {
          postMessage({ passed: false });
          return;
        }
      } else {
        const scope = runtime.toPy({});
        try { runtime.runPython(code, { globals: scope }); }
        catch { postMessage({ passed: false }); return; }
        finally { scope.destroy(); }
      }
    }
    postMessage({ passed: true });
  } catch (error) {
    console.error(error);
    engine = null;
    postMessage({ error: 'Não foi possível executar. Confira a conexão e tente novamente.' });
  }
};
