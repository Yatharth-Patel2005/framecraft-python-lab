const indexURL = 'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/';
let runtime;

onmessage = async ({ data: { setup, code, test } }) => {
  const program = setup + '\n' + code;
  try {
    if (!runtime) {
      importScripts(indexURL + 'pyodide.js');
      runtime = await loadPyodide({ indexURL });
    }
    await runtime.loadPackagesFromImports(program);
    const ns = runtime.runPython('dict()');
    const output = [];
    try {
      runtime.setStdout({ batched: line => output.push(line) });
      await runtime.runPythonAsync(program, { globals: ns });
      const ok = runtime.runPython('bool(' + test + ')', { globals: ns });
      const verdict = ok
        ? 'Correct! Exercise completed.'
        : 'The result does not match yet. Read the challenge and try again.';
      postMessage({ ok, msg: [...output, verdict].join('\n') });
    } catch (error) {
      const message = String(error).split('\n').filter(Boolean).slice(-2).join('\n');
      postMessage({ ok: false, msg: message });
    } finally {
      ns.destroy();
    }
  } catch {
    postMessage({
      error: true,
      msg: 'Python could not load. Check your connection and try again. You can also download the exercise and run it locally.'
    });
  }
};
