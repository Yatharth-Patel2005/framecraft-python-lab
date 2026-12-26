const indexURL = 'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/';
let runtime;

// Bound what the worker keeps and sends back, even for an accidental print loop.
const outputLimit = 12000;
function captureOutput() {
  let text = '';
  let truncated = false;
  return {
    write(line) {
      if (truncated) return;
      const room = outputLimit - text.length;
      if (line.length + 1 > room) {
        text += line.slice(0, room);
        truncated = true;
      } else {
        text += line + '\n';
      }
    },
    format(message) {
      return text + (truncated ? '\n[Output truncated]\n' : '') + message;
    }
  };
}

onmessage = async ({ data: { setup, code, test } }) => {
  const program = setup + '\n' + code;
  try {
    if (!runtime) {
      importScripts(indexURL + 'pyodide.js');
      runtime = await loadPyodide({ indexURL });
    }
    await runtime.loadPackagesFromImports(program);
    const ns = runtime.runPython('dict()');
    const output = captureOutput();
    try {
      runtime.setStdout({ batched: output.write });
      // Warnings and diagnostics share the same capture limit as printed output.
      runtime.setStderr({ batched: output.write });
      await runtime.runPythonAsync(program, { globals: ns });
      const ok = runtime.runPython('bool(' + test + ')', { globals: ns });
      const verdict = ok
        ? 'Correct! Exercise completed.'
        : 'The result does not match yet. Read the challenge and try again.';
      postMessage({ ok, msg: output.format(verdict) });
    } catch (error) {
      const message = String(error).split('\n').filter(Boolean).slice(-2).join('\n');
      postMessage({ ok: false, msg: output.format(message.slice(-2000)) });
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
