/* Ponte verso i dati. Nel programma passa da Electron (preload); nel browser di prova
   usa il piccolo server di sviluppo. Stesse funzioni in tutti e due i casi. */
(function () {
  async function viaHttp(kind, method, args) {
    const r = await fetch('/api', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ kind, method, args }) });
    return r.json();
  }
  async function send(kind, method, args) {
    const bridge = window.planvex || window.OverallWeb; // IMPR-067: nel browser del telefono
    const res = bridge ? await bridge.invoke(kind, method, args) : await viaHttp(kind, method, args);
    if (!res.ok) { const e = new Error(res.error); e.user = true; throw e; }
    return res.value;
  }
  window.Api = {
    call: (method, ...args) => send('repo', method, args),
    app: (method, ...args) => send('app', method, args),
  };
})();
