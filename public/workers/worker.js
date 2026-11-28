let runtime;
onmessage=async({data:d})=>{
try{
if(!runtime){importScripts('https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js');runtime=await loadPyodide({indexURL:'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/'})}
await runtime.loadPackage(d.ml?'scikit-learn':'pandas');
let ns=runtime.runPython('dict()');let output=[];
runtime.setStdout({batched:s=>output.push(s)});
try{await runtime.runPythonAsync(d.setup+'\n'+d.code,{globals:ns});const ok=runtime.runPython('bool('+d.test+')',{globals:ns});postMessage({ok,msg:output.join('\n')+(output.length?'\n':'')+(ok?'Correct! Exercise completed.':'The result does not match yet. Read the challenge and try again.')})}catch(e){postMessage({ok:false,msg:String(e).split('\n').filter(Boolean).slice(-2).join('\n')})}finally{ns.destroy()}
}catch(e){postMessage({error:true,msg:'Python could not load. Check your connection and try again. You can also download the exercise and run it locally.'})}}
