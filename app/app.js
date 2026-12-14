/* Overall — interfaccia */
(function () {
  'use strict';
  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const MESI = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'];
  function fdate(d) {
    if (!d) return '—';
    const [y, m, g] = d.split('-');
    if (!m) return y;
    if (!g) return `${MESI[+m - 1]} ${y}`;
    return `${+g} ${MESI[+m - 1]} ${y}`;
  }
  function ftime(iso) { const [d, t] = iso.split('T'); return `${fdate(d)}, ${(t || '').slice(0, 5)}`; }
  function cmpVer(a, b) { // IMPR-069: la 0.2.0-beta.4 viene prima della 0.2.0
    const parse = (v) => { const m = /^(\d+)\.(\d+)\.(\d+)(?:-beta\.(\d+))?/.exec(String(v || '')) || []; return [+m[1] || 0, +m[2] || 0, +m[3] || 0, m[4] === undefined ? Infinity : +m[4]]; };
    const pa = parse(a), pb = parse(b);
    for (let i = 0; i < 4; i++) if (pa[i] !== pb[i]) return pa[i] === Infinity ? 1 : pb[i] === Infinity ? -1 : pa[i] - pb[i];
    return 0;
  }
  const vlabel = (n) => String(n || '').replace(/-beta\.(\d+)$/, 'b$1'); // IMPR-070: «0.2.0-beta.4» si mostra «0.2.0b4»
  const ROLES = { nuovo: 'Nuovo', approvato: 'Approvato, senza versione', versione: 'In una versione', da_provare: 'Da provare', fatto: 'Fatto', scartato: 'Scartato', archiviato: 'Archiviato', altro: 'Nessun automatismo' };
  const COLOR_VAR = { blue: '--s-new', indigo: '--s-accepted', orange: '--s-scheduled', teal: '--s-fixed', green: '--s-closed', gray: '--s-rejected', purple: '--s-wait', red: '--s-bug', yellow: '--s-skip' };
  const STATUS_COLOR = { Pubblicata: '--s-closed', Beta: '--s-fixed', 'In lavorazione': '--s-live', 'In programma': '--s-plan', 'In attesa': '--s-wait', 'Da fare': '--s-todo', OK: '--s-ok', Bug: '--s-bug', Saltato: '--s-skip' };
  const VERSION_STATUSES = ['In lavorazione', 'In programma', 'In attesa', 'Pubblicata', 'Beta'];
  const TYPE_LABEL = { bug: 'Bug', improvement: 'Miglioria' };
  const OUTCOMES = [['Da fare', '--s-todo', ''], ['OK', '--s-ok', ''], ['Bug', '--s-bug', ''], ['Saltato', '--s-skip', 'skip']];
  const FIELD_LABEL = { start_date: 'Inizio sviluppo', due_date: 'Uscita prevista', size: 'Dimensione', load_limit: 'Limite di carico', user_notes: 'Note per gli utenti', repro: 'Passi per riprodurre', done_in: 'Fatto in', priority: 'Priorità', check_steps: 'Passi di prova', verified: 'Provata', status: 'Stato', version: 'Versione prevista', title: 'Titolo', text: 'Descrizione', resolution: 'Risoluzione', result: 'Esito', notes: 'Note', found_in: 'Trovato in', date: 'Data', test: 'Test collegato', bug: 'Bug collegato', area: 'Area', steps: 'Cosa fare', expected: 'Risultato atteso', number: 'Numero', summary: 'Sintesi', details_md: 'Dettagli', script_name: 'Script Supabase', script_done: 'Script eseguito', needs: 'Cosa serve', rule: 'Regola', how: 'Come funziona', name: 'Nome', description: 'Descrizione', letter: 'Lettera', color: 'Colore', prefixes: 'Codici', 'columns.bug': 'Colonne dei bug', 'columns.improvement': 'Colonne delle migliorie' };
  const PRIO = { alta: ['Alta', '--s-bug'], media: ['Media', '--s-scheduled'], bassa: ['Bassa', '--s-todo'] };
  const PRIO_RANK = { alta: 0, media: 1, bassa: 2 };
  // IMPR-053: dimensione delle schede (piccola 1, media 2, grande 4 punti)
  const SIZE = { piccola: ['S', 'Piccola', 1], media: ['M', 'Media', 2], grande: ['L', 'Grande', 4] };
  const sizePill = (sz) => (sz && SIZE[sz] ? `<span class="size-pill s-${sz}" title="Dimensione: ${SIZE[sz][1].toLowerCase()} (${SIZE[sz][2]} ${SIZE[sz][2] === 1 ? 'punto' : 'punti'})">${SIZE[sz][0]}</span>` : '');
  const sizeSelect = (sel, attrs) => `<div class="seg size-seg" ${attrs}>${['', 'piccola', 'media', 'grande'].map((k) => `<button type="button" data-setsize="${k}" class="${(sel || '') === k ? 'on' : ''}">${k ? SIZE[k][1] : '—'}</button>`).join('')}</div>`;
  const prioPill = (pr, small) => (pr && PRIO[pr] ? `<span class="prio ${small ? 'small' : ''}" style="--c:var(${PRIO[pr][1]})" title="Priorità ${PRIO[pr][0].toLowerCase()}">${small ? '' : PRIO[pr][0]}</span>` : '');
  const LOGO = (s) => `<img src="logo.png" width="${s}" height="${s}" alt="">`;

  const I = {
    eye: '<svg class="ico" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 10s3-5.5 8-5.5S18 10 18 10s-3 5.5-8 5.5S2 10 2 10z"/><circle cx="10" cy="10" r="2.3"/></svg>',
    eyeOff: '<svg class="ico" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 10s3-5.5 8-5.5c1.4 0 2.6.4 3.7 1M18 10s-3 5.5-8 5.5c-1.4 0-2.6-.4-3.7-1"/><path d="M3.5 16.5 16.5 3.5"/></svg>',
    dash: '<svg class="ico" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 14.5a7 7 0 1 1 14 0"/><path d="m10 14.5 3.2-4"/><circle cx="10" cy="14.5" r="1" fill="currentColor"/></svg>',
    circle: '<svg class="ico" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><ellipse cx="10" cy="10" rx="7.5" ry="5.5"/></svg>',
    arrow: '<svg class="ico" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 16 16 4M9 4h7v7"/></svg>',
    play: '<svg class="ico" viewBox="0 0 20 20" fill="currentColor"><path d="M7 4.8v10.4a.6.6 0 0 0 .9.5l8.2-5.2a.6.6 0 0 0 0-1L7.9 4.3a.6.6 0 0 0-.9.5z"/></svg>',
    free: '<svg class="ico" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 14c2-5 4-8 5.5-7.5S7 12 8.5 13s3.5-6 5.5-5.5S14 13 17 12"/></svg>',
    pen: '<svg class="ico" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m13 3.5 3.5 3.5L7 16.5H3.5V13z"/></svg>',
    board: '<svg class="ico" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="2.5" y="3" width="4.5" height="14" rx="1.5"/><rect x="8.75" y="3" width="4.5" height="9" rx="1.5"/><rect x="15" y="3" width="2.5" height="11" rx="1.2"/></svg>',
    list: '<svg class="ico" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M7 5h10M7 10h10M7 15h10"/><circle cx="3.5" cy="5" r="1" fill="currentColor"/><circle cx="3.5" cy="10" r="1" fill="currentColor"/><circle cx="3.5" cy="15" r="1" fill="currentColor"/></svg>',
    road: '<svg class="ico" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M2 10h16"/><circle cx="5" cy="10" r="2.2" fill="var(--sidebar)"/><circle cx="11" cy="10" r="2.2" fill="var(--sidebar)"/><path d="M16 6v8"/></svg>',
    test: '<svg class="ico" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="2.5" width="14" height="15" rx="2.5"/><path d="M6.5 7.5l1.5 1.5 3-3M6.5 13h7"/></svg>',
    rules: '<svg class="ico" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 3.5h9.5L16 6v10.5H4z"/><path d="M7 9h6M7 12.5h6"/></svg>',
    gear: '<svg class="ico" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="10" cy="10" r="2.6"/><path d="M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M4.7 15.3l1.4-1.4M13.9 6.1l1.4-1.4" stroke-linecap="round"/></svg>',
    grid: '<svg class="ico" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="6" height="6" rx="1.6"/><rect x="11" y="3" width="6" height="6" rx="1.6"/><rect x="3" y="11" width="6" height="6" rx="1.6"/><rect x="11" y="11" width="6" height="6" rx="1.6"/></svg>',
    sliders: '<svg class="ico" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 6h8M15 6h2M3 14h2M9 14h8"/><circle cx="13" cy="6" r="2"/><circle cx="7" cy="14" r="2"/></svg>',
    verify: '<svg class="ico" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="10" r="7.25"/><path d="M6.8 10.2l2.2 2.2 4.3-4.6"/></svg>',
    idea: '<svg class="ico" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2.75a5 5 0 0 0-3 9v1.75h6V11.75a5 5 0 0 0-3-9z"/><path d="M7.75 16.25h4.5"/></svg>',
    journal: '<svg class="ico" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 2.75h9.5a1.5 1.5 0 0 1 1.5 1.5v11.5a1.5 1.5 0 0 1-1.5 1.5H5z"/><path d="M5 2.75v14.5M8.5 7h4.5M8.5 10.25h4.5M8.5 13.5h2.5"/></svg>',
    desktop: '<svg class="ico" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="3.5" width="15" height="10" rx="1.5"/><path d="M7 16.5h6M10 13.5v3"/></svg>',
    phone: '<svg class="ico" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="5.5" y="2.5" width="9" height="15" rx="2"/><path d="M9 15h2"/></svg>',
    globe: '<svg class="ico" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="10" r="7.5"/><path d="M2.5 10h15M10 2.5c2.2 2.2 2.2 12.8 0 15M10 2.5c-2.2 2.2-2.2 12.8 0 15"/></svg>',
    square: '<svg class="ico" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="12" height="12" rx="2" stroke-dasharray="2.5 2.5"/></svg>',
    clock: '<svg class="ico" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="10" r="7.5"/><path d="M10 5.5V10l3 2"/></svg>',
    scale: '<svg class="ico" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3v14M5 17h10M4 7h12"/><path d="M4 7l-2 5h4zM16 7l-2 5h4z"/></svg>',
    pause: '<svg class="ico" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="10" r="7.5"/><path d="M8 7.5v5M12 7.5v5"/></svg>',
    chart: '<svg class="ico" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 16.5h14"/><path d="M5.5 13.5v-4M10 13.5V5M14.5 13.5v-6.5"/></svg>',
    cal: '<svg class="ico" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="14" height="12.5" rx="2"/><path d="M3 8.5h14M7 2.5v3.5M13 2.5v3.5"/></svg>',
    search: '<svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="8.5" cy="8.5" r="5.5"/><path d="M13 13l4 4"/></svg>',
  };

  // ------------------------------------------------------------ stato
  let D = null; // istantanea dei dati del progetto aperto
  let EMPTY = false; // #021: nessun progetto sul PC
  let FAKE_FRAME = false; // solo anteprime nel browser: disegna i pulsanti di Windows
  let APP = {}; // informazioni sul programma (percorsi, Claude, …)
  const LS = { get: (k, d) => { try { return localStorage.getItem(k) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* */ } } };
  const st = {
    page: 'board', boardType: 'bug', boardVersion: '', listType: '', listStatus: '', listVersion: '',
    sort: ['date', -1], q: '', open: null, selVersion: null, editVersion: false, testArea: '', testResult: '',
    toast: null, expanded: {}, project: LS.get('planvex.project', ''), colMenu: null, renaming: null, modal: null,
    psType: 'bug', switcher: false, editRule: null, noteFor: null, listPrio: '', vfail: null, hideBeta: LS.get('overall.hideBeta', '') === '1', members: {}, loggingIn: false, loginError: null, lastInvite: null, imgs: {}, vids: {}, newImgs: [], lightbox: null, fromIdea: null, editIdea: null, navOrder: (LS.get('planvex.navOrder', '') || '').split(',').filter(Boolean), reminder: undefined, schedFor: null, nvInline: false, quickVerFor: null, theme: LS.get('planvex.theme', 'system'), motion: LS.get('planvex.motion', 'on'), dupes: [], planPick: null, accent: LS.get('planvex.accent', 'inchiostro'),
    calMonth: null, calProj: LS.get('overall.calProj', ''), // IMPR-075
    calView: LS.get('overall.calView', 'month'), calWeek: null, calColorFor: null, calAddFor: null, evEdit: null, evNew: null, // IMPR-077
    sound: LS.get('overall.sound', 'on'), // IMPR-061
    dashTab: LS.get('overall.dashTab', 'panoramica'), dashDays: +LS.get('overall.dashDays', '30'), dashProj: LS.get('overall.dashProj', ''), dashEdit: false, // IMPR-076
    shut: {}, vopen: false, // IMPR-067
  };

  const P = () => D.project;
  const picon = (p, cls = '') => (p.icon ? `<span class="proj-icon img ${cls}"><img src="${esc(p.icon)}" alt=""></span>` : `<span class="proj-icon ${cls}" style="--pc:var(${COLOR_VAR[p.color]})">${esc(p.letter)}</span>`);
  const ACCENTS = { inchiostro: ['Inchiostro', '#1c1c1e', '#d6d6db', '#fff', '#111113'], blu: ['Blu', '#007aff', '#0a84ff'], indaco: ['Indaco', '#5856d6', '#7d7aff'], viola: ['Viola', '#8944e0', '#bf5af2'], rosa: ['Rosa', '#e0336f', '#ff4f8b'], arancio: ['Arancio', '#e86a00', '#ff9f0a'], verde: ['Verde', '#1f9d4d', '#30d158'], acqua: ['Verde acqua', '#0f8f86', '#40c8e0'], grafite: ['Grafite', '#3a3a3c', '#aeaeb2'] };
  const cols = (type) => P().columns[type];
  const colOf = (type, id) => cols(type).find((c) => c.id === id) || { id, name: id, role: 'altro', color: 'gray' };
  const colVar = (type, id) => COLOR_VAR[colOf(type, id).color] || '--s-todo';
  const colPill = (type, id) => `<span class="pill" style="--c:var(${colVar(type, id)})" title="${esc(colOf(type, id).name)}">${esc(colOf(type, id).name)}</span>`;
  const pill = (s) => `<span class="pill" style="--c:var(${STATUS_COLOR[s] || '--s-todo'})" ${s === 'Beta' ? 'title="Visibile solo agli sviluppatori"' : ''}>${esc(s === 'Beta' ? 'Beta · solo sviluppatori' : s)}</span>`;
  const item = (code) => D.items.find((x) => x.code === code);
  const history = (ref) => D.history.filter((h) => h.ref === ref);
  // titolo breve: per i bug guidati senza titolo, la risposta a «Cosa è successo invece?»
  const ttl = (x) => x.title || (/Cosa è successo invece:\s*([\s\S]*)$/.exec(x.text || '') || [])[1] || x.text || '';
  const roleOf = (x) => colOf(x.type, x.status).role;
  const verOf = (x) => x.done_in || x.version; // la versione da mostrare: dove è stata fatta, altrimenti dove è prevista
  const inVersion = (x, n) => x.done_in === n || (!x.done_in && x.version === n);
  // IMPR-070: le beta e la loro versione (0.2.0-beta.6 → 0.2.0)
  const isBetaN = (n) => /-beta\.\d+$/.test(String(n || ''));
  const baseOf = (n) => String(n || '').replace(/-beta\.\d+$/, '');
  const inVersionOrBetas = (x, n) => inVersion(x, n) || (!isBetaN(n) && [x.done_in, !x.done_in && x.version].some((y) => isBetaN(y) && baseOf(y) === n));
  const toVerify = () => D.items.filter((x) => (x.type === 'bug' && roleOf(x) === 'da_provare') || (x.type === 'improvement' && roleOf(x) === 'fatto' && x.check_steps && !x.verified))
    .sort((a, b) => cmpVer(verOf(b), verOf(a)) || b.type.localeCompare(a.type) || a.code.localeCompare(b.code, 'it', { numeric: true }));
  const isOpen = (x) => !['fatto', 'scartato', 'archiviato'].includes(colOf(x.type, x.status).role);
  const numbered = () => D.versions.filter((v) => v.number).sort((a, b) => cmpVer(b.number, a.number));
  // #023: la prossima versione ancora da fare (mai una beta: quelle si scelgono a mano)
  const nextOpenVersion = () => (numbered().filter((v) => !['Pubblicata', 'Beta'].includes(v.status) && !isBetaN(v.number)).slice(-1)[0] || {}).number;
  const latestVersion = () => (D.versions.find((v) => v.status === 'Pubblicata') || {}).number;

  // ------------------------------------------------------------ dati
  // ------------------------------------------------------------ IMPR-061: il suono di Overall
  // poche note morbide, fatte al momento (niente file): pubblicazione, versione completa, scheda nuova, Annulla e Ripeti
  let actx = null;
  const SOUNDS = {
    publish: [[523.25, 0, 0.55, 0.16], [783.99, 0.11, 0.7, 0.14]],
    complete: [[659.25, 0, 0.35, 0.12], [783.99, 0.09, 0.35, 0.12], [1046.5, 0.18, 0.6, 0.11]],
    item: [[880, 0, 0.16, 0.08], [1318.5, 0.05, 0.2, 0.05]],
    undo: [[392, 0, 0.12, 0.05], [329.63, 0.05, 0.16, 0.045]],
    redo: [[329.63, 0, 0.12, 0.045], [392, 0.05, 0.16, 0.05]],
  };
  function playSound(kind) {
    if (st.sound === 'off' || !SOUNDS[kind]) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const t0 = actx.currentTime + 0.01;
      for (const [f, at, dur, vol] of SOUNDS[kind]) {
        const o = actx.createOscillator(), g = actx.createGain();
        o.type = 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0, t0 + at); g.gain.linearRampToValueAtTime(vol, t0 + at + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + at + dur);
        o.connect(g).connect(actx.destination); o.start(t0 + at); o.stop(t0 + at + dur + 0.05);
      }
    } catch { /* senza audio: niente suono */ }
  }
  // cosa c'era prima dell'ultimo caricamento, per capire cosa è successo (anche se l'ha fatto Claude)
  let soundPrev = null, soundQuiet = false;
  function soundCheck() {
    if (!D) return;
    const done = (x) => !isOpen(x) || roleOf(x) === 'da_provare';
    const complete = D.versions.filter((v) => v.number && !['Pubblicata', 'Beta'].includes(v.status)).filter((v) => { const xs = D.items.filter((x) => x.version === v.number || x.done_in === v.number); return xs.length && xs.every(done); }).map((v) => v.vid);
    const now = { project: D.project.id, pub: new Set(D.versions.filter((v) => v.status === 'Pubblicata').map((v) => v.vid)), complete: new Set(complete), items: new Set(D.items.map((x) => x.code)) };
    const prev = soundPrev; soundPrev = now;
    if (!prev || prev.project !== now.project || soundQuiet) { soundQuiet = false; return; }
    const added = (a, b) => [...b].some((k) => !a.has(k));
    if (added(prev.pub, now.pub)) playSound('publish');
    else if (added(prev.complete, now.complete)) playSound('complete');
    else if (added(prev.items, now.items)) playSound('item');
  }
  async function load() {
    if (ACC() && ACC().status === 'signedout') { D = null; EMPTY = false; return; } // IMPR-067: sul telefono senza accesso non ci sono dati
    // #021: un account nuovo ha il database vuoto (nessun progetto): prima la finestra restava bianca
    const first = async () => { st.project = ''; const ps = await Api.call('projects'); if (!ps.length) return null; return Api.call('snapshot', ps[0].id); };
    D = await Api.call('snapshot', st.project || undefined).catch(first);
    EMPTY = !D;
    if (!D) return;
    st.project = D.project.id; LS.set('planvex.project', st.project);
    if (!st.selVersion || !D.versions.some((v) => v.vid === st.selVersion)) st.selVersion = (D.versions.find((v) => v.status === 'Pubblicata') || D.versions[0] || {}).vid || null;
    if (st.open && !item(st.open)) st.open = null;
    soundCheck(); // IMPR-061
  }
  async function act(fn, okMsg, opts = {}) {
    busy(true); // IMPR-061: l'orbita gira
    try {
      const r = await fn();
      await load();
      if (okMsg) toast(typeof okMsg === 'function' ? okMsg(r) : okMsg, false, opts);
      render();
      return r;
    } catch (e) {
      toast(e.message, true); render();
      return undefined;
    } finally { busy(false); }
  }
  let toastTimer = null;
  function toast(msg, error = false, opts = {}) {
    st.toast = { msg, error, undo: !!opts.undo, redo: !!opts.redo };
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { st.toast = null; const t = $('.toast'); if (t) t.remove(); }, error || opts.undo || opts.redo ? 6000 : 2600);
  }
  // IMPR-058: le azioni sulle schede si possono annullare (Ctrl+Z o il pulsante nell'avviso)
  const UNDO = { undo: true };
  const updItem = (code, fields) => act(() => Api.call('updateItemUndoable', st.project, code, fields));
  async function doUndo() {
    if (!st.project) return;
    let info = null; try { info = await Api.call('undoInfo', st.project); } catch { /* sotto lo dice */ }
    if (info && !info.count) { toast('Non c\'è niente da annullare'); render(); return; }
    st.toast = null;
    soundQuiet = true; playSound('undo'); // IMPR-061
    await act(() => Api.call('undo', st.project), (r) => `Annullato: ${r.annullato}`, { redo: true });
  }
  // IMPR-074: Ctrl+Y (o Ctrl+Maiusc+Z) e «Ripeti» rimettono l'ultima azione annullata
  async function doRedo() {
    if (!st.project) return;
    let info = null; try { info = await Api.call('undoInfo', st.project); } catch { /* sotto lo dice */ }
    if (info && !info.redo) { toast('Non c\'è niente da ripetere'); render(); return; }
    st.toast = null;
    soundQuiet = true; playSound('redo'); // IMPR-061
    await act(() => Api.call('redo', st.project), (r) => `Ripetuto: ${r.ripetuto}`, UNDO);
  }

  // ------------------------------------------------------------ barra laterale
  function counts() {
    return { open: D.items.filter(isOpen).length, all: D.items.length, tests: D.tests.filter((t) => t.result === 'Da fare').length, rules: D.rules.length };
  }
  // IMPR-037: le voci del menu si spostano trascinandole; l'ordine resta salvato
  function sortedNav(list) {
    const pos = (k) => { const i = st.navOrder.indexOf(k); return i < 0 ? 100 + list.findIndex((x) => x[0] === k) : i; };
    return list.slice().sort((a, b) => pos(a[0]) - pos(b[0]));
  }
  function sidebar() {
    const c = counts();
    const p = P();
    const missing = (D.journal || []).filter((d) => d.missingReport).length;
    const nav = sortedNav([
      ['board', 'Bacheca', I.board, c.open], ['verify', 'Da provare', I.verify, toVerify().length || ''], ['list', 'Elenco', I.list, c.all], ['ideas', 'Idee', I.idea, D.ideas.length || ''], ['versions', 'Versioni e roadmap', I.road, ''],
      ['journal', 'Diario', I.journal, missing ? '<span class="dot-warn" title="Manca un resoconto"></span>' : ''],
      ['stats', 'Statistiche', I.chart, ''], ['project', 'Impostazioni progetto', I.sliders, ''],
    ]);
    const btn = ([k, l, ico, n], drag) => `<button data-nav="${k}" class="${st.page === k || (k === 'project' && st.page === 'rules') || (k === 'verify' && st.page === 'tests') ? 'active' : ''}" ${drag ? `draggable="true" data-navitem="${k}"` : ''}>${ico}<span>${l}</span><span class="count">${n}</span></button>`;
    const claudeAt = D.meta.last_claude_at;
    return `<aside class="sidebar">
      <div class="brand"><span class="brand-logo">${LOGO(32)}${ORBIT}</span><div><div class="brand-name">Overall</div><div class="brand-sub">Plan. Track. Improve</div></div></div>
      <div class="nav-label">Progetto</div>
      <div class="switch-wrap"><button class="proj-switch" data-switcher>${picon(p)}<span class="grow"><b>${esc(p.name)}</b><small title="Ultima versione pubblicata di questo progetto">${esc(latestVersion() ? 'ultima pubblicata ' + latestVersion() : 'nessuna versione pubblicata')}</small></span><span class="chev">⌄</span></button>
        ${st.switcher ? `<div class="menu switcher">${D.projects.map((x) => `<button data-proj="${esc(x.id)}" class="${x.id === p.id ? 'cur' : ''}">${picon(x)}${esc(x.name)}</button>`).join('')}<hr><button data-modal="newProject">+ Nuovo progetto</button></div>` : ''}</div>
      <nav class="nav sortable">${nav.map((x) => btn(x, true)).join('')}</nav>
      <div class="sidebar-foot">
        <nav class="nav">${btn(['dashboard', 'Dashboard', I.dash, (D.dashboard?.toVerify.length || '')])}${btn(['calendar', 'Calendario', I.cal, ''])}${btn(['projects', 'Tutti i progetti', I.grid, D.projects.length])}${btn(['settings', 'Impostazioni', I.gear, ''])}</nav>
        ${accountBox() || `<div class="claude-status" data-nav="settings"><span class="dot ${APP.claudeConnected ? '' : 'off'}"></span><div>${APP.claudeConnected ? 'Collegato a Claude' : 'Non collegato a Claude'}<small>${claudeAt ? 'Ultima richiesta: ' + ftime(claudeAt) : APP.claudeConnected ? 'Claude non l\'ha ancora usato' : 'Vai in Impostazioni'}</small></div></div>`}
      </div>
    </aside>`;
  }

  const TITLES = { dashboard: 'Dashboard', calendar: 'Calendario', stats: 'Statistiche', journal: 'Diario', verify: 'Da provare', ideas: 'Idee', projects: 'Progetti', project: 'Impostazioni progetto', board: 'Bacheca', list: 'Elenco', versions: 'Versioni e roadmap', tests: 'Da provare', rules: 'Impostazioni progetto', settings: 'Impostazioni', more: 'Altro' };

  // ------------------------------------------------------------ account e condivisione (IMPR-022, IMPR-065)
  const AV_COLORS = ['#5b5bd6', '#e5484d', '#12a594', '#d97757', '#8e4ec6', '#0090ff', '#e54666', '#46a758'];
  const avColor = (s) => { let h = 0; for (const ch of String(s || '?')) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return AV_COLORS[h % AV_COLORS.length]; };
  const avatar = (name, cls = '') => `<span class="av ${cls}" style="background:${avColor(name)}" title="${esc(name || '')}">${esc((String(name || '?').trim()[0] || '?').toUpperCase())}</span>`;
  const ACC = () => APP.account || null;
  const signedIn = () => !!(ACC() && ACC().user);
  const myRole = () => (APP.roles || {})[st.project] || null;
  const readOnly = () => myRole() === 'viewer';
  function accountBox() {
    const a = ACC();
    if (!a || a.status === 'unavailable' || !a.user) return null;
    const n = a.pending || 0;
    const sub = a.status === 'offline' ? `Senza rete${n ? ` · ${n} ${n === 1 ? 'modifica' : 'modifiche'} in attesa` : ''}`
      : a.status === 'error' ? 'Sincronizzazione ferma: apri Impostazioni'
      : n ? `${n} ${n === 1 ? 'modifica' : 'modifiche'} in attesa` : `Sincronizzato${APP.claudeConnected ? ' · collegato a Claude' : ''}`;
    const dot = a.status === 'offline' || a.status === 'error' || n ? 'off' : '';
    return `<div class="acct" data-nav="settings">${avatar(a.name || a.user.email)}<div>${esc(a.name || a.user.email)}<small>${esc(sub)}</small></div><span class="sync ${dot}"></span></div>`;
  }
  function offlineBanner() {
    const a = ACC();
    if (!a || a.status !== 'offline') return '';
    const n = a.pending || 0;
    return `<div class="update-bar remind"><span class="up-ico">!</span><div class="grow"><b>Senza rete: continua a lavorare</b><small>${n ? `${n} ${n === 1 ? 'modifica' : 'modifiche'} in attesa, verranno sincronizzate quando torna la rete.` : 'Le modifiche verranno sincronizzate quando torna la rete.'}</small></div><button class="btn small" data-syncnow>Riprova ora</button></div>`;
  }
  // #021: nessun progetto sul PC (account nuovo): si aspettano quelli online oppure si crea il primo
  function emptyPage() {
    const a = ACC();
    const waiting = a && a.user && a.status === 'syncing'; // fino alla prima sincronizzazione
    const hi = a && a.name ? `Ciao ${esc(a.name)}` : 'Benvenuto in Overall';
    const models = [['windows', 'Programma per Windows'], ['iphone', 'App per iPhone'], ['web', 'Sito web'], ['vuoto', 'Progetto vuoto']];
    return `${FAKE_FRAME ? '<div class="fake-frame"><span>─</span><span>▢</span><span>✕</span></div>' : ''}<div class="login"><div class="login-card">
      <img src="logo.png" width="64" height="64" alt="">
      <h2>${hi}</h2>
      ${waiting ? `<p>Sto scaricando i tuoi progetti…</p><div class="spin"></div>` : `<p>Non hai ancora progetti.${a && a.user ? ' Quelli che altri condividono con te compaiono qui da soli.' : ''}</p>
      <div class="first-proj" data-form="firstproj"><input class="input" name="fp_name" placeholder="Nome del primo progetto" maxlength="60" autofocus>
        <select class="select" name="fp_model">${models.map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select>
        <button class="btn primary" data-firstproj>Crea progetto</button></div>
      ${a && a.status === 'offline' ? '<div class="fine">Senza rete: i progetti online arriveranno appena torna la connessione.</div>' : ''}`}
      </div></div>
      ${st.toast ? `<div class="toast ${st.toast.error ? 'error' : ''}">${esc(st.toast.msg)}</div>` : ''}`;
  }
  function loginPage() {
    return `${FAKE_FRAME ? '<div class="fake-frame"><span>─</span><span>▢</span><span>✕</span></div>' : ''}<div class="login"><div class="login-card">
      <img src="logo.png" width="64" height="64" alt="">
      <h2>Entra in Overall</h2><p>I tuoi progetti, sul PC, sul telefono e con Claude.</p>
      <button class="gbtn" data-login ${st.loggingIn ? 'disabled' : ''}><span class="g">G</span>${st.loggingIn ? 'Completa l\'accesso nel browser…' : 'Continua con Google'}</button>
      ${st.loginError ? `<div class="login-err">${esc(st.loginError)}</div>` : ''}
      <div class="fine">Usiamo solo nome ed email del tuo account Google.</div></div></div>
      ${st.toast ? `<div class="toast ${st.toast.error ? 'error' : ''}">${esc(st.toast.msg)}</div>` : ''}`;
  }
  function shareButton() {
    if (!signedIn() || !['board', 'list'].includes(st.page)) return '';
    const ms = (st.members[st.project] || []).filter((m) => !m.pending);
    return `<button class="btn share-btn" data-modal="share">${ms.length > 1 ? `<span class="avs">${ms.slice(0, 4).map((m) => avatar(m.name || m.email)).join('')}</span>` : ''}Condividi</button>`;
  }
  const triedMembers = new Set();
  async function loadMembers(force) {
    if (!signedIn() || !myRole() || myRole() === 'removed') return;
    if (!force && (st.members[st.project] || triedMembers.has(st.project))) return;
    triedMembers.add(st.project);
    try { st.members[st.project] = await Api.app('members', st.project); render(); } catch { /* senza rete */ }
  }

  function topbar() {
    const sub = ['projects', 'settings', 'dashboard', 'calendar'].includes(st.page) ? '' : P().name;
    const showSearch = ['board', 'list', 'tests'].includes(st.page);
    return `<header class="topbar"><h1>${TITLES[st.page]}</h1>${sub ? `<span class="sub">${esc(sub)}</span>` : ''}<span class="spacer"></span>
      ${showSearch ? `<label class="search">${I.search}<input id="q" placeholder="Cerca codice o testo" value="${esc(st.q)}"></label>` : ''}
      ${st.page === 'tests' ? `<button class="btn" data-modal="newTest">+ Test <span class="label">${esc(D.nextCodes.test)}</span></button>` : ''}
      ${shareButton()}${readOnly() && ['board', 'list', 'versions'].includes(st.page) ? '<span class="chip muted">Solo lettura</span>' : ''}
      ${['board', 'list'].includes(st.page) && !readOnly() ? `<button class="btn" data-modal="newItem:improvement">+ Miglioria</button><button class="btn primary" data-modal="newItem:bug">+ Bug</button>` : ''}
      ${st.page === 'versions' ? `<button class="btn primary" data-modal="newVersion">+ Versione</button>` : ''}
      ${st.page === 'projects' ? `<button class="btn primary" data-modal="newProject">+ Nuovo progetto</button>` : ''}

    </header>`;
  }

  function matchQ(x) {
    if (!st.q) return true;
    const q = st.q.toLowerCase();
    return [x.code, x.title, x.text, x.resolution].some((v) => (v || '').toLowerCase().includes(q));
  }

  // ------------------------------------------------------------ bacheca
  const imgBadge = (x) => { // IMPR-072: anche i video
    const ni = D.imageCounts[x.code] || 0, nv = (D.videoCounts || {})[x.code] || 0;
    if (!ni && !nv) return '';
    const t = [ni ? `${ni} ${ni === 1 ? 'immagine' : 'immagini'}` : '', nv ? `${nv} video` : ''].filter(Boolean).join(' e ');
    return `<span class="imgbadge" title="${t} allegat${ni + nv === 1 ? 'a' : 'i'}">${ni ? `▣ ${ni}` : ''}${ni && nv ? ' ' : ''}${nv ? `▶ ${nv}` : ''}</span>`;
  };
  // IMPR-071: nei progetti condivisi, sulla scheda il cerchietto di chi l'ha creata («Claude per Cecio» → Cecio, con il segno di Claude)
  const shared = () => signedIn() && (st.members[st.project] || []).length > 1;
  function creatorBadge(x) {
    if (!shared()) return '';
    const who = (D.creators || {})[x.code]; if (!who) return '';
    const m = /^Claude per (.+)$/.exec(who); const person = m ? m[1] : who;
    const tip = `${x.type === 'bug' ? 'Segnalato' : 'Aggiunta'} da ${who}`;
    return `<span class="by" title="${esc(tip)}">${avatar(person, 'sm').replace(/ title="[^"]*"/, '')}${m ? '<span class="by-ai">✳</span>' : ''}</span>`;
  }
  const byPrio = (a, b) => (PRIO_RANK[a.priority] ?? 3) - (PRIO_RANK[b.priority] ?? 3);
  function card(x) {
    const v = verOf(x);
    const c = colVar(x.type, x.status);
    if (x.type === 'bug') {
      return `<div class="card" draggable="true" data-open="${esc(x.code)}" data-code="${esc(x.code)}" style="--c:var(${c})">
        <div class="top"><span class="code">${esc(x.code)}</span>${v ? `<span class="chip">${esc(vlabel(v))}</span>` : ''}</div>
        <div class="title clamp3">${esc(x.title || x.text)}</div>
        <div class="meta">${prioPill(x.priority)}${sizePill(x.size)}<span>${fdate(x.date)}</span>${x.found_in ? `<span>· trovato in ${esc(x.found_in)}</span>` : ''}${imgBadge(x)}${creatorBadge(x)}</div></div>`;
    }
    return `<div class="card" draggable="true" data-open="${esc(x.code)}" data-code="${esc(x.code)}" style="--c:var(${c})">
      <div class="top"><span class="code">${esc(x.code)}</span>${v ? `<span class="chip">${esc(vlabel(v))}</span>` : ''}</div>
      <div class="title">${esc(x.title || x.text)}</div>${x.title ? `<div class="desc">${esc(x.text)}</div>` : ''}
      <div class="meta">${prioPill(x.priority)}${sizePill(x.size)}<span>${fdate(x.date)}</span>${imgBadge(x)}${creatorBadge(x)}</div></div>`;
  }
  function board() {
    const type = st.boardType;
    const cs = cols(type).filter((c) => !c.hidden); // IMPR-064: le colonne nascoste non compaiono
    const hid = cols(type).filter((c) => c.hidden);
    const versions = [...new Set(D.items.filter((x) => x.type === type).flatMap((x) => [x.version, x.done_in]).filter(Boolean))].sort(cmpVer).reverse();
    const items = D.items.filter((x) => x.type === type && matchQ(x) && (!st.boardVersion || x.version === st.boardVersion || x.done_in === st.boardVersion));
    const limit = 8;
    const menu = (c, i) => `<div class="menu ${i === 0 ? 'left' : ''}">
        <button data-rename="${esc(c.id)}">✎ Rinomina</button>
        <div class="menu-sub">Colore</div><div class="swatches">${Object.keys(COLOR_VAR).map((k) => `<span class="sw ${k === c.color ? 'on' : ''}" style="--c:var(${COLOR_VAR[k]})" data-colcolor="${esc(c.id)}" data-k="${k}"></span>`).join('')}</div>
        <div class="menu-sub">Significato</div><div class="menu-role">${esc(ROLES[c.role])}</div>
        <hr><button data-colmove="${esc(c.id)}" data-dir="-1" ${i === 0 ? 'disabled' : ''}>← Sposta a sinistra</button><button data-colmove="${esc(c.id)}" data-dir="1" ${i === cs.length - 1 ? 'disabled' : ''}>Sposta a destra →</button>
        <hr><button data-colhide="${esc(c.id)}" ${cs.length < 2 ? 'disabled title="Almeno una colonna resta visibile"' : ''}>Nascondi colonna</button><button data-nav="project">Tutte le colonne…</button><button class="danger" data-coldel="${esc(c.id)}" ${D.items.some((x) => x.type === type && x.status === c.id) ? 'disabled title="Prima sposta le schede in un\'altra colonna"' : ''}>Elimina colonna</button></div>`;
    return `<div class="toolbar">
        <div class="seg"><button data-btype="bug" class="${type === 'bug' ? 'on' : ''}">Bug</button><button data-btype="improvement" class="${type === 'improvement' ? 'on' : ''}">Migliorie</button></div>
        <select class="select" id="bver"><option value="">Tutte le versioni</option>${versions.map((v) => `<option ${v === st.boardVersion ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select>
        ${hid.length ? `<div class="hidcols"><span class="label">Nascoste</span>${hid.map((c) => `<button class="hidcol" data-colshow="${esc(c.id)}" title="Mostra la colonna">${esc(c.name)} <span class="n">${D.items.filter((x) => x.type === type && x.status === c.id).length}</span></button>`).join('')}</div>` : ''}
        <span class="label" style="margin-left:auto">Trascina schede e colonne</span>
      </div>
      <div class="board" style="grid-template-columns:repeat(${cs.length},minmax(0,1fr)) 44px">
      ${cs.map((c, i) => {
        const list = items.filter((x) => x.status === c.id).sort((a, b) => byPrio(a, b) || b.code.localeCompare(a.code, 'it', { numeric: true }));
        const key = type + c.id;
        const shown = st.expanded[key] ? list : list.slice(0, limit);
        const head = st.renaming === c.id ? `<input class="input col-rename" value="${esc(c.name)}" data-renamecol="${esc(c.id)}">` : colPill(type, c.id);
        return `<section class="col" data-col="${esc(c.id)}"><div class="col-head" draggable="true" data-colhead="${esc(c.id)}">${head}<span class="n">${list.length}</span><span class="hint"></span><button class="more ${st.colMenu === c.id ? 'on' : ''}" data-colmenu="${esc(c.id)}" title="Colonna">⋯</button>${st.colMenu === c.id ? menu(c, i) : ''}</div>
          <div class="col-body">${shown.map(card).join('') || '<div class="label" style="text-align:center;padding:18px 0">Nessuno</div>'}
          ${list.length > shown.length ? `<button class="col-more" data-expand="${esc(key)}">Mostra altri ${list.length - shown.length}</button>` : ''}</div></section>`;
      }).join('')}
      <button class="col-add" data-addcol title="Aggiungi una colonna">+</button>
      </div>`;
  }

  // ------------------------------------------------------------ elenco
  function list() {
    let items = D.items.filter((x) => matchQ(x) && (!st.listType || x.type === st.listType) && (!st.listStatus || x.status === st.listStatus) && (!st.listVersion || x.version === st.listVersion || x.done_in === st.listVersion || x.found_in === st.listVersion) && (!st.listPrio || (st.listPrio === 'none' ? !x.priority : x.priority === st.listPrio)));
    const [k, dir] = st.sort;
    const val = (x) => (k === 'title' ? (x.title || x.text) : k === 'version' ? verOf(x) : x[k]);
    items.sort((a, b) => {
      let r = k === 'priority' ? byPrio(a, b) : k === 'version' ? cmpVer(val(a), val(b)) : k === 'status' ? colOf(a.type, a.status).name.localeCompare(colOf(b.type, b.status).name) : String(val(a) || '').localeCompare(String(val(b) || ''), 'it', { numeric: true });
      if (r === 0) r = a.code.localeCompare(b.code, 'it', { numeric: true });
      return r * dir;
    });
    const statuses = [...new Map([...cols('improvement'), ...cols('bug')].map((c) => [c.id, c])).values()];
    const versions = [...new Set(D.items.flatMap((x) => [x.version, x.done_in]).filter(Boolean))].sort(cmpVer).reverse();
    const th = (key, label, w) => `<th class="sort ${k === key ? 'sorted' : ''}" data-sort="${key}" ${w ? `style="width:${w}"` : ''}>${label}${k === key ? (dir > 0 ? ' ↑' : ' ↓') : ''}</th>`;
    return `<div class="toolbar">
        <div class="seg"><button data-ltype="" class="${!st.listType ? 'on' : ''}">Tutti</button><button data-ltype="improvement" class="${st.listType === 'improvement' ? 'on' : ''}">Migliorie</button><button data-ltype="bug" class="${st.listType === 'bug' ? 'on' : ''}">Bug</button></div>
        <select class="select" id="lstatus"><option value="">Tutti gli stati</option>${statuses.map((c) => `<option value="${esc(c.id)}" ${c.id === st.listStatus ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>
        <select class="select" id="lver"><option value="">Tutte le versioni</option>${versions.map((v) => `<option ${v === st.listVersion ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select>
        <select class="select" id="lprio"><option value="">Tutte le priorità</option>${Object.entries(PRIO).map(([k2, v]) => `<option value="${k2}" ${k2 === st.listPrio ? 'selected' : ''}>${v[0]}</option>`).join('')}<option value="none" ${st.listPrio === 'none' ? 'selected' : ''}>Senza priorità</option></select>
        <span class="label" style="margin-left:auto">${items.length} elementi</span>
      </div>
      <div class="table-wrap"><table><thead><tr>
        ${th('code', 'Codice', '96px')}${th('title', 'Titolo / problema')}${th('type', 'Tipo', '92px')}${th('priority', 'Priorità', '96px')}${th('status', 'Stato', '120px')}${th('version', 'Versione', '90px')}${th('date', 'Data', '104px')}
      </tr></thead><tbody>
      ${items.map((x) => `<tr data-open="${esc(x.code)}" class="${st.open === x.code ? 'sel' : ''}" style="cursor:pointer">
        <td><span class="code">${esc(x.code)}</span></td>
        <td>${x.title ? `<div style="font-weight:550">${esc(x.title)}</div><div class="muted clamp1">${esc(x.text)}</div>` : `<div class="clamp2">${esc(x.text)}</div>`}</td>
        <td><span class="chip">${TYPE_LABEL[x.type]}</span></td><td>${prioPill(x.priority) || '<span class="muted">—</span>'}</td><td>${colPill(x.type, x.status)}</td>
        <td>${x.done_in ? esc(vlabel(x.done_in)) : x.version ? `<span class="muted" title="Versione prevista">${esc(vlabel(x.version))}</span>` : '—'}</td><td class="muted">${fdate(x.date)}</td></tr>`).join('') || '<tr><td colspan="7" class="label" style="text-align:center;padding:24px">Nessun elemento</td></tr>'}
      </tbody></table></div>`;
  }

  // ------------------------------------------------------------ scheda
  function versionOptions(sel, { open = false, add = false } = {}) {
    // open: solo le versioni non ancora pubblicate (più quella già scelta); add: voce «+ Nuova versione…» (IMPR-040)
    // IMPR-070: una beta ancora in prova accoglie schede e compare sotto la sua versione («↳ 0.2.0b6 · in prova»)
    // #023: tra le versioni da scegliere non compaiono le beta di una versione già uscita (es. 0.2.0b1 dopo la 0.2.0)
    const baseOut = (v) => isBetaN(v.number) && D.versions.some((b) => b.number === baseOf(v.number) && b.status === 'Pubblicata');
    const ok = (v) => (v.status !== 'Beta' || v.number === sel) && (!open || ((v.status !== 'Pubblicata' && !baseOut(v)) || v.number === sel));
    const all = numbered().filter(ok);
    const mains = all.filter((v) => !isBetaN(v.number));
    const list = [];
    for (const v of mains) { list.push(v); list.push(...all.filter((b) => isBetaN(b.number) && baseOf(b.number) === v.number).sort((a, b) => cmpVer(b.number, a.number))); }
    list.push(...all.filter((b) => isBetaN(b.number) && !list.includes(b)));
    return `<option value="">—</option>` + list.map((v) => `<option value="${esc(v.number)}" ${v.number === sel ? 'selected' : ''}>${isBetaN(v.number) ? `↳ ${esc(vlabel(v.number))}${v.status === 'Beta' ? '' : ' · in prova'}` : esc(v.number)}</option>`).join('') + (add ? '<option value="__new__">+ Nuova versione…</option>' : '');
  }
  // IMPR-040: campi per creare una versione al volo, con il numero libero già proposto
  const newVersionFields = () => `<span class="k">Nuova versione</span><div class="nv-inline"><input class="input" name="nv_number" value="${esc(D.suggestVersion || '')}" placeholder="Es. 0.1.6" style="width:110px"><input class="input" name="nv_title" placeholder="Titolo (facoltativo)"></div>`;
  function historyHtml(ref) {
    const h = history(ref);
    if (!h.length) return '<div class="label">Nessuna modifica</div>';
    // IMPR-065: un colore per persona; Claude (anche «Claude per Mario») viola, i conflitti arancioni
    const me = (ACC() && ACC().name) || 'Alessio';
    const others = ['--s-closed', '--s-wait', '--s-fixed', '--s-skip', '--s-bug'];
    const whoVar = (w) => (String(w).startsWith('Claude') ? '--s-accepted' : w === 'Overall' ? '--s-scheduled' : w === 'Importazione' ? '--s-todo' : w === me ? '--s-new' : others[[...String(w)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 0) % others.length]);
    const who = new Proxy({}, { get: (_t, w) => whoVar(w) });
    const short = (v) => { const s = String(v ?? '—'); return s.length > 140 ? s.slice(0, 137) + '…' : s; };
    return `<div class="history">${h.map((e) => `<div class="h-item" style="--who:var(${who[e.who] || '--s-todo'})">
      <div><span class="who">${esc(e.who)}</span> <span class="when">· ${ftime(e.at)}</span></div>
      <div class="change">${e.field ? `${esc(FIELD_LABEL[e.field] || e.field)}: <del>${esc(short(e.before))}</del> → <b>${esc(short(e.after))}</b>` : e.who === 'Overall' && /^Conflitto/.test(e.what || '') ? `<div class="conflict">${esc(e.what)}</div>` : esc(e.what)}</div></div>`).join('')}</div>`;
  }
  const prioSelect = (sel, attrs) => `<select class="select" ${attrs}><option value="">Nessuna</option>${Object.entries(PRIO).map(([k, v]) => `<option value="${k}" ${k === sel ? 'selected' : ''}>${v[0]}</option>`).join('')}</select>`;
  // IMPR-072: foto e video insieme; il video si riconosce dal ▶ e dalla durata
  const MEDIA_ACCEPT = 'image/png,image/jpeg,image/webp,image/gif,video/mp4,video/webm,video/quicktime,.mov';
  const isVid = (m) => /^data:video\//.test((m && m.data) || '');
  const fmtDur = (sec) => (isFinite(sec) && sec > 0 ? `${Math.floor(sec / 60)}:${String(Math.round(sec % 60)).padStart(2, '0')}` : '');
  const videoThumb = (m, key, del) => `<div class="thumb vthumb" data-lightbox="${esc(key)}" title="${esc(m.name || 'Video')}"><video src="${esc(m.data)}" preload="metadata" muted playsinline data-vthumb></video><span class="vplay">${I.play}</span><span class="vdur" data-vdur></span>${del}</div>`;
  function imagesHtml(x) {
    const n = D.imageCounts[x.code] || 0, nv = (D.videoCounts || {})[x.code] || 0;
    const list = st.imgs[x.code], vlist = st.vids[x.code];
    if (n && !list) loadImages(x.code);
    if (nv && !vlist) loadVideos(x.code);
    if ((n && !list) || (nv && !vlist)) return '<div class="label">Carico immagini e video…</div>';
    return `<div class="imgs">${(list || []).map((im) => `<div class="thumb"><img src="${esc(im.data)}" alt="" data-lightbox="${im.id}"><button class="thumb-x" data-delimg="${im.id}" title="Togli l'immagine">✕</button></div>`).join('')}${(vlist || []).map((v) => videoThumb(v, 'v' + v.id, `<button class="thumb-x" data-delvideo="${v.id}" title="Togli il video">✕</button>`)).join('')}
      <label class="imgdrop"><input type="file" accept="${MEDIA_ACCEPT}" data-imgfile multiple hidden><b>Incolla</b><span>oppure clicca per scegliere foto o video</span></label></div>${(vlist || []).length ? `<small class="vkeep">I video si tolgono da soli ${D.videoKeepDays || 7} giorni dopo che la scheda va in ${esc((cols(x.type).find((c) => c.role === 'fatto') || {}).name || 'Closed')}, per non riempire lo spazio online.</small>` : ''}`;
  }
  async function loadVideos(code) {
    if (loadVideos.busy === code) return; loadVideos.busy = code;
    try { st.vids[code] = await Api.call('videos', st.project, code); } catch { st.vids[code] = []; }
    loadVideos.busy = null; render();
  }
  async function loadImages(code) {
    if (loadImages.busy === code) return; loadImages.busy = code;
    try { st.imgs[code] = await Api.call('images', st.project, code); } catch { st.imgs[code] = []; }
    loadImages.busy = null; render();
  }
  const dateInput = (field, v) => (/^\d{4}-\d{2}-\d{2}$/.test(v || '') || !v
    ? `<input class="input" type="date" data-f="${field}" value="${esc(v || '')}" style="width:220px">`
    : `<input class="input" data-f="${field}" value="${esc(v)}" style="width:220px" title="Data incompleta: scrivila come AAAA-MM-GG">`);
  function drawer() {
    const x = item(st.open);
    if (!x) return '';
    const isBug = x.type === 'bug';
    const linkedTest = isBug && x.test ? D.tests.find((t) => t.code === x.test) : null;
    return `<div class="scrim" data-close></div><aside class="drawer">
      <div class="drawer-head"><div class="row"><span class="code" style="font-size:13px">${esc(x.code)}</span><span class="chip">${TYPE_LABEL[x.type]}</span>${colPill(x.type, x.status)}<button class="x" data-close title="Chiudi (Esc)">✕</button></div>
        <input class="drawer-title" value="${esc(x.title)}" data-f="title" placeholder="${isBug ? 'Titolo breve (facoltativo)' : 'Titolo breve'}">
      </div>
      <div class="drawer-body">
        <div class="fields">
          <span class="k">Stato</span><select class="select" data-f="status" style="width:220px">${cols(x.type).map((c) => `<option value="${esc(c.id)}" ${c.id === x.status ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>
          <span class="k">Priorità</span>${prioSelect(x.priority, 'data-f="priority" style="width:220px"')}
          <span class="k">Dimensione</span><div>${sizeSelect(x.size, `data-sizefor="${esc(x.code)}"`)}<small class="size-help">Piccola 1 punto, media 2, grande 4.</small></div>
          <span class="k">${isBug ? 'Segnalato il' : 'Proposta il'}</span>${dateInput('date', x.date)}
          ${isBug ? `<span class="k">Trovato in</span><select class="select" data-f="found_in" style="width:220px">${versionOptions(x.found_in)}</select>` : ''}
          <span class="k">Versione prevista</span><select class="select" data-f="version" style="width:220px">${versionOptions(x.version, { open: true, add: true })}</select>
          <span class="k">${isBug ? 'Risolto in' : 'Fatto in'}</span><div class="done-in"><select class="select" data-f="done_in" style="width:220px">${versionOptions(x.done_in)}</select>${!x.done_in ? `<span class="label">${isBug ? 'si compila da solo in Fixed' : 'si compila da solo in Closed'}</span>` : ''}</div>
          ${isBug ? `<span class="k">Test collegato</span><div style="display:flex;gap:8px;align-items:center"><select class="select" data-f="test" style="width:220px"><option value="">Nessuno</option>${D.tests.map((t) => `<option value="${esc(t.code)}" ${t.code === x.test ? 'selected' : ''}>${esc(t.code)} · ${esc(t.steps.slice(0, 40))}</option>`).join('')}</select>${linkedTest ? `<span class="pill" style="--c:var(${STATUS_COLOR[linkedTest.result]})">${esc(linkedTest.result)}</span>` : ''}</div>` : ''}
        </div>
        <div class="section-title">${isBug ? 'Problema' : 'Descrizione e decisioni'}</div><textarea class="textarea autosize" data-f="text">${esc(x.text)}</textarea>
        ${isBug ? `<div class="section-title">Passi per riprodurre</div><textarea class="textarea autosize small" data-f="repro" placeholder="Uno per riga: cosa fare, esattamente, per far succedere il problema.">${esc(x.repro || '')}</textarea>` : ''}
        ${isBug ? `<div class="section-title">Risoluzione</div><textarea class="textarea autosize" data-f="resolution" placeholder="Causa e correzione, in parole semplici">${esc(x.resolution)}</textarea>` : ''}
        ${!isBug ? `<div class="section-title">Passi di prova ${x.check_steps ? (x.verified === 'ok' ? '<span class="ok-badge">✓ Provata: funziona</span>' : x.verified === 'ko' ? '<span class="ko-badge">Provata: non funziona</span>' : '<span class="chip">Da provare quando è pubblicata</span>') : ''}</div><textarea class="textarea autosize small" data-f="check_steps" placeholder="Uno per riga. Li scrive Claude quando pubblica.">${esc(x.check_steps || '')}</textarea>` : ''}
        <div class="section-title">Immagini e video</div>${imagesHtml(x)}
        <div class="section-title">Storico</div>${historyHtml(x.code)}
      </div>
      <div class="drawer-foot"><span class="saved">Le modifiche si salvano da sole</span><span style="flex:1"></span>
        ${st.modal === 'confirmDelete' ? `<span class="label">Eliminare ${esc(x.code)}?</span><button class="btn small" data-modal="">No</button><button class="btn small danger-fill" data-delitem="${esc(x.code)}">Sì, elimina</button>` : `<button class="btn small ghost danger" data-modal="confirmDelete">Elimina</button>`}
        ${verOf(x) ? `<button class="btn" data-goversion="${esc(verOf(x))}">Vai alla ${esc(vlabel(verOf(x)))}</button>` : ''}</div>
    </aside>`;
  }

  // IMPR-043: mentre scrivi un bug nuovo, quelli simili già aperti
  function dupesHtml() {
    const list = st.dupes || [];
    if (!list.length) return '';
    return `<div class="dupes-box"><b>Forse è lo stesso di ${list.length === 1 ? esc(list[0].code) : 'uno di questi'}?</b>${list.map((x) => `<button type="button" class="dupe" data-dupeopen="${esc(x.code)}"><span class="code">${esc(x.code)}</span><span class="tt clamp1">${esc(x.title)}</span>${colPill('bug', (cols('bug').find((c) => c.name === x.status) || {}).id || x.status)}</button>`).join('')}<small>Se è lo stesso, aggiungi lì cosa hai visto.</small></div>`;
  }
  let dupTimer = null;
  function checkDupes() {
    clearTimeout(dupTimer);
    dupTimer = setTimeout(async () => {
      const f = $('[data-form="newItem"]'); if (!f) return;
      if (!f.elements.type || f.elements.type.value !== 'bug') return;
      const text = ['title', 'text'].map((n) => (f.elements[n] || {}).value || '').join(' ');
      let list = [];
      try { list = text.trim().length > 8 ? await Api.call('similarBugs', st.project, text) : []; } catch { list = []; }
      if (JSON.stringify(list) === JSON.stringify(st.dupes)) return;
      st.dupes = list;
      const box = $('#dupes'); if (box) { box.innerHTML = dupesHtml(); if (list.length) box.firstElementChild.classList.add('pop'); }
    }, 350);
  }

  const lightboxImage = () => (/^v\d+$/.test(String(st.lightbox)) ? Object.values(st.vids).flat().find((x) => 'v' + x.id === st.lightbox) : null)
    || Object.values(st.imgs).flat().find((x) => String(x.id) === String(st.lightbox)) || st.newImgs.find((x) => x.id === st.lightbox);
  function lightboxHtml() {
    if (!st.lightbox) return '';
    const im = lightboxImage();
    if (!im) return '';
    if (st.draw) { // IMPR-055: cerchi e frecce sulla foto, prima di salvarla
      const n = st.draw.marks.length;
      const tool = (k, label) => `<button type="button" class="seg-btn ${st.draw.tool === k ? 'on' : ''}" data-drawtool="${k}">${I[k]} ${label}</button>`;
      return `<div class="lightbox editing"><div class="lb-bar"><div class="seg">${tool('free', 'Penna')}${tool('circle', 'Cerchio')}${tool('arrow', 'Freccia')}</div>
        <button type="button" class="btn small" data-drawundo ${n ? '' : 'disabled'}>Annulla</button><span class="lb-gap"></span>
        <button type="button" class="btn small" data-drawcancel>Esci</button><button type="button" class="btn small primary" data-drawsave ${n ? '' : 'disabled'}>Salva</button></div>
        <canvas class="lb-canvas"></canvas></div>`;
    }
    if (isVid(im)) return `<div class="lightbox" data-closelightbox><video class="lb-video" src="${esc(im.data)}" controls autoplay playsinline></video><div class="lb-foot">${im.name ? `<span class="label">${esc(im.name)}</span>` : ''}<span class="label">Clic fuori dal video o Esc per chiudere</span></div></div>`;
    return `<div class="lightbox" data-closelightbox><img src="${esc(im.data)}" alt=""><div class="lb-foot"><button type="button" class="btn small" data-drawstart>${I.pen} Disegna</button><span class="label">Clic o Esc per chiudere</span></div></div>`;
  }
  /* IMPR-055: il disegno lavora alla risoluzione vera della foto; lo schermo ne mostra una versione ridotta. */
  const DRAW_RED = '#FF3B30';
  function drawMarks(ctx, img, marks) {
    ctx.clearRect(0, 0, img.naturalWidth, img.naturalHeight);
    ctx.drawImage(img, 0, 0);
    const w = Math.max(3, Math.round(Math.max(img.naturalWidth, img.naturalHeight) / 280));
    ctx.strokeStyle = DRAW_RED; ctx.fillStyle = DRAW_RED; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const m of marks) {
      if (m.tool === 'free') { // IMPR-066: penna a mano libera, con le curve lisciate tra un punto e l'altro
        const pts = m.pts || []; if (pts.length < 2) continue;
        ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length - 1; i++) ctx.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
        ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]); ctx.stroke();
      } else if (m.tool === 'circle') {
        const rx = Math.abs(m.x2 - m.x1) / 2, ry = Math.abs(m.y2 - m.y1) / 2;
        if (rx < 2 && ry < 2) continue;
        ctx.beginPath(); ctx.ellipse((m.x1 + m.x2) / 2, (m.y1 + m.y2) / 2, Math.max(rx, 2), Math.max(ry, 2), 0, 0, Math.PI * 2); ctx.stroke();
      } else {
        const len = Math.hypot(m.x2 - m.x1, m.y2 - m.y1); if (len < 4) continue;
        const a = Math.atan2(m.y2 - m.y1, m.x2 - m.x1), h = Math.min(len * 0.45, w * 5.5);
        const bx = m.x2 - Math.cos(a) * h * 0.8, by = m.y2 - Math.sin(a) * h * 0.8;
        ctx.beginPath(); ctx.moveTo(m.x1, m.y1); ctx.lineTo(bx, by); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(m.x2, m.y2);
        ctx.lineTo(m.x2 - Math.cos(a - 0.45) * h, m.y2 - Math.sin(a - 0.45) * h);
        ctx.lineTo(m.x2 - Math.cos(a + 0.45) * h, m.y2 - Math.sin(a + 0.45) * h);
        ctx.closePath(); ctx.fill();
      }
    }
  }
  function setupDraw() {
    const cv = $('.lb-canvas'); const im = lightboxImage();
    if (!cv || !im || !st.draw) return;
    const go = (img) => {
      cv.width = img.naturalWidth; cv.height = img.naturalHeight;
      const k = Math.min(1, (window.innerWidth * 0.92) / img.naturalWidth, (window.innerHeight * 0.8) / img.naturalHeight);
      cv.style.width = `${Math.round(img.naturalWidth * k)}px`; cv.style.height = `${Math.round(img.naturalHeight * k)}px`;
      const ctx = cv.getContext('2d');
      const paint = (extra) => drawMarks(ctx, img, extra ? [...st.draw.marks, extra] : st.draw.marks);
      paint();
      const pt = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * (img.naturalWidth / r.width), y: (e.clientY - r.top) * (img.naturalHeight / r.height) }; };
      let cur = null;
      cv.onpointerdown = (e) => { cv.setPointerCapture(e.pointerId); const p = pt(e); cur = { tool: st.draw.tool, x1: p.x, y1: p.y, x2: p.x, y2: p.y }; if (cur.tool === 'free') { cur.pts = [[p.x, p.y]]; cur.len = 0; } };
      cv.onpointermove = (e) => {
        if (!cur) return; const p = pt(e);
        if (cur.tool === 'free') { // un punto nuovo solo se la mano si è mossa un po' (linea più liscia)
          const [lx, ly] = cur.pts[cur.pts.length - 1]; const dd = Math.hypot(p.x - lx, p.y - ly);
          if (dd < 2) return; cur.pts.push([p.x, p.y]); cur.len += dd; paint(cur); return;
        }
        cur.x2 = p.x; cur.y2 = p.y; paint(cur);
      };
      cv.onpointerup = () => {
        if (!cur) return;
        if (cur.tool === 'free' ? cur.len > 6 : Math.hypot(cur.x2 - cur.x1, cur.y2 - cur.y1) > 6) st.draw.marks.push(cur);
        cur = null; paint();
        const n = st.draw.marks.length;
        for (const b of $$('[data-drawundo],[data-drawsave]')) b.disabled = !n;
      };
    };
    if (st.draw.img && st.draw.img.src === im.data && st.draw.img.complete) go(st.draw.img);
    else { const img = new Image(); img.onload = () => { if (st.draw) { st.draw.img = img; go(img); } }; img.src = im.data; }
  }
  async function saveDraw() {
    const im = lightboxImage(); const d = st.draw;
    if (!im || !d || !d.img || !d.marks.length) return;
    const c = document.createElement('canvas'); c.width = d.img.naturalWidth; c.height = d.img.naturalHeight;
    drawMarks(c.getContext('2d'), d.img, d.marks);
    let out = c.toDataURL('image/png');
    if (out.length > 1500000) out = c.toDataURL('image/jpeg', 0.86);
    if (typeof im.id === 'string') { im.data = out; st.draw = null; toast('Disegno salvato'); render(); return; } // bug nuovo, non ancora salvato
    const code = Object.keys(st.imgs).find((k) => (st.imgs[k] || []).some((x) => x.id === im.id));
    const r = await act(() => Api.call('updateImage', st.project, im.id, out), 'Disegno salvato');
    if (r !== undefined) { im.data = out; st.draw = null; if (code) delete st.imgs[code]; render(); }
  }

  // ------------------------------------------------------------ da provare
  // IMPR-050: «Da provare» e «Test» sono una pagina sola, con due schede
  function verifyTabs() {
    const n1 = toVerify().length, n2 = counts().tests;
    const tab = (k, l, n) => `<button data-nav="${k}" class="${st.page === k ? 'on' : ''}">${l}${n ? `<span class="n">${n}</span>` : ''}</button>`;
    return `<div class="vtabs" role="tablist">${tab('verify', 'Questa versione', n1)}${tab('tests', 'Test dell\'app', n2)}</div>`;
  }
  function verifyPage() {
    const list = toVerify();
    const recent = D.history.filter((h) => /^Provat[oa]: /.test(h.what || '')).slice(0, 6);
    const steps = (t) => String(t || '').split('\n').map((l) => l.replace(/^\s*(\d+[.)]|[-*•])\s*/, '').trim()).filter(Boolean);
    const card = (x) => {
      const isBug = x.type === 'bug';
      const fail = st.vfail === x.code;
      return `<div class="vcard ${isBug ? '' : 'imp'}">
        <div class="vc-head"><span class="code">${esc(x.code)}</span><span class="chip">${isBug ? 'Corretto' : 'Fatta'} nella ${esc(verOf(x) || '—')}</span>${prioPill(x.priority)}${isBug && x.found_in ? `<span class="vc-sub">trovato nella ${esc(x.found_in)}</span>` : ''}${!isBug ? '<span class="vc-sub">miglioria</span>' : ''}<button class="linkbtn vc-more" data-open="${esc(x.code)}">Apri scheda</button></div>
        <div class="vc-title">${esc(x.title || x.text)}</div>
        ${x.title && isBug ? `<div class="vc-text">${esc(x.text)}</div>` : ''}
        ${isBug && x.resolution ? `<div class="vc-fix"><b>Cosa ha corretto Claude</b>${esc(x.resolution)}</div>` : ''}
        ${!isBug ? `<div class="vc-fix"><b>Come provarla</b><ol>${steps(x.check_steps).map((l) => `<li>${esc(l)}</li>`).join('')}</ol></div>` : ''}
        ${fail ? `<form class="vc-fail" data-form="vfail" data-code="${esc(x.code)}"><label>${isBug ? 'Cosa succede ancora?' : 'Cosa non va?'}</label><textarea class="textarea" name="note" rows="3" autofocus placeholder="${isBug ? 'Es. l\'icona si carica ma appare tagliata' : 'Es. clicco su Data ma l\'ordine non cambia'}"></textarea>
          <label>Passi esatti che hai fatto <span class="vc-opt">uno per riga, così Claude riproduce il problema al primo colpo</span></label><textarea class="textarea steps-input" name="steps" rows="4" placeholder="1. Apro Overall e vado in Versioni e roadmap&#10;2. Premo + Versione e scrivo 0.1.7&#10;3. Guardo l'elenco a sinistra">${esc(isBug ? '' : steps(x.check_steps).map((l, i) => `${i + 1}. ${l}`).join('\n'))}</textarea>
          ${!isBug && x.check_steps ? '<small class="vc-hint" style="margin-top:-2px">Cambia i passi che hai fatto in modo diverso.</small>' : ''}
          <div class="vbtns"><button type="button" class="btn" data-vcancel>Annulla</button><button type="submit" class="btn danger-solid">${isBug ? 'Riapri il bug' : 'Crea il bug'}</button></div><small class="vc-hint">${isBug ? 'Il bug torna tra i nuovi con la tua nota.' : 'Nasce un bug collegato, con la tua nota.'}</small></form>`
        : `<div class="vbtns"><button class="btn ok-solid" data-vok="${esc(x.code)}">✓ Funziona</button><button class="btn" data-vko="${esc(x.code)}">${isBug ? 'Non funziona ancora' : 'Non funziona'}</button></div>`}
      </div>`;
    };
    return `${verifyTabs()}<div class="verify">
      <div class="v-intro"><b>${list.length ? `${list.length} ${list.length === 1 ? 'cosa' : 'cose'} da provare` : 'Niente da provare'}</b><small>Provali nell'app e di' se funzionano.</small></div>
      ${list.map(card).join('') || '<div class="v-empty">Tutto provato ✓</div>'}
      ${recent.length ? `<div class="section-title">Provati di recente</div><div class="linked">${recent.map((h) => { const x = item(h.ref); const ok = /funziona$/.test(h.what) && !/non funziona/.test(h.what); return `<div class="li" ${x ? `data-open="${esc(h.ref)}"` : ''}><span class="code">${esc(h.ref)}</span><span class="tt clamp1">${esc(x ? x.title || x.text : '')}</span><span class="${ok ? 'ok-badge' : 'ko-badge'}">${ok ? '✓ Funziona' : 'Non funziona'}</span><span class="label">${ftime(h.at)}</span></div>`; }).join('')}</div>` : ''}
    </div>`;
  }

  // ------------------------------------------------------------ idee
  function ideasPage() {
    return `<div class="ideas">
      <div class="v-intro"><b>La bacheca delle idee</b><small>Idee ancora da decidere, anche a metà.</small></div>
      <form class="idea-new" data-form="idea"><textarea class="textarea" name="text" placeholder="Scrivi un'idea…" rows="2"></textarea><button class="btn primary" type="submit">Aggiungi</button></form>
      <div class="idea-list">${D.ideas.map((i) => st.editIdea === i.id
        ? `<form class="idea editing" data-form="ideaEdit" data-id="${i.id}"><textarea class="textarea" name="text" autofocus>${esc(i.text)}</textarea><div class="vbtns"><button type="button" class="btn small ghost danger" data-delidea="${i.id}">Elimina</button><span style="flex:1"></span><button type="button" class="btn small" data-canceledit>Annulla</button><button class="btn small primary" type="submit">Salva</button></div></form>`
        : `<div class="idea"><div class="idea-text">${esc(i.text)}</div><div class="idea-foot"><span class="label">${esc(i.who)} · ${ftime(i.at)}</span><span style="flex:1"></span><button class="btn small ghost" data-editidea="${i.id}">Modifica</button><button class="btn small" data-ideaimp="${i.id}">Diventa miglioria →</button></div></div>`).join('') || '<div class="v-empty">Ancora nessuna idea.</div>'}</div>
    </div>`;
  }

  // ------------------------------------------------------------ diario (IMPR-032)
  function journalPage() {
    const days = D.journal || [];
    const today = new Date(); const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const yest = new Date(today); yest.setDate(today.getDate() - 1);
    const dayName = (d) => (d === iso(today) ? 'Oggi' : d === iso(yest) ? 'Ieri' : ['Domenica', 'Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato'][new Date(d + 'T12:00:00').getDay()]);
    const bullets = (t) => `<ul>${String(t || '').split('\n').map((l) => l.replace(/^\s*[-*•]\s*/, '').trim()).filter(Boolean).map((l) => `<li>${esc(l)}</li>`).join('')}</ul>`;
    const report = (r) => `<div class="report"><div class="rep-head"><b>Resoconto della giornata</b><span class="label">${esc(r.who)} · ${r.at.slice(11, 16)}</span></div>
      <div class="rep-cols"><div><div class="rep-k">Cosa abbiamo fatto</div>${bullets(r.done)}</div>${r.open ? `<div><div class="rep-k">Cosa resta aperto</div>${bullets(r.open)}</div>` : ''}${r.to_check ? `<div><div class="rep-k">Da provare</div>${bullets(r.to_check)}</div>` : ''}</div></div>`;
    const LIMIT = 12;
    const line = (l) => `<div class="jline"><span class="jt">${l.at.slice(11, 16)}</span>${l.ref ? `<button class="linkbtn code" ${item(l.ref) ? `data-open="${esc(l.ref)}"` : D.versions.some((v) => v.vid === l.ref) ? `data-goversion="${esc(l.ref)}"` : ''}>${esc(l.ref)}</button>` : ''}<span class="jx">${esc(l.text)}</span></div>`;
    return `<div class="journal">
      <div class="v-intro"><b>Il diario di ${esc(P().name)}</b><small>Le modifiche di Claude, giorno per giorno. A fine lavoro scrivi a Claude: abbiamo finito.</small></div>
      ${days.map((d) => {
        const key = 'j' + d.day; const all = st.expanded[key]; const lines = all ? d.lines : d.lines.slice(0, LIMIT);
        return `<section class="jday"><div class="jday-head">${d.day === isoDay(new Date()) ? PIN('jpin') : ''}<b>${dayName(d.day)}</b><span class="label">${fdate(d.day)} · ${d.lines.length} ${d.lines.length === 1 ? 'modifica' : 'modifiche'} di Claude</span></div>
        ${d.reports.map(report).join('')}
        ${d.missingReport ? `<div class="box warn jmiss"><div class="grow"><b>Manca il resoconto di questa giornata</b><div class="label">Chiedi a Claude il resoconto del ${fdate(d.day)}, oppure nascondi l'avviso.</div></div><button class="btn small" data-skipday="${d.day}" title="L'avviso sparisce, anche dai promemoria">Nascondi</button></div>` : ''}
        ${d.skipped ? '<div class="label jhint jskip">✓ Niente resoconto per questa giornata: avviso nascosto</div>' : ''}
        ${!d.reports.length && !d.missingReport && !d.skipped && d.lines.length ? '<div class="label jhint">Il resoconto compare qui quando scrivi a Claude: abbiamo finito.</div>' : ''}
        ${d.lines.length ? `<div class="jlines">${lines.map(line).join('')}${d.lines.length > lines.length ? `<button class="col-more" data-expand="${key}">Mostra altre ${d.lines.length - lines.length}</button>` : ''}</div>` : ''}</section>`;
      }).join('') || '<div class="v-empty">Ancora niente: il diario si riempie quando Claude lavora su questo progetto.</div>'}
    </div>`;
  }

  // ------------------------------------------------------------ statistiche (IMPR-049)
  function statsPage() {
    const S = D.insights;
    const g = (d) => (d == null ? '—' : d < 1 ? (d * 24 < 1 ? 'meno di 1 ora' : `${Math.round(d * 24)} ${Math.round(d * 24) === 1 ? 'ora' : 'ore'}`) : `${Math.round(d * 10) / 10} ${Math.round(d * 10) / 10 === 1 ? 'giorno' : 'giorni'}`.replace('.', ','));
    const pct = (a, b) => (b ? Math.round((a / b) * 100) + '%' : '—');
    const tile = (lbl, val, sub, warn) => `<div class="stat-tile ${warn ? 'warn' : ''}"><div class="lbl">${lbl}</div><div class="val">${val}</div><div class="sub">${sub}</div></div>`;
    const vs = S.perVersion;
    const bars = (title, key, fmt, color, note, only) => {
      const vs = only || S.perVersion;
      const vals = vs.map((v) => v[key]).filter((x) => x != null);
      const max = Math.max(1, ...vals);
      const top = vals.length ? Math.max(...vals) : null;
      return `<div class="chart"><div class="chart-head"><b>${title}</b><small>${note}</small></div>
        <div class="bars" style="--c:var(${color})">${vs.map((v) => { const x = v[key]; const h = x == null ? 0 : Math.max(2, (x / max) * 100); return `<div class="bar-col" style="--h:${h}" data-tip="${esc(v.number)}: ${esc(x == null ? 'nessun dato' : fmt(x))}"><div class="bar-area">${x != null && x === top && x > 0 && vs.findIndex((w) => w[key] === top) === vs.indexOf(v) ? `<span class="bar-val">${esc(fmt(x))}</span>` : ''}<span class="bar ${x == null ? 'none' : ''}" style="height:${h}%"></span></div><span class="bar-x">${esc(v.number)}</span></div>`; }).join('')}</div></div>`;
    };
    if (!vs.length && !S.bugs.total) return `<div class="v-empty">Ancora pochi dati: le statistiche si riempiono man mano che segnali bug, Claude li corregge e tu li provi.</div>`;
    const short = (d) => g(d);
    return `<div class="stats">
      <div class="v-intro"><b>Come va ${esc(P().name)}</b><small>Bug per versione, tempi di correzione e prove riuscite al primo colpo.</small></div>
      <div class="stat-tiles">
        ${tile('Bug aperti', S.bugs.open, S.bugs.openByPriority.alta ? `di cui ${S.bugs.openByPriority.alta} con priorità alta` : `su ${S.bugs.total} segnalati in tutto`, S.bugs.openByPriority.alta > 0)}
        ${tile('Corretti nella versione dopo', pct(S.fix.nextVersion, S.fix.measured), S.fix.measured ? `${S.fix.nextVersion} su ${S.fix.measured} bug: trovati in una versione, corretti nella successiva` : 'nessun bug corretto ancora')}
        ${tile('Prove riuscite al primo colpo', pct(S.tries.firstTryOk, S.tries.items), S.tries.items ? `${S.tries.firstTryOk} su ${S.tries.items} schede provate · ${S.tries.ko} ${S.tries.ko === 1 ? 'prova fallita' : 'prove fallite'}` : 'niente ancora provato')}
        ${tile('Bug riaperti', S.bugs.reopened, S.bugs.reopened ? 'corretti, ma alla prova non andavano' : 'nessuno: le correzioni hanno tenuto')}
      </div>
      ${vs.length ? `<div class="charts">${bars('Bug trovati per versione', 'bugsFound', (x) => `${x} ${x === 1 ? 'bug' : 'bug'}`, '--s-bug', 'In quale versione sono comparsi')}${bars('Bug aperti a ogni versione', 'openAtRelease', (x) => (x ? `${x} ${x === 1 ? 'bug aperto' : 'bug aperti'}` : 'nessun bug aperto'), '--accent', 'Quanti erano ancora da correggere il giorno dell\'uscita: se scendono, l\'app migliora', vs.filter((v) => v.openAtRelease != null))}</div>
      <div class="section-title">Versione per versione</div>
      <div class="table-wrap"><table><thead><tr><th>Versione</th><th class="num">Bug trovati</th><th class="num">Bug corretti</th><th class="num">Migliorie fatte</th><th class="num">Bug aperti all'uscita</th><th class="num">Prove ok</th><th class="num">Prove fallite</th></tr></thead><tbody>
        ${vs.slice().reverse().map((v) => `<tr data-goversion="${esc(v.number)}" style="cursor:pointer"><td><b>${esc(v.number)}</b> ${v.status !== 'Pubblicata' ? `<span class="chip">${esc(v.status.toLowerCase())}</span>` : `<span class="muted">${fdate(v.date)}</span>`}</td><td class="num">${v.bugsFound}</td><td class="num">${v.bugsFixed}</td><td class="num">${v.impsDone}</td><td class="num">${v.openAtRelease == null ? '—' : v.openAtRelease}</td><td class="num">${v.triesOk}</td><td class="num ${v.triesKo ? 'ko' : ''}">${v.triesKo}</td></tr>`).join('')}
      </tbody></table></div>` : ''}
      ${S.fix.longest.length ? `<div class="section-title">I bug rimasti aperti per più versioni</div><div class="linked">${S.fix.longest.map((x) => `<div class="li" ${item(x.code) ? `data-open="${esc(x.code)}"` : ''}><span class="code">${esc(x.code)}</span><span class="tt clamp1">${esc(x.title)}</span>${prioPill(x.priority)}<span class="chip">${x.versions} ${x.versions === 1 ? 'versione' : 'versioni'}</span></div>`).join('')}</div>` : ''}
      <p class="label stats-foot">Si conta in versioni, non in ore.</p>
    </div>`;
  }

  // ------------------------------------------------------------ markdown essenziale
  function md(src) {
    if (!src) return '';
    const inline = (s) => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\\_/g, '_').replace(/\\([<>[\]])/g, '$1');
    const out = []; const lines = src.split('\n'); let i = 0;
    while (i < lines.length) {
      const l = lines[i];
      if (l.trim().startsWith('|')) {
        const rows = []; while (i < lines.length && lines[i].trim().startsWith('|')) rows.push(lines[i++]);
        const cells = (r) => r.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, '|'));
        const head = cells(rows[0]); const body = rows.slice(2).map(cells);
        out.push(`<table><thead><tr>${head.map((h) => `<th>${inline(h)}</th>`).join('')}</tr></thead><tbody>${body.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`);
        continue;
      }
      if (/^#{1,4} /.test(l)) out.push(`<p><b>${inline(l.replace(/^#+ /, ''))}</b></p>`);
      else if (/^\s*[-*] /.test(l)) { const li = []; while (i < lines.length && /^\s*[-*] /.test(lines[i])) li.push(`<li>${inline(lines[i++].replace(/^\s*[-*] /, ''))}</li>`); out.push(`<ul>${li.join('')}</ul>`); continue; }
      else if (l.trim()) out.push(`<p>${inline(l)}</p>`);
      i++;
    }
    return out.join('');
  }

  // ------------------------------------------------------------ versioni
  function versionsPage() {
    const pub = D.versions.filter((v) => v.status === 'Pubblicata' && !isBetaN(v.number)).sort((a, b) => cmpVer(a.number, b.number));
    // #011: l'ordine arriva già giusto dai dati (numeri crescenti, poi le idee senza numero)
    const live = D.versions.filter((v) => v.status === 'In lavorazione' && !isBetaN(v.number));
    const plan = D.versions.filter((v) => ['In programma', 'In attesa'].includes(v.status) && !isBetaN(v.number));
    // IMPR-070: le beta stanno dentro la loro versione; uscita la versione ufficiale, si vedono solo nella sua scheda
    const allBetas = D.versions.filter((v) => isBetaN(v.number)).sort((a, b) => cmpVer(a.number, b.number));
    const baseV = (b) => D.versions.find((v) => v.number === baseOf(b.number));
    const betasOf = (n) => allBetas.filter((b) => baseOf(b.number) === n);
    const openBase = (b) => { const x = baseV(b); return !x || x.status !== 'Pubblicata'; };
    const betas = allBetas.filter(openBase);
    const orphan = betas.filter((b) => !baseV(b)); // beta di una versione che non c'è
    // #005: i gruppi passati (0.1, 0.2…) restano un pallino solo; il gruppo attuale mostra le sue versioni una per una (le ultime 5)
    const groups = [];
    for (const v of pub) { const g = v.number.split('.').slice(0, 2).join('.'); let gr = groups.find((x) => x.g === g); if (!gr) groups.push(gr = { g, list: [] }); gr.list.push(v); }
    const latest = pub[pub.length - 1];
    if (groups.length) {
      const cur = groups.pop();
      const SHOW = 5;
      const older = cur.list.slice(0, Math.max(0, cur.list.length - SHOW));
      if (older.length) groups.push({ g: older.length === 1 ? older[0].number : `${older[0].number}–${older[older.length - 1].number.split('.').pop()}`, list: older });
      for (const v of cur.list.slice(-SHOW)) groups.push({ g: v.number, list: [v], single: true });
    }
    const selV = D.versions.find((v) => v.vid === st.selVersion) || latest || plan[0];
    const betaStops = (n) => betasOf(n).filter(openBase).slice(-3).map((v) => `<button class="stop minor beta ${v === selV ? 'sel' : ''}" data-selv="${esc(v.vid)}" style="--seg:var(--s-live)" title="Beta: visibile solo agli sviluppatori"><span class="knob"></span><span class="v">${esc(vlabel(v.number))}</span><span class="t">${v.status === 'Beta' ? 'solo sviluppatori' : 'in prova'}</span></button>`);
    const stops = [
      ...groups.map((gr) => {
        const first = gr.list[0], last = gr.list[gr.list.length - 1];
        const isHere = last === latest;
        const sel = gr.list.includes(selV);
        const label = gr.single || gr.list.length === 1 ? last.number : gr.g;
        const text = gr.single || isHere ? last.title || last.summary : (first.title || last.title || first.summary || '');
        return `<button class="stop ${isHere ? 'here' : ''} ${sel ? 'sel' : ''}" data-selv="${esc(last.vid)}" style="--seg:var(--s-closed)" title="${esc(last.summary || last.title || '')}">
          ${isHere ? '<span class="here-tag">Sei qui</span>' : ''}<span class="knob"></span><span class="v">${esc(label)}</span><span class="t">${esc(text || '')}</span></button>`;
      }),
      ...live.flatMap((v) => [...betaStops(v.number), `<button class="stop ${v === selV ? 'sel' : ''}" data-selv="${esc(v.vid)}" style="--seg:var(--s-live)"><span class="knob"></span><span class="v">${esc(v.number || 'Idea')}</span><span class="t">${esc(v.title)}</span></button>`]),
      ...plan.flatMap((v) => [...betaStops(v.number), `<button class="stop plan ${v === selV ? 'sel' : ''}" data-selv="${esc(v.vid)}" style="--seg:var(${v.status === 'In attesa' ? '--s-wait' : '--line-strong'})"><span class="knob"></span><span class="v">${esc(v.number || 'Idea')}</span><span class="t">${esc(v.title)}</span></button>`]),
    ].join('');
    const drag = (v) => v.status !== 'Pubblicata' && v.status !== 'Beta' && !v.number; // #011: si trascinano solo le idee senza numero
    const healthTag = (v) => { const h = (D.health || {})[v.vid]; if (!h || !h.alerts.length) return ''; const k = h.alerts[0].kind; return `<span class="plan-tag warn" title="${esc(h.alerts.map((a) => a.text).join(' '))}">${k === 'ritardo' ? 'in ritardo' : k === 'carico' ? 'troppo carica' : 'ferma'}</span>`; };
    const planTag = (v) => healthTag(v) + (v.status === 'Pubblicata' || v.status === 'Beta' ? '' : v.plan_request ? '<span class="plan-tag wait" title="Hai chiesto il piano a Claude">piano chiesto</span>' : v.plan && !v.plan.applied ? '<span class="plan-tag" title="Claude ha scritto il piano">piano pronto</span>' : '');
    const row = (v) => `<div class="vrow ${v === selV ? 'sel' : ''} ${drag(v) ? '' : 'fixed'}" data-selv="${esc(v.vid)}" ${drag(v) ? `draggable="true" data-vrow="${esc(v.vid)}"` : ''}>${drag(v) ? '<span class="grip">⋮⋮</span>' : ''}<span class="num">${esc(vlabel(v.number) || '—')}</span><span class="tt">${esc(v.title || v.summary || '')}</span>${planTag(v)}<span class="dd">${v.date ? fdate(v.date) : ''}</span></div>`;
    // IMPR-070: la versione con il numero delle sue beta, e sotto le beta rientrate (si possono nascondere)
    const subRow = (v) => `<div class="vrow fixed sub ${v === selV ? 'sel' : ''}" data-selv="${esc(v.vid)}"><span class="num">${esc(vlabel(v.number))}</span><span class="tt">${esc(v.title || v.summary || '')}</span><span class="dd">${v.status === 'Beta' ? (v.date ? fdate(v.date) : '') : 'in prova'}</span></div>`;
    const withBetas = (v) => { const bs = v.number ? betasOf(v.number) : []; const r = row(v); return (bs.length ? r.replace('</div>', `<span class="bchip">${bs.length} beta</span></div>`) : r) + (st.hideBeta ? '' : bs.slice().reverse().map(subRow).join('')); };
    return `<section class="road"><div class="road-head"><h2>La strada delle versioni</h2><span class="label">${pub.length} pubblicate · ${live.length} in lavorazione${betas.length ? ` (${betas.length} beta)` : ''} · ${plan.length} in programma o in attesa</span></div>
        ${stops ? `<div class="road-line">${stops}</div>` : '<div class="label">Ancora nessuna versione.</div>'}</section>
      <div class="versions-grid ${st.vopen ? 'vopen' : ''}">${st.vopen ? '<button class="btn vback" data-vback>‹ Tutte le versioni</button>' : ''}
        <div class="vlist">
          ${live.length ? `<div class="vgroup" style="display:flex;align-items:center">In lavorazione${betas.length ? `<span style="flex:1"></span><button type="button" class="btoggle" data-togglebeta>${st.hideBeta ? 'Mostra beta' : 'Nascondi beta'}</button>` : ''}</div>${live.map(withBetas).join('')}` : ''}
          ${plan.length ? `<div class="vgroup">In programma e in attesa <span class="hint-r">${plan.some((v) => !v.number) ? 'in ordine di numero · le idee si trascinano' : 'in ordine di numero'}</span></div>${plan.map(withBetas).join('')}` : ''}
          ${orphan.length && !st.hideBeta ? `<div class="vgroup">Beta</div>${orphan.slice().reverse().map(row).join('')}` : ''}
          ${pub.length ? `<div class="vgroup">Pubblicate</div>${pub.slice().reverse().map(row).join('')}` : ''}
        </div>
        ${selV ? (st.editVersion ? versionEdit(selV) : versionDetail(selV)) : '<div class="vdetail label">Nessuna versione</div>'}
      </div>`;
  }
  function versionDetail(v) {
    const beta = isBetaN(v.number); // IMPR-070
    const byCode = (a, b) => b.type.localeCompare(a.type) || a.code.localeCompare(b.code, 'it', { numeric: true });
    const linked = v.number ? D.items.filter((x) => inVersionOrBetas(x, v.number)).sort(byCode) : [];
    const found = v.number ? D.items.filter((x) => x.type === 'bug' && x.found_in === v.number && !inVersion(x, v.number)) : [];
    const isPub = v.status === 'Pubblicata' || v.status === 'Beta';
    const myBetas = v.number && !beta ? D.versions.filter((b) => isBetaN(b.number) && baseOf(b.number) === v.number).sort((a, b) => cmpVer(b.number, a.number)) : [];
    const others = beta && !isPub ? D.items.filter((x) => inVersion(x, baseOf(v.number))).sort(byCode) : [];
    const where = (x) => (!beta && isBetaN(x.done_in || x.version) ? ` · ${x.done_in ? (x.type === 'bug' ? 'risolto' : 'fatto') : 'previsto'} in ${vlabel(x.done_in || x.version)}` : '');
    const betaPill = beta ? (v.status === 'Beta' ? pill('Beta') : `<span class="pill" style="--c:var(--s-live)">Beta in prova</span><span class="chip">Solo sviluppatori</span>`) : '';
    return `<div class="vdetail">
      <div class="label">${v.number ? 'Versione ' + esc(vlabel(v.number)) + (beta ? ` · dentro la ${esc(baseOf(v.number))}` : '') : 'Idea senza numero'}</div>
      <h2>${esc(v.title || v.summary || vlabel(v.number))}</h2>
      <div class="vmeta">${beta ? betaPill : pill(v.status)}${v.date ? `<span class="chip">${isPub ? 'Pubblicata il' : 'Data'} ${fdate(v.date)}</span>` : ''}${v.start_date ? `<span class="chip">Inizio ${fdate(v.start_date)}</span>` : ''}${!isPub && v.due_date ? `<span class="chip ${v.due_date < new Date().toISOString().slice(0, 10) ? 'chip-late' : ''}">Uscita prevista ${fdate(v.due_date)}</span>` : ''}
        <span style="flex:1"></span><button class="btn small" data-editversion>Modifica</button>${!isPub ? `<button class="btn small primary" data-modal="publish">${beta ? 'Pubblica beta…' : 'Pubblica versione…'}</button>` : ''}</div>
      ${v.summary && v.title ? `<div class="summary">${esc(v.summary)}</div>` : ''}
      ${v.needs ? `<div class="box warn"><div class="grow"><div style="font-weight:600;margin-bottom:2px">Cosa serve da Alessio</div><div style="color:var(--text-2)">${esc(v.needs)}</div></div></div>` : ''}
      ${v.script_name || isPub ? `<div class="box"><div class="grow"><div style="font-weight:600">Script Supabase</div><div class="label">${v.script_name ? `<span class="mono">${esc(v.script_name)}</span>` : 'Nessuno script per questa versione'}</div></div>${v.script_name ? `<button class="btn small ${v.script_done ? 'ok' : ''}" data-scriptdone="${v.script_done ? 0 : 1}">${v.script_done ? '✓ Eseguito' : 'Segna come eseguito'}</button>` : ''}</div>` : ''}
      ${!isPub && v.number ? loadHtml(v) : ''}
      ${!isPub && v.number ? planHtml(v) : ''}
      ${myBetas.length ? `<div class="betas-box"><div class="bh"><span class="grow">${myBetas.length === 1 ? 'La beta' : `Le ${myBetas.length} beta`} di questa versione</span>${v.status === 'Pubblicata' ? '<span class="label">nascoste dalla strada</span>' : ''}</div>
        ${myBetas.map((b) => { const cs = D.items.filter((x) => inVersion(x, b.number)).map((x) => x.code); return `<div class="br" data-selv="${esc(b.vid)}"><span class="n">${esc(vlabel(b.number))}</span><span class="tt">${esc(b.title || b.summary || '')}${cs.length ? ' · ' + esc(cs.join(', ')) : ''}</span><span class="dd">${b.status === 'Beta' ? (b.date ? fdate(b.date) : '') : 'in prova'}</span></div>`; }).join('')}</div>` : ''}
      ${linked.length ? `<div class="section-title" style="margin-top:4px">Migliorie e bug ${beta ? 'della beta' : 'della versione'}</div><div class="linked">
        ${linked.map((x) => `<div class="li" data-open="${esc(x.code)}"><span class="code">${esc(x.code)}</span><span class="tt clamp1">${esc(ttl(x) + where(x))}</span>${!isPub ? sizePill(x.size) : ''}${colPill(x.type, x.status)}</div>`).join('')}</div>` : ''}
      ${beta && !isPub ? `<div class="hint2" style="margin:-2px 0 14px">Pubblicando la beta: migliorie e bug vanno avanti come in una versione, segnati «fatto in ${esc(vlabel(v.number))}». Quando esce la ${esc(baseOf(v.number))} compaiono anche nelle sue note.</div>` : ''}
      ${others.length ? `<div class="section-title">Le altre schede della ${esc(baseOf(v.number))}</div><div class="linked">${others.map((x) => `<div class="li" data-open="${esc(x.code)}"><span class="code">${esc(x.code)}</span><span class="tt clamp1">${esc(ttl(x))}</span>${colPill(x.type, x.status)}</div>`).join('')}</div>` : ''}
      ${found.length ? `<div class="section-title">Bug trovati in questa versione</div><div class="linked">${found.map((x) => `<div class="li" data-open="${esc(x.code)}"><span class="code">${esc(x.code)}</span><span class="tt clamp1">${esc(x.title || x.text)}</span>${colPill(x.type, x.status)}</div>`).join('')}</div>` : ''}
      ${v.number && (linked.length || v.user_notes) ? notesHtml(v) : ''}
      ${v.details_md ? `<div class="section-title">Dettagli e decisioni</div><div class="md">${md(v.details_md)}</div>` : ''}
      <div class="section-title">Storico</div>${historyHtml(v.vid)}
    </div>`;
  }
  // IMPR-053 + IMPR-047: carico della versione e avvisi (in ritardo, troppo carica, in lavorazione da troppo)
  function loadHtml(v) {
    const h = (D.health || {})[v.vid]; if (!h) return '';
    const span = spanHtml(v.start_date, v.due_date); // IMPR-061
    const pct = Math.min(100, Math.round((h.points / h.limit) * 100));
    const pctPlan = h.planned ? Math.min(100, Math.round((h.planned.points / h.limit) * 100)) : 0;
    const over = h.points > h.limit;
    return `<div class="load ${over ? 'over' : ''}"><div class="load-head"><b>Carico</b><span>${h.points} ${h.points === 1 ? 'punto' : 'punti'} su ${h.limit}</span>${h.planned ? `<small>con il piano: ${h.planned.points} su ${h.limit}</small>` : ''}${h.unsized ? `<small>${h.unsized} ${h.unsized === 1 ? 'scheda senza dimensione, contata' : 'schede senza dimensione, contate'} come ${h.unsized === 1 ? 'media' : 'medie'}</small>` : ''}</div>
      <div class="load-bar">${h.planned ? `<em style="width:${pctPlan}%"></em>` : ''}<span style="width:${pct}%"></span>${over ? `<i style="left:${Math.round((h.limit / h.points) * 100)}%" title="Limite"></i>` : ''}</div>${span}</div>
      ${h.alerts.map((a) => `<div class="box warn valert"><span class="va-ico">${a.kind === 'ritardo' ? I.clock : a.kind === 'carico' ? I.scale : I.pause}</span><div class="grow">${esc(a.text)}</div></div>`).join('')}`;
  }
  // IMPR-048: note di rilascio tecniche e per gli utenti
  function notesHtml(v) {
    const tab = st.notesTab === 'users' ? 'users' : 'tech';
    const seg = `<div class="seg notes-seg"><button data-notestab="tech" class="${tab === 'tech' ? 'on' : ''}">Tecniche</button><button data-notestab="users" class="${tab === 'users' ? 'on' : ''}">Per gli utenti</button></div>`;
    if (tab === 'tech') return `<div class="section-title">Note di rilascio ${seg}<span style="flex:1"></span>${D.releaseNotes[v.vid] ? `<button class="btn small" data-copynotes="${esc(v.vid)}">Copia</button>` : ''}</div>${D.releaseNotes[v.vid] ? `<pre class="notes">${esc(D.releaseNotes[v.vid])}</pre>` : '<div class="label">Nessuna miglioria o bug collegati.</div>'}`;
    if (st.editUserNotes === v.vid) return `<div class="section-title">Note di rilascio ${seg}</div><form data-form="userNotes" class="unotes-form"><textarea class="textarea autosize" name="text" autofocus placeholder="Una novità per riga. Es. Ora puoi vedere le statistiche dei bug.">${esc(v.user_notes || '')}</textarea><div class="form-foot"><span style="flex:1"></span><button type="button" class="btn small" data-editunotes="">Annulla</button><button class="btn small primary" type="submit">Salva</button></div></form>`;
    return `<div class="section-title">Note di rilascio ${seg}<span style="flex:1"></span>${v.user_notes ? `<button class="btn small ghost" data-editunotes="${esc(v.vid)}">Modifica</button><button class="btn small" data-copyunotes="${esc(v.vid)}">Copia</button>` : ''}</div>
      ${v.user_notes ? `<pre class="notes unotes">${esc(v.user_notes)}</pre><small class="label">Per chi usa l'app: niente codici né parole tecniche.</small>`
        : `<div class="unotes-empty"><span class="label">${v.status === 'Pubblicata' ? 'Non ci sono ancora: chiedile a Claude.' : 'Le scrive Claude quando pubblica la versione.'}</span><button class="btn small" data-editunotes="${esc(v.vid)}">Scrivile tu…</button></div>`}`;
  }
  // IMPR-045: piano della versione, scelto da Alessio e preparato da Claude
  function planHtml(v) {
    const t = (code) => { const x = item(code); return x ? esc(ttl(x)) : ''; };
    const li = (code, extra = '') => `<div class="li" ${item(code) ? `data-open="${esc(code)}"` : ''}><span class="code">${esc(code)}</span><span class="tt clamp1">${t(code)}</span>${extra}</div>`;
    const pl = v.plan, rq = v.plan_request;
    if (rq) {
      return `<div class="plan-box wait"><div class="plan-head"><span class="plan-ico">⏳</span><div class="grow"><b>Piano chiesto a Claude</b><small>Scrivi a Claude: <i>«prepara il piano della ${esc(v.number)}»</i>. Quando lo scrive, compare qui.</small></div><button class="btn small ghost" data-dropplan>Annulla</button></div>
        <div class="linked">${rq.codes.map((c) => li(c)).join('')}</div></div>`;
    }
    if (pl && !pl.applied) {
      return `<div class="plan-box ready"><div class="plan-head"><span class="plan-ico">✦</span><div class="grow"><b>Il piano di Claude</b><small>${esc(pl.who)} · ${ftime(pl.at)}</small></div></div>
        ${pl.note ? `<p class="plan-note">${esc(pl.note)}</p>` : ''}
        <div class="plan-k">In quest'ordine</div><ol class="plan-steps">${pl.order.map((r) => `<li data-open="${esc(r.code)}"><span class="code">${esc(r.code)}</span><span class="pt"><b class="clamp2">${t(r.code)}</b>${r.why ? `<small>${esc(r.why)}</small>` : ''}</span></li>`).join('')}</ol>
        ${pl.postpone.length ? `<div class="plan-k">Da rimandare</div><div class="linked">${pl.postpone.map((r) => li(r.code, `<span class="chip">→ ${esc(r.to || 'senza versione')}</span>`)).join('')}</div>${pl.postpone.some((r) => r.why) ? `<ul class="plan-why">${pl.postpone.filter((r) => r.why).map((r) => `<li><b>${esc(r.code)}</b> ${esc(r.why)}</li>`).join('')}</ul>` : ''}` : ''}
        <div class="plan-foot"><button class="btn small ghost" data-dropplan>Scarta</button><button class="btn small" data-modal="plan">Rifai la scelta…</button><span style="flex:1"></span><button class="btn small primary" data-applyplan>Accetta il piano</button></div>
        <small class="label">Accettando, le schede si spostano e il piano va nei dettagli.</small></div>`;
    }
    return `<div class="plan-box"><div class="plan-head"><span class="plan-ico">✦</span><div class="grow"><b>Piano della versione</b><small>${pl && pl.applied ? `Piano accettato il ${fdate(pl.applied.slice(0, 10))}: è nei dettagli qui sotto.` : 'Scegli cosa fare: Claude propone l\'ordine.'}</small></div><button class="btn small" data-modal="plan">${pl && pl.applied ? 'Nuovo piano…' : 'Prepara il piano…'}</button></div></div>`;
  }
  function versionEdit(v) {
    return `<form class="vdetail vform" data-form="version">
      <div class="label">Modifica ${esc(v.number || v.title)}</div>
      <div class="fields" style="margin-top:12px">
        <span class="k">Numero</span><input class="input" name="number" value="${esc(v.number || '')}" placeholder="Es. 1.0.0 (vuoto per un'idea)">
        <span class="k">Titolo</span><input class="input" name="title" value="${esc(v.title || '')}">
        <span class="k">Stato</span><select class="select" name="status">${VERSION_STATUSES.map((s) => `<option ${s === v.status ? 'selected' : ''}>${s}</option>`).join('')}</select>
        <span class="k">Data</span><input class="input" type="date" name="date" value="${esc(/^\d{4}-\d{2}-\d{2}$/.test(v.date || '') ? v.date : '')}" style="width:200px">
        <span class="k">Sintesi</span><input class="input" name="summary" value="${esc(v.summary || '')}">
        <span class="k">Inizio sviluppo</span><input class="input" type="date" name="start_date" value="${esc(v.start_date || '')}" style="width:200px">
        ${v.status !== 'Pubblicata' ? `<span class="k">Uscita prevista</span><div style="display:flex;gap:10px;align-items:center"><input class="input" type="date" name="due_date" value="${esc(v.due_date || '')}" style="width:200px"><small class="label">Se passa e la versione non è pubblicata, Overall te lo dice</small></div>` : ''}
        <span class="k">Script Supabase</span><div style="display:flex;gap:10px;align-items:center"><input class="input" name="script_name" value="${esc(v.script_name || '')}" placeholder="Nessuno"><label class="label" style="white-space:nowrap"><input type="checkbox" name="script_done" ${v.script_done ? 'checked' : ''}> eseguito</label></div>
        <span class="k">Cosa serve da Alessio</span><textarea class="textarea" name="needs" style="min-height:60px">${esc(v.needs || '')}</textarea>
      </div>
      <div class="section-title">Dettagli e decisioni (Markdown)</div>
      <textarea class="textarea mono" name="details_md" style="min-height:260px">${esc(v.details_md || '')}</textarea>
      <div class="form-foot"><button type="button" class="btn small ghost danger" data-delversion>Elimina versione</button><span style="flex:1"></span><button type="button" class="btn" data-canceledit>Annulla</button><button type="submit" class="btn primary">Salva</button></div>
    </form>`;
  }

  // ------------------------------------------------------------ test
  function testsPage() {
    const T = D.tests;
    const round = D.rounds[D.rounds.length - 1] || { n: 1, version: null, started: null };
    const cnt = (r) => T.filter((t) => t.result === r).length;
    const areas = [...new Set(T.map((t) => t.area))];
    const areaCount = (a) => T.filter((t) => t.area === a).length;
    const q = st.q.toLowerCase();
    const rows = T.filter((t) => (!st.testArea || t.area === st.testArea) && (!st.testResult || t.result === st.testResult) && (!q || [t.code, t.steps, t.expected, t.area, t.notes].some((v) => (v || '').toLowerCase().includes(q))));
    const done = T.length - cnt('Da fare');
    const seg = (r, c) => `<span style="width:${T.length ? (cnt(r) / T.length) * 100 : 0}%;background:var(${c})"></span>`;
    return `${verifyTabs()}<div class="v-intro" style="max-width:none"><b>Le prove fisse dell'app</b><small>Da rifare a ogni giro: segna OK, Bug o Saltato.</small></div><div class="counters">
        ${OUTCOMES.map(([r, c]) => `<div class="counter ${st.testResult === r ? 'on' : ''}" data-tres="${r}" style="--c:var(${c})"><div class="lbl">${r === 'Saltato' ? 'Saltati' : r}</div><div class="val">${cnt(r)}</div></div>`).join('')}
        <div class="round"><div class="row"><b>Giro ${round.n}</b>${round.version ? `<span class="chip">${esc(P().name)} ${esc(round.version)}</span>` : ''}<button class="btn small" data-modal="newRound">Nuovo giro di test…</button></div>
          <div class="bar">${seg('OK', '--s-ok')}${seg('Bug', '--s-bug')}${seg('Saltato', '--s-skip')}</div>
          <div class="label">${round.started ? 'Iniziato il ' + fdate(round.started) + ' · ' : ''}${done} di ${T.length} provati${D.rounds.length > 1 ? ` · <button class="linkbtn" data-modal="rounds">giri passati (${D.rounds.length - 1})</button>` : ''}</div></div>
      </div>
      <div class="toolbar"><div class="area-chips"><button data-tarea="" class="${!st.testArea ? 'on' : ''}">Tutte le aree<span class="n">${T.length}</span></button>
        ${areas.map((a) => `<button data-tarea="${esc(a)}" class="${st.testArea === a ? 'on' : ''}">${esc(a)}<span class="n">${areaCount(a)}</span></button>`).join('')}</div></div>
      <div class="table-wrap"><table><thead><tr><th style="width:68px">Codice</th><th style="width:130px">Area</th><th>Cosa fare</th><th>Risultato atteso</th><th style="width:226px">Esito</th><th style="width:170px">Note e bug</th></tr></thead><tbody>
        ${rows.map((t) => `<tr><td><span class="code">${esc(t.code)}</span></td><td class="muted">${esc(t.area)}</td><td>${esc(t.steps)}</td><td style="color:var(--text-2)">${esc(t.expected)}</td>
          <td><div class="outcome">${OUTCOMES.map(([r, c, cls]) => `<button class="${t.result === r ? 'on ' + cls : ''}" style="--c:var(${c})" data-res="${r}" data-t="${esc(t.code)}">${r}</button>`).join('')}</div></td>
          <td>${t.bug ? `<button class="linkbtn code" data-open="${esc(t.bug)}">${esc(t.bug)}</button> ` : ''}${st.noteFor === t.code
            ? `<textarea class="textarea note-input" data-note="${esc(t.code)}" style="min-height:54px">${esc(t.notes || '')}</textarea>`
            : `${t.notes ? `<div class="muted clamp2 note-text" data-notefor="${esc(t.code)}">${esc(t.notes)}</div>` : ''}<button class="linkbtn" data-notefor="${esc(t.code)}">${t.notes ? 'Modifica nota' : '+ Nota'}</button>${!t.bug ? ` · <button class="linkbtn" data-tbug="${esc(t.code)}">${t.result === 'Bug' ? '<b>Crea bug</b>' : 'Crea bug'}</button>` : ''}`}</td></tr>`).join('') || '<tr><td colspan="6" class="label" style="text-align:center;padding:24px">Nessun test</td></tr>'}
      </tbody></table></div>`;
  }

  // ------------------------------------------------------------ regole
  function rulesGroup() {
    const edit = (r) => `<form class="rule editing" data-form="rule" data-id="${r ? r.id : ''}"><input class="input" name="rule" value="${esc(r ? r.rule : '')}" placeholder="Nome della regola"><textarea class="textarea" name="how" placeholder="Come funziona">${esc(r ? r.how : '')}</textarea>
      <div class="form-foot">${r ? `<button type="button" class="btn small ghost danger" data-delrule="${r.id}">Elimina</button>` : ''}<span style="flex:1"></span><button type="button" class="btn small" data-canceledit>Annulla</button><button class="btn small primary" type="submit">Salva</button></div></form>`;
    // IMPR-038: le regole stanno nelle Impostazioni progetto (si impostano una volta, non serve vederle sempre nel menu)
    return `<div class="group rules-group" id="rules"><h3>Regole di lavoro <span class="h3-count">${D.rules.length}</span></h3>
      <div class="rules-note"><b>Claude le legge</b> prima di lavorare su ${esc(P().name)}.</div>
      <div class="rules">${D.rules.map((r) => (st.editRule === r.id ? edit(r) : `<div class="rule"><h3>${esc(r.rule)}<button class="btn small ghost" data-editrule="${r.id}">Modifica</button></h3><p>${esc(r.how)}</p></div>`)).join('')}
        ${st.editRule === 'new' ? edit(null) : `<div class="rule add-rule" data-newrule>+ Nuova regola</div>`}</div></div>`;
  }

  // ------------------------------------------------------------ progetti
  /* IMPR-063: Dashboard — un riassunto per progetto (come «Tutti i progetti», ma con quello che conta adesso):
     in cima i numeri di tutti i progetti, poi per ognuno la prossima versione con l'avanzamento, i numeri e cosa serve da te. */
  // ------------------------------------------------------------ IMPR-061: firme di Overall
  // la puntina di oggi: lo stesso segno arancione per «adesso» in tutta l'app
  const PIN = (cls = '') => `<svg class="pin ${cls}" viewBox="0 0 12 16" width="11" height="15" aria-hidden="true"><path d="M6 15V8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="6" cy="5" r="4.2" fill="currentColor"/></svg>`;
  const projColor = (pid) => `var(${COLOR_VAR[(D.projects.find((x) => x.id === pid) || {}).color] || '--s-todo'})`;
  // il polso: schede fatte negli ultimi 14 giorni, una linea piccola col colore del progetto
  function pulseSvg(pid, w = 96, h = 26) {
    const a = (D.pulse || {})[pid]; if (!a) return '';
    const mx = Math.max(3, ...a), n = a.reduce((x, y) => x + y, 0);
    const X = (i) => (2 + (i * (w - 5)) / (a.length - 1)).toFixed(1), Y = (v) => (h - 3 - (v * (h - 7)) / mx).toFixed(1);
    const d = a.map((v, i) => `${i ? 'L' : 'M'}${X(i)} ${Y(v)}`).join(' ');
    return `<span class="pulse" style="--pc:${projColor(pid)}" title="${n} ${n === 1 ? 'scheda fatta' : 'schede fatte'} negli ultimi 14 giorni"><svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><path d="${d}"/><circle cx="${X(a.length - 1)}" cy="${Y(a.at(-1))}" r="2.4"/></svg></span>`;
  }
  // il conto alla rovescia: i giorni che mancano all'uscita prevista; si svuota avvicinandosi, rosso se in ritardo
  function countdown(due, start, big = false) {
    if (!due) return '';
    const t = isoDay(new Date()), left = dayDiff(t, due);
    const total = start && start < due ? Math.max(1, dayDiff(start, due)) : 30;
    const frac = left < 0 ? 1 : Math.max(0.04, Math.min(1, left / total));
    const cls = left < 0 ? 'late' : left <= 3 ? 'soon' : '';
    const r = big ? 20 : 15, sw = big ? 3.5 : 3, S = (r + sw) * 2, C = 2 * Math.PI * r;
    const num = left < 0 ? -left : left, sub = left < 0 ? 'ritardo' : left === 0 ? 'oggi' : left === 1 ? 'giorno' : 'giorni';
    const tip = left < 0 ? `In ritardo di ${num} ${num === 1 ? 'giorno' : 'giorni'}` : left === 0 ? 'Esce oggi' : `Esce tra ${num} ${num === 1 ? 'giorno' : 'giorni'}, il ${fdate(due)}`;
    return `<span class="cdown-w ${cls}" title="${tip}"><span class="cdown ${cls} ${big ? 'big' : ''}"><svg width="${S}" height="${S}" viewBox="0 0 ${S} ${S}" aria-hidden="true"><circle class="trk" cx="${S / 2}" cy="${S / 2}" r="${r}" stroke-width="${sw}"/><circle class="val" cx="${S / 2}" cy="${S / 2}" r="${r}" stroke-width="${sw}" stroke-dasharray="${(C * frac).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 ${S / 2} ${S / 2})"/></svg><span class="cd-in">${left === 0 ? PIN() : `<b>${num}</b>`}${big ? `<small>${sub}</small>` : ''}</span></span>${big ? '' : `<small class="cd-sub">${left < 0 ? 'in ritardo' : sub}</small>`}</span>`;
  }
  // inizio → uscita, con la puntina di oggi
  function spanHtml(start, due) {
    if (!start || !due || start >= due) return '';
    const t = isoDay(new Date()), tot = dayDiff(start, due), at = dayDiff(start, t);
    const pct = Math.max(0, Math.min(100, (at / tot) * 100));
    const where = at < 0 ? `inizia tra ${-at} ${-at === 1 ? 'giorno' : 'giorni'}` : at > tot ? 'uscita passata' : `giorno ${at + 1} di ${tot + 1}`;
    return `<div class="vspan"><span class="label">${fdate(start)}</span><div class="vspan-bar"><span style="width:${pct}%"></span>${at >= 0 && at <= tot ? `<i style="left:${pct}%">${PIN()}</i>` : ''}</div><span class="label">${fdate(due)}</span><small class="label">${where}</small></div>`;
  }
  // l'orbita: la lunetta del logo gira mentre Overall lavora
  const ORBIT = '<span class="orbit" aria-hidden="true"><span class="moon"></span></span>';
  let busyN = 0;
  const busy = (on) => { busyN = Math.max(0, busyN + (on ? 1 : -1)); document.body.classList.toggle('busy', busyN > 0); };

  // ------------------------------------------------------------ IMPR-075: Calendario delle versioni
  const MESI_LUNGHI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
  const isoDay = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  // IMPR-077: icone delle voci del Calendario
  const EV_ICO = {
    task: (done) => `<svg class="ev-ico" viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><rect x="1.5" y="1.5" width="13" height="13" rx="3.5" fill="${done ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.6"/>${done ? '<path d="M4.5 8.2l2.3 2.3 4.7-5" fill="none" stroke="var(--bg-elev)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' : ''}</svg>`,
    scadenza: () => '<svg class="ev-ico" viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M3.5 14.5V2M3.5 2.5h8.5l-2 3 2 3H3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/></svg>',
    nota: () => '<svg class="ev-ico" viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M3 2.5h7l3 3v8H3z M10 2.5v3h3 M5.5 8.5h5 M5.5 11h3.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"/></svg>',
  };
  const EV_NAME = { task: 'Task', scadenza: 'Scadenza', nota: 'Nota' };
  const MAX_IN_DAY = 3; // nel Mese: oltre si scrive «+N altre» e si apre la Settimana
  function calendarPage() {
    const todayIso = isoDay(new Date());
    const ym = st.calMonth || todayIso.slice(0, 7);
    const [y, m] = ym.split('-').map(Number);
    const all = D.calendar || [];
    const projs = D.projects;
    if (st.calProj && st.calProj !== '_me' && !projs.some((p) => p.id === st.calProj)) st.calProj = '';
    const list = all.filter((v) => !st.calProj || v.project === st.calProj);
    const evs = (D.events || []).filter((e) => !st.calProj || (st.calProj === '_me' ? !e.project : e.project === st.calProj));
    const week = st.calView === 'week';
    // giorni da mostrare: il mese (da lunedì) o una settimana
    let days = [];
    if (week) {
      const w0 = st.calWeek || (() => { const d = new Date(); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return isoDay(d); })();
      for (let i = 0; i < 7; i++) { const [yy, mm, dd] = w0.split('-').map(Number); days.push(new Date(yy, mm - 1, dd + i)); }
    } else {
      const first = new Date(y, m - 1, 1);
      const start = new Date(y, m - 1, 1 - ((first.getDay() + 6) % 7));
      for (let i = 0; i < 42; i++) { const d = new Date(start); d.setDate(start.getDate() + i); days.push(d); }
      while (days.length > 35 && days[days.length - 7].getMonth() !== m - 1) days.splice(-7);
    }
    const pc = (v) => (v.project ? projColor(v.project) : 'var(--text-3)');
    const tip = (v) => `${v.projectName} ${v.number}${v.title ? ' · ' + v.title : ''}\n`
      + (v.published ? `Pubblicata il ${fdate(v.day)}` : `${v.status} · esce il ${fdate(v.day)}${v.late ? ' · in ritardo' : ''}`)
      + (v.start ? `\nSviluppo dal ${fdate(v.start)} al ${fdate(v.day)}` : '')
      + `\n${v.done} di ${v.cards} ${v.cards === 1 ? 'scheda fatta' : 'schede fatte'}${v.published ? '' : ` · ${v.points} su ${v.limit} punti`}`;
    const key = (v) => `${esc(v.project)}|${esc(v.vid)}`;
    const chip = (v) => `<button class="cal-v ${v.published ? 'pub' : ''} ${v.late ? 'late' : ''}" style="--pc:${pc(v)}" data-dver="${esc(v.project)}" data-vid="${esc(v.vid)}" title="${esc(tip(v))}" ${v.published ? '' : `draggable="true" data-calv="${key(v)}"`}><span>${esc(vlabel(v.number))}${week && v.title ? ` <em>${esc(v.title)}</em>` : ''}</span></button>`;
    // una voce: task (con la spunta), scadenza (arancione negli ultimi 3 giorni, rossa se passata), nota
    const evChip = (e) => {
      const left = dayDiff(todayIso, e.day);
      const warn = e.kind === 'scadenza' ? (left < 0 ? 'late' : left <= 3 ? 'soon' : '') : '';
      const pn = e.project ? (D.projects.find((x) => x.id === e.project) || {}).name : 'Personale';
      const t = `${EV_NAME[e.kind]} · ${pn}${e.version ? ' ' + e.version : ''}\n${e.title}${e.notes ? '\n' + e.notes : ''}`;
      return `<div class="cal-ev ev-${e.kind} ${e.done ? 'done' : ''} ${warn}" style="--pc:${pc(e)}" draggable="true" data-calev="${e.id}" title="${esc(t)}">${e.kind === 'task' ? `<button class="ev-check" data-evdone="${e.id}" aria-label="${e.done ? 'Segna da fare' : 'Segna fatto'}">${EV_ICO.task(e.done)}</button>` : EV_ICO[e.kind]()}<button class="ev-t" data-evopen="${e.id}">${esc(e.title)}</button></div>`;
    };
    const weekHtml = (wk) => {
      const w0 = isoDay(wk[0]), w6 = isoDay(wk[6]);
      const segs = list.filter((v) => v.start && v.start <= w6 && v.day >= w0).map((v) => ({
        v, a: v.start < w0 ? 0 : wk.findIndex((d) => isoDay(d) === v.start), b: v.day > w6 ? 6 : wk.findIndex((d) => isoDay(d) === v.day), head: v.start >= w0, tail: v.day <= w6,
      })).sort((p, q) => p.a - q.a || (q.b - q.a) - (p.b - p.a));
      const lanes = [];
      for (const g of segs) { let l = lanes.findIndex((end) => end < g.a); if (l < 0) { l = lanes.length; lanes.push(-1); } lanes[l] = g.b; g.lane = l; }
      const bg = wk.map((d) => `<div class="cal-day ${!week && d.getMonth() !== m - 1 ? 'out' : ''} ${isoDay(d) === todayIso ? 'is-today' : ''}"></div>`).join('');
      const nums = wk.map((d, i) => `<span class="cal-n ${isoDay(d) === todayIso ? 'is-today' : ''} ${!week && d.getMonth() !== m - 1 ? 'is-out' : ''}" style="grid-column:${i + 1};grid-row:1">${isoDay(d) === todayIso ? PIN() : ''}${week ? `<small>${['lun', 'mar', 'mer', 'gio', 'ven', 'sab', 'dom'][i]}</small> ` : ''}${d.getDate()}</span>`).join('');
      const barHtml = segs.map((g) => {
        const v = g.v;
        return `<button class="cal-bar ${v.published ? 'pub' : ''} ${v.late ? 'late' : ''} ${g.head ? 'head' : ''} ${g.tail ? 'tail' : ''}" style="--pc:${pc(v)};grid-column:${g.a + 1} / ${g.b + 2};grid-row:${g.lane + 2}" data-dver="${esc(v.project)}" data-vid="${esc(v.vid)}" title="${esc(tip(v))}" ${v.published ? '' : `draggable="true" data-calbar="${key(v)}"`}><span>${esc(vlabel(v.number))}${v.title ? ` <em>${esc(v.title)}</em>` : ''}</span></button>`;
      }).join('');
      const cells = wk.map((d, i) => {
        const iso = isoDay(d);
        const items = [...list.filter((v) => v.day === iso).map(chip), ...evs.filter((e) => e.day === iso).map(evChip)];
        if (!items.length) return '';
        const shown = week ? items : items.slice(0, MAX_IN_DAY);
        const more = items.length - shown.length;
        return `<div class="cal-vs" style="grid-column:${i + 1};grid-row:${lanes.length + 2}">${shown.join('')}${more ? `<button class="cal-more" data-calweekof="${w0}">+${more} ${more === 1 ? 'altra' : 'altre'}</button>` : ''}</div>`;
      }).join('');
      return `<div class="cal-week ${week ? 'tall' : ''}" data-calweek="${w0}"><div class="cal-bg">${bg}</div>${nums}${barHtml}${cells}</div>`;
    };
    const weeks = [];
    for (let i = 0; i < days.length; i += 7) weeks.push(days.slice(i, i + 7));
    let title, prevA, nextA, todayA, isNow;
    if (week) {
      const a0 = days[0], a6 = days[6];
      title = a0.getMonth() === a6.getMonth() ? `${a0.getDate()}–${a6.getDate()} ${MESI_LUNGHI[a6.getMonth()]} ${a6.getFullYear()}` : `${a0.getDate()} ${MESI[a0.getMonth()]} – ${a6.getDate()} ${MESI[a6.getMonth()]} ${a6.getFullYear()}`;
      prevA = `data-calweekof="${addDays(isoDay(a0), -7)}"`; nextA = `data-calweekof="${addDays(isoDay(a0), 7)}"`; todayA = 'data-calweekof="oggi"';
      isNow = isoDay(a0) <= todayIso && todayIso <= isoDay(a6);
    } else {
      title = `${MESI_LUNGHI[m - 1][0].toUpperCase() + MESI_LUNGHI[m - 1].slice(1)} ${y}`;
      prevA = `data-calmonth="${isoDay(new Date(y, m - 2, 1)).slice(0, 7)}"`; nextA = `data-calmonth="${isoDay(new Date(y, m, 1)).slice(0, 7)}"`; todayA = `data-calmonth="${todayIso.slice(0, 7)}"`;
      isNow = ym === todayIso.slice(0, 7);
    }
    // filtro: un clic sul pallino cambia il colore del progetto
    const pdot = (p) => `<span class="cal-pdot" data-calcolor="${esc(p.id)}" title="Cambia il colore di ${esc(p.name)}" style="--pc:var(${COLOR_VAR[p.color] || '--s-todo'})"></span>`;
    const hasMine = (D.events || []).some((e) => !e.project);
    const filt = `<div class="seg cal-filter"><button data-calproj="" class="${!st.calProj ? 'on' : ''}">Tutti</button>${projs.map((p) => `<button data-calproj="${esc(p.id)}" class="${st.calProj === p.id ? 'on' : ''}">${pdot(p)}${esc(p.name)}</button>`).join('')}${hasMine ? `<button data-calproj="_me" class="${st.calProj === '_me' ? 'on' : ''}"><span class="cal-pdot" style="--pc:var(--text-3)"></span>Personali</button>` : ''}</div>`;
    const colorPop = st.calColorFor ? (() => { const p = D.projects.find((x) => x.id === st.calColorFor); return p ? `<div class="menu cal-colors"><div class="label">Colore di ${esc(p.name)}</div><div class="swatches">${Object.keys(COLOR_VAR).map((c) => `<button class="sw ${c === p.color ? 'on' : ''}" data-calsetcolor="${c}" style="background:var(${COLOR_VAR[c]})" title="${c}"></button>`).join('')}</div></div>` : ''; })() : '';
    const addMenu = st.calAddFor ? `<div class="menu cal-add" style="left:${st.calAddFor.x}px;top:${st.calAddFor.y}px"><div class="label">${esc(fdate(st.calAddFor.day))}</div>${['task', 'scadenza', 'nota'].map((k) => `<button data-calnew="${k}">${EV_ICO[k](false)}${EV_NAME[k]}</button>`).join('')}<hr><button data-calnew="versione">${I.road}Versione</button></div>` : '';
    return `<div class="cal-wrap">
      <div class="cal-head">
        <div class="cal-nav"><button class="btn small icon" ${prevA} aria-label="Prima">‹</button><h2>${esc(title)}</h2><button class="btn small icon" ${nextA} aria-label="Dopo">›</button><button class="btn small" ${todayA} ${isNow ? 'disabled' : ''}>Oggi</button></div>
        <div class="seg"><button data-calview="month" class="${!week ? 'on' : ''}">Mese</button><button data-calview="week" class="${week ? 'on' : ''}">Settimana</button></div>
        <span class="grow"></span>
        <div class="cal-filter-wrap">${filt}${colorPop}</div>
      </div>
      <div class="cal-grid"><div class="cal-wds">${['lun', 'mar', 'mer', 'gio', 'ven', 'sab', 'dom'].map((g) => `<div class="cal-wd">${g}</div>`).join('')}</div>${weeks.map(weekHtml).join('')}</div>
      <div class="cal-foot label">Clic su un giorno vuoto per aggiungere un task, una scadenza, una nota o una versione · trascina per cambiare giorno · clic sul pallino di un progetto per cambiarne il colore</div>
      ${addMenu}
    </div>`;
  }
  // il giorno sotto il puntatore: la colonna della settimana su cui si trova
  function calDayAt(e) {
    const wk = e.target.closest && e.target.closest('[data-calweek]');
    if (!wk) return null;
    const r = wk.getBoundingClientRect();
    const i = Math.max(0, Math.min(6, Math.floor(((e.clientX - r.left) / r.width) * 7)));
    const [yy, mm, dd] = wk.dataset.calweek.split('-').map(Number);
    return isoDay(new Date(yy, mm - 1, dd + i));
  }
  const addDays = (iso, n) => { const [yy, mm, dd] = iso.split('-').map(Number); return isoDay(new Date(yy, mm - 1, dd + n)); };
  const dayDiff = (a, b) => Math.round((Date.parse(b + 'T12:00') - Date.parse(a + 'T12:00')) / 86400000);
  // ------------------------------------------------------------ IMPR-076: la Dashboard con i grafici
  const DASH_TABS = [['panoramica', 'Panoramica'], ['bug', 'Bug'], ['versioni', 'Versioni'], ['progetti', 'Progetti']];
  const DASH_W = { // riquadri di ogni scheda, nell'ordine di partenza
    panoramica: ['numeri', 'tempi', 'incorso', 'bugaperti', 'uscite'],
    bug: ['numeribug', 'bugaperti', 'bugflusso', 'correzione'],
    versioni: ['numeriver', 'tempi', 'incorso', 'uscite', 'prossime'],
    progetti: ['schedeprogetti'],
  };
  const DASH_NAMES = { numeri: 'Numeri', numeribug: 'Numeri dei bug', numeriver: 'Numeri delle versioni', incorso: 'Versioni in corso', bugaperti: 'Bug aperti', uscite: 'Uscite nel tempo',
    bugflusso: 'Bug nuovi e corretti', tempi: 'Quando escono le versioni', correzione: 'Tempo di correzione', prossime: 'Prossime uscite', schedeprogetti: 'Progetti' };
  const dashLayout = () => { try { return JSON.parse(LS.get('overall.dashLayout', '{}')) || {}; } catch { return {}; } };
  const saveDashLayout = (l) => LS.set('overall.dashLayout', JSON.stringify(l));
  function dashWidgets(tab) {
    const l = dashLayout()[tab] || {}, base = DASH_W[tab];
    const order = [...(l.order || []).filter((k) => base.includes(k)), ...base.filter((k) => !(l.order || []).includes(k))];
    return { order, hidden: new Set((l.hidden || []).filter((k) => base.includes(k))) };
  }
  const sumA = (a) => a.reduce((x, y) => x + y, 0);
  const lastN = (a, n) => a.slice(-n);
  // linea piccola per i numeri in alto
  function sparkSvg(a, w = 120, h = 30, color = 'var(--text-3)') {
    if (!a.length) return '';
    const mx = Math.max(1, ...a), mn = Math.min(0, ...a);
    const X = (i) => (2 + (i * (w - 5)) / Math.max(1, a.length - 1)).toFixed(1), Y = (v) => (h - 3 - ((v - mn) * (h - 7)) / (mx - mn || 1)).toFixed(1);
    return `<svg class="spark" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><path d="${a.map((v, i) => `${i ? 'L' : 'M'}${X(i)} ${Y(v)}`).join(' ')}" style="stroke:${color}"/><circle cx="${X(a.length - 1)}" cy="${Y(a.at(-1))}" r="2.3" style="fill:${color}"/></svg>`;
  }
  // gruppi di giorni: 7 e 30 giorni giorno per giorno, 3 mesi settimana per settimana
  function dashBuckets(days, first) {
    const step = days > 31 ? 7 : 1, out = [];
    for (let i = Math.max(0, 90 - days); i < 90; i += step) out.push({ from: i, to: Math.min(90, i + step), label: fdate(addDays(first, i)).replace(/ \d{4}$/, '') });
    return out;
  }
  function dashboardPage() {
    const DD = D.dash || { projects: [], first: isoDay(new Date()) };
    const tab = DASH_TABS.some(([k]) => k === st.dashTab) ? st.dashTab : 'panoramica';
    const days = [7, 30, 90].includes(+st.dashDays) ? +st.dashDays : 30;
    if (st.dashProj && !DD.projects.some((p) => p.id === st.dashProj)) st.dashProj = '';
    const ps = DD.projects.filter((p) => !st.dashProj || p.id === st.dashProj);
    const per = (k) => (p) => lastN(p[k], days);
    const tot = (k, n = days) => ps.reduce((acc, p) => { lastN(p[k], n).forEach((v, i) => { acc[i] = (acc[i] || 0) + v; }); return acc; }, []);
    const pc = (p) => projColor(p.id);
    const allRunning = ps.flatMap((p) => p.running.map((v) => ({ ...v, p })));
    const bugOpen = (p) => sumA(Object.values(p.bugsOpen));
    const periodo = days === 7 ? 'negli ultimi 7 giorni' : days === 30 ? 'negli ultimi 30 giorni' : 'negli ultimi 3 mesi';
    const delta = (now, before, unit) => { const d = now - before; return d === 0 ? 'come la settimana prima' : `${d > 0 ? '+' : '−'}${Math.abs(d)} ${unit} rispetto alla settimana prima`; };
    const tile = (label, val, sub, extra = '', cls = '') => `<div class="dtile ${cls}"><span class="lbl">${label}</span><div class="dtile-row"><b>${val}</b>${extra}</div>${sub ? `<small>${sub}</small>` : ''}</div>`;
    // bug aperti giorno per giorno, ricostruiti all'indietro da oggi
    const openSeries = () => { const n = tot('bugNew', 90), f = tot('bugFixed', 90); const out = new Array(90); let cur = ps.reduce((x, p) => x + bugOpen(p), 0); for (let i = 89; i >= 0; i--) { out[i] = cur; cur = Math.max(0, cur - (n[i] || 0) + (f[i] || 0)); } return out.slice(-days); };
    const next = allRunning.filter((v) => v.due).sort((a, b) => a.due.localeCompare(b.due))[0];
    const late = allRunning.filter((v) => v.late);
    const W = {
      numeri: () => {
        const doneS = tot('done'), openS = openSeries();
        const doneWeek = sumA(tot('done', 7)), donePrev = sumA(tot('done', 14).slice(0, 7));
        return `<div class="dtiles">
          ${tile('Novità da testare', ps.reduce((x, p) => x + p.toVerify, 0), `${doneWeek} ${doneWeek === 1 ? 'scheda fatta' : 'schede fatte'} in 7 giorni (${doneWeek - donePrev >= 0 ? '+' : '−'}${Math.abs(doneWeek - donePrev)})`, sparkSvg(doneS, 110, 30, 'var(--s-closed)'), ps.some((p) => p.toVerify) ? 'accent' : '')}
          ${tile('Bug aperti', openS.at(-1) || 0, delta(openS.at(-1) || 0, openS.at(-8) ?? openS[0] ?? 0, 'bug'), sparkSvg(openS, 110, 30, 'var(--s-bug)'), ps.some((p) => p.bugsOpen.alta) ? 'warn' : '')}
          ${tile('Prossima uscita', next ? esc(fdate(next.due)) : '—', next ? `${esc(next.p.name)} ${esc(vlabel(next.number))}` : 'nessuna data prevista', next ? countdown(next.due, next.start) : '')}
          ${tile('In ritardo', late.length, late.length ? late.map((v) => `${esc(v.p.name)} ${esc(vlabel(v.number))}`).join(', ') : 'tutto nei tempi', '', late.length ? 'warn' : '')}
        </div>`;
      },
      numeribug: () => {
        const n = sumA(tot('bugNew')), f = sumA(tot('bugFixed')), openS = openSeries();
        const avgs = ps.filter((p) => p.fixAvg != null), avg = avgs.length ? sumA(avgs.map((p) => p.fixAvg)) / avgs.length : null;
        return `<div class="dtiles">
          ${tile('Bug aperti', openS.at(-1) || 0, delta(openS.at(-1) || 0, openS.at(-8) ?? openS[0] ?? 0, 'bug'), sparkSvg(openS, 110, 30, 'var(--s-bug)'))}
          ${tile('Bug nuovi', n, periodo, sparkSvg(tot('bugNew'), 110, 30, 'var(--s-scheduled)'))}
          ${tile('Bug corretti', f, periodo, sparkSvg(tot('bugFixed'), 110, 30, 'var(--s-closed)'))}
          ${tile('Tempo medio di correzione', avg == null ? '—' : `${Math.round(avg * 10) / 10} ${Math.round(avg * 10) / 10 === 1 ? 'giorno' : 'giorni'}`, 'da quando è segnalato a quando è corretto')}
        </div>`;
      },
      numeriver: () => {
        const pubs = ps.flatMap((p) => p.published).filter((v) => v.date >= addDays(DD.today, -(days - 1)));
        return `<div class="dtiles">
          ${tile('Prossima uscita', next ? esc(fdate(next.due)) : '—', next ? `${esc(next.p.name)} ${esc(vlabel(next.number))}` : 'nessuna data prevista', next ? countdown(next.due, next.start) : '')}
          ${tile('Versioni in corso', allRunning.length, `${allRunning.filter((v) => v.status === 'In lavorazione').length} in lavorazione`)}
          ${tile('Uscite', pubs.length, periodo)}
          ${tile('In ritardo', late.length, late.length ? late.map((v) => `${esc(v.p.name)} ${esc(vlabel(v.number))}`).join(', ') : 'tutto nei tempi', '', late.length ? 'warn' : '')}
        </div>`;
      },
      incorso: () => allRunning.length ? `<div class="dv-list">${allRunning.map((v) => {
        const pct = v.cards ? Math.round((v.done / v.cards) * 100) : 0, load = Math.min(100, Math.round((v.points / v.limit) * 100));
        return `<button class="dv-row" data-dver="${esc(v.p.id)}" data-vid="${esc(v.vid)}">
          <span class="dv-name"><i style="background:${pc(v.p)}"></i><b>${esc(v.p.name)} ${esc(vlabel(v.number))}</b><span class="clamp1">${esc(v.title || '')}</span></span>
          <span class="dv-bar" title="${v.done} di ${v.cards} schede fatte"><span style="width:${pct}%;background:${pc(v.p)}"></span></span>
          <span class="dv-num">${v.done}/${v.cards}</span>
          <span class="dv-load ${v.points > v.limit ? 'over' : ''}" title="Carico">${v.points} su ${v.limit} punti</span>
          ${v.due ? countdown(v.due, v.start) : '<span class="label">senza data</span>'}
        </button>`;
      }).join('')}</div>` : '<div class="dempty">Nessuna versione in corso</div>',
      bugaperti: () => {
        const mx = Math.max(1, ...ps.map(bugOpen));
        const PR = [['alta', '--s-bug', 'alta'], ['media', '--s-scheduled', 'media'], ['bassa', '--s-new', 'bassa'], ['nessuna', '--s-todo', 'senza priorità']];
        return `<div class="hb-list">${ps.map((p) => `<div class="hb-row"><span class="hb-name"><i style="background:${pc(p)}"></i>${esc(p.name)}</span>
          <span class="hb-bar">${PR.map(([k, c, l]) => (p.bugsOpen[k] ? `<span style="width:${(p.bugsOpen[k] / mx) * 100}%;background:var(${c})" title="${p.bugsOpen[k]} con priorità ${l}"></span>` : '')).join('')}</span>
          <b class="hb-n">${bugOpen(p)}</b></div>`).join('')}
          <div class="legend">${PR.map(([, c, l]) => `<span><i style="background:var(${c})"></i>${l}</span>`).join('')}</div></div>`;
      },
      uscite: () => {
        const bk = dashBuckets(days, DD.first);
        const col = bk.map((b) => ps.map((p) => ({ p, n: p.published.filter((v) => { const i = Math.round((Date.parse(v.date + 'T12:00') - Date.parse(DD.first + 'T12:00')) / 86400000); return i >= b.from && i < b.to; }).length })));
        const mx = Math.max(1, ...col.map((c) => sumA(c.map((x) => x.n))));
        return `<div class="vbars">${col.map((c, i) => `<div class="vb-col" title="${esc(bk[i].label)}: ${sumA(c.map((x) => x.n))} uscite"><div class="vb-stack">${c.filter((x) => x.n).map((x) => `<span style="height:${(x.n / mx) * 100}%;background:${pc(x.p)}"></span>`).join('')}</div><small>${i % Math.ceil(bk.length / 8) === 0 ? esc(bk[i].label) : ''}</small></div>`).join('')}</div>
          <div class="legend">${ps.map((p) => `<span><i style="background:${pc(p)}"></i>${esc(p.name)} · ${p.published.filter((v) => v.date >= addDays(DD.today, -(days - 1))).length}</span>`).join('')}</div>`;
      },
      bugflusso: () => {
        const bk = dashBuckets(days, DD.first), n = tot('bugNew', 90), f = tot('bugFixed', 90);
        const col = bk.map((b) => [sumA(n.slice(b.from, b.to)), sumA(f.slice(b.from, b.to))]);
        const mx = Math.max(1, ...col.flat());
        return `<div class="vbars pairs">${col.map(([a, c], i) => `<div class="vb-col" title="${esc(bk[i].label)}: ${a} nuovi, ${c} corretti"><div class="vb-pair"><span style="height:${(a / mx) * 100}%;background:var(--s-scheduled)"></span><span style="height:${(c / mx) * 100}%;background:var(--s-closed)"></span></div><small>${i % Math.ceil(bk.length / 8) === 0 ? esc(bk[i].label) : ''}</small></div>`).join('')}</div>
          <div class="legend"><span><i style="background:var(--s-scheduled)"></i>nuovi</span><span><i style="background:var(--s-closed)"></i>corretti</span></div>`;
      },
      correzione: () => {
        const xs = ps.filter((p) => p.fixAvg != null); const mx = Math.max(1, ...xs.map((p) => p.fixAvg));
        return xs.length ? `<div class="hb-list">${xs.map((p) => `<div class="hb-row"><span class="hb-name"><i style="background:${pc(p)}"></i>${esc(p.name)}</span><span class="hb-bar"><span style="width:${(p.fixAvg / mx) * 100}%;background:${pc(p)}"></span></span><b class="hb-n">${Math.round(p.fixAvg * 10) / 10} g</b></div>`).join('')}</div><p class="label">Giorni in media da quando un bug è segnalato a quando è corretto.</p>` : '<div class="dempty">Ancora nessun bug corretto da misurare</div>';
      },
      // IMPR-078: quando escono le versioni, una riga per progetto: barra dall'inizio all'uscita, puntina di oggi
      tempi: () => {
        const xs = ps.map((p) => ({ p, vs: p.running.filter((v) => v.due) })).filter((x) => x.vs.length);
        if (!xs.length) return '<div class="dempty">Nessuna versione con l\'uscita prevista: scrivila in Versioni e roadmap</div>';
        const from = addDays(DD.today, -7);
        const lastDue = xs.flatMap((x) => x.vs.map((v) => v.due)).sort().at(-1);
        const to = addDays(lastDue > addDays(DD.today, 21) ? lastDue : addDays(DD.today, 21), 4);
        const span = Math.max(1, dayDiff(from, to)), X = (d) => Math.max(0, Math.min(100, (dayDiff(from, d) / span) * 100));
        const ticks = []; for (let i = 0; i <= span; i += span > 60 ? 14 : 7) ticks.push(addDays(from, i));
        return `<div class="tl">
          <div class="tl-axis"><span class="tl-lbl"></span><div class="tl-track">${ticks.map((d) => `<small style="left:${X(d)}%">${esc(fdate(d).replace(/ \d{4}$/, ''))}</small>`).join('')}</div></div>
          ${xs.map(({ p, vs }) => `<div class="tl-row"><span class="tl-lbl"><i style="background:${pc(p)}"></i>${esc(p.name)}</span><div class="tl-track">
            <span class="tl-today" style="left:${X(DD.today)}%">${PIN()}</span>
            ${vs.map((v) => { const a = X(v.start && v.start < v.due ? v.start : v.due), b = X(v.due); return `<button class="tl-v ${v.late ? 'late' : ''} ${v.start ? '' : 'dot'}" style="left:${a}%;width:${Math.max(0, b - a)}%;--pc:${pc(p)}" data-dver="${esc(p.id)}" data-vid="${esc(v.vid)}" title="${esc(`${p.name} ${v.number}${v.title ? ' · ' + v.title : ''}\nesce il ${fdate(v.due)}${v.late ? ' · in ritardo' : ''}`)}"><span>${esc(vlabel(v.number))}</span></button>`; }).join('')}
          </div></div>`).join('')}
        </div>`;
      },
      prossime: () => {
        const xs = allRunning.filter((v) => v.due).sort((a, b) => a.due.localeCompare(b.due));
        return xs.length ? `<div class="dv-list">${xs.map((v) => `<button class="dv-row next" data-dver="${esc(v.p.id)}" data-vid="${esc(v.vid)}"><span class="dv-date">${esc(fdate(v.due))}</span><span class="dv-name"><i style="background:${pc(v.p)}"></i><b>${esc(v.p.name)} ${esc(vlabel(v.number))}</b><span class="clamp1">${esc(v.title || '')}</span></span>${countdown(v.due, v.start)}</button>`).join('')}</div>` : '<div class="dempty">Nessuna uscita con una data</div>';
      },
      schedeprogetti: () => `<div class="dpanels">${ps.map((p) => {
        const r = p.running[0], last = p.published.slice().sort((a, b) => b.date.localeCompare(a.date))[0];
        return `<section class="dpanel"><div class="dpanel-head" data-proj="${esc(p.id)}" data-go="board">${picon(D.projects.find((x) => x.id === p.id) || p, 'big')}<div class="grow"><b>${esc(p.name)}</b><small class="label">${last ? `ultima ${esc(vlabel(last.number))} · ${esc(fdate(last.date))}` : 'nessuna versione pubblicata'}</small></div>${pulseSvg(p.id, 120, 32)}</div>
          <div class="pstats four"><div><b>${bugOpen(p)}</b><span>bug aperti</span></div><div><b>${sumA(per('done')(p))}</b><span>schede fatte ${days === 7 ? 'in 7 giorni' : days === 30 ? 'in 30 giorni' : 'in 3 mesi'}</span></div><div><b>${p.toVerify}</b><span>da provare</span></div><div><b>${p.fixAvg == null ? '—' : Math.round(p.fixAvg * 10) / 10 + ' g'}</b><span>per correggere un bug</span></div></div>
          ${r ? `<button class="dv-row" data-dver="${esc(p.id)}" data-vid="${esc(r.vid)}"><span class="dv-name"><b>${esc(vlabel(r.number))}</b><span class="clamp1">${esc(r.title || '')}</span></span><span class="dv-bar"><span style="width:${r.cards ? Math.round((r.done / r.cards) * 100) : 0}%;background:${pc(p)}"></span></span><span class="dv-num">${r.done}/${r.cards}</span>${r.due ? countdown(r.due, r.start) : '<span class="label">senza data</span>'}</button>` : '<div class="dempty">Nessuna versione in corso</div>'}
        </section>`;
      }).join('')}</div>`,
    };
    const { order, hidden } = dashWidgets(tab);
    const edit = !!st.dashEdit;
    const wide = new Set(['numeri', 'numeribug', 'numeriver', 'schedeprogetti', 'incorso', 'tempi']);
    const box = (k) => `<section class="dw ${wide.has(k) ? 'wide' : ''} ${hidden.has(k) ? 'off' : ''} ${edit ? 'editing' : ''}" data-dw="${k}" ${edit ? 'draggable="true"' : ''}>
      ${k.startsWith('numeri') && !edit ? '' : `<div class="dw-head">${edit ? '<span class="dw-grip" title="Trascina per spostare">⠿</span>' : ''}<b>${DASH_NAMES[k]}</b>${edit ? `<button class="btn small ghost" data-dwtoggle="${k}">${hidden.has(k) ? 'Mostra' : 'Nascondi'}</button>` : ''}</div>`}
      ${hidden.has(k) ? '' : W[k]()}</section>`;
    const list = order.filter((k) => edit || !hidden.has(k));
    const seg = (attr, cur, opts) => `<div class="seg">${opts.map(([v, l, extra]) => `<button data-${attr}="${esc(v)}" class="${String(cur) === String(v) ? 'on' : ''}">${extra || ''}${l}</button>`).join('')}</div>`;
    return `<div class="dash">
      <div class="dash-bar">
        <div class="dash-tabs">${DASH_TABS.map(([k, l]) => `<button data-dashtab="${k}" class="${k === tab ? 'on' : ''}">${l}</button>`).join('')}</div>
        <span class="grow"></span>
        ${DD.projects.length > 1 ? seg('dashproj', st.dashProj || '', [['', 'Tutti'], ...DD.projects.map((p) => [p.id, p.name, `<span class="cal-pdot" style="--pc:${projColor(p.id)}"></span>`])]) : ''}
        ${seg('dashdays', days, [[7, '7 giorni'], [30, '30 giorni'], [90, '3 mesi']])}
        <button class="btn small ${edit ? 'primary' : ''}" data-dashedit>${edit ? 'Fatto' : 'Personalizza'}</button>
      </div>
      ${edit ? '<div class="box dash-edit-note">Trascina i riquadri per cambiare l\'ordine, Nascondi quelli che non ti servono. Vale per questa scheda.</div>' : ''}
      <div class="dgrid">${list.map(box).join('')}</div>
      ${!edit && hidden.size ? `<div class="label dash-hidden">${hidden.size === 1 ? '1 riquadro nascosto' : `${hidden.size} riquadri nascosti`} · <button class="linkbtn" data-dashedit>Personalizza</button></div>` : ''}
    </div>`;
  }
  function projectsPage() {
    return `<div class="projects">${D.projects.map((p) => {
        const s = D.stats.find((x) => x.id === p.id) || {};
        return `<div class="pcard ${p.id === P().id ? 'current' : ''}" data-proj="${esc(p.id)}" data-go="board">
          <div class="row">${picon(p, 'big')}<div class="grow"><div class="pname">${esc(p.name)}</div><div class="label">${esc(p.description || '')}</div></div>${pulseSvg(p.id, 76, 24)}${p.id === P().id ? '<span class="chip">Aperto</span>' : ''}</div>
          <div class="pver"><span><span class="label">Ultima versione</span><b>${esc(s.latest || '—')}</b></span><span><span class="label">Prossima</span><b>${esc(s.next || '—')}</b></span></div>
          <div class="pstats"><div><b>${s.bugsOpen ?? 0}</b><span>bug aperti</span></div><div><b>${s.impsOpen ?? 0}</b><span>migliorie aperte</span></div><div><b>${s.testsTodo ?? 0}</b><span>test da fare</span></div></div>
          <div class="label">Creato il ${fdate(p.created)}</div>
        </div>`;
      }).join('')}
        <div class="pcard add" data-modal="newProject"><div class="plus">+</div><b>Nuovo progetto</b></div>
      </div>`;
  }
  function projectSettingsPage() {
    const p = P();
    const type = st.psType;
    const cs = p.columns[type];
    const n = (id) => D.items.filter((x) => x.type === type && x.status === id).length;
    return `<div class="settings ps">
      <div style="display:flex;flex-direction:column;gap:16px">
        <div class="group"><h3>Progetto</h3>
          <div class="srow"><div class="k">Nome</div><input class="input" style="width:260px" value="${esc(p.name)}" data-pf="name"></div>
          <div class="srow"><div class="k">Descrizione</div><input class="input" style="width:260px" value="${esc(p.description || '')}" data-pf="description"></div>
          <div class="srow"><div class="k">Icona<small>${p.icon ? 'Immagine scelta da te' : 'Lettera e colore, oppure un\'immagine'}</small></div>${picon(p, 'big')}<label class="btn small">Scegli immagine…<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" data-iconfile hidden></label>${p.icon ? '<button class="btn small" data-noicon>Togli</button>' : ''}</div>
          ${p.icon ? '' : `<div class="srow"><div class="k">Lettera e colore</div><input class="input letter-input" maxlength="2" value="${esc(p.letter)}" data-pf="letter"><div class="swatches">${Object.keys(COLOR_VAR).map((k) => `<span class="sw ${k === p.color ? 'on' : ''}" style="--c:var(${COLOR_VAR[k]})" data-pcolor="${k}"></span>`).join('')}</div></div>`}
        </div>
        <div class="group"><h3>Versioni</h3>
          <div class="srow"><div class="k">Limite di carico<small>Punti massimi per versione. Piccola 1, media 2, grande 4.</small></div><input class="input" type="number" min="1" max="99" style="width:80px" value="${esc(String(p.load_limit || 8))}" data-pf="load_limit"></div>
        </div>
        <div class="group"><h3>Codici</h3>
          <div class="srow"><div class="k">Migliorie<small>Prossimo: ${esc(D.nextCodes.improvement)}</small></div><input class="input" style="width:110px" value="${esc(p.prefixes.improvement)}" data-prefix="improvement"></div>
          <div class="srow"><div class="k">Bug<small>Prossimo: ${esc(D.nextCodes.bug)}</small></div><input class="input" style="width:110px" value="${esc(p.prefixes.bug)}" data-prefix="bug"></div>
          <div class="srow"><div class="k">Test<small>Prossimo: ${esc(D.nextCodes.test)}</small></div><input class="input" style="width:110px" value="${esc(p.prefixes.test)}" data-prefix="test"></div>
        </div>
        <div class="group"><h3>Altro</h3>
          <div class="srow"><div class="k">Archivia progetto<small>Sparisce dall'elenco ma i dati restano nel database</small></div><button class="btn small" data-archive ${D.projects.length < 2 ? 'disabled title="È l\'unico progetto"' : ''}>Archivia…</button></div>
          <div class="srow"><div class="k">Elimina progetto<small>${D.projects.length < 2 ? 'È l\'unico progetto: creane un altro prima di eliminarlo' : 'Cancella per sempre bug, migliorie, versioni, test, regole e storico'}</small></div><button class="btn small danger" data-modal="deleteProject" ${D.projects.length < 2 ? 'disabled' : ''}>Elimina…</button></div>
          ${APP.archived && APP.archived.length ? `<div class="srow"><div class="k">Progetti archiviati<small>${APP.archived.map((a) => esc(a.name)).join(', ')}</small></div>${APP.archived.map((a) => `<button class="btn small" data-unarchive="${esc(a.id)}">Riapri ${esc(a.name)}</button>`).join('')}</div>` : ''}
        </div>
      </div>
      <div class="group"><h3>Colonne della bacheca</h3>
        <div class="srow" style="border-top:0"><div class="seg"><button data-pstype="bug" class="${type === 'bug' ? 'on' : ''}">Bug</button><button data-pstype="improvement" class="${type === 'improvement' ? 'on' : ''}">Migliorie</button></div><span class="label" style="margin-left:auto">Trascina ⋮⋮ per cambiare l'ordine</span></div>
        <div class="colrows"><div class="colrow head"><span></span><span>Colore</span><span>Nome</span><span>Significato</span><span style="text-align:right">Schede</span><span></span></div>
        ${cs.map((c, i) => `<div class="colrow" draggable="true" data-colrow="${esc(c.id)}">
          <span class="grip">⋮⋮</span>
          <span class="swdot" style="--c:var(${COLOR_VAR[c.color]})" data-cyclecolor="${esc(c.id)}" title="Clic per cambiare colore"></span>
          <input class="input" value="${esc(c.name)}" data-colname="${esc(c.id)}">
          <select class="select" data-colrole="${esc(c.id)}">${Object.entries(ROLES).map(([k, l]) => `<option value="${k}" ${k === c.role ? 'selected' : ''}>${l}</option>`).join('')}</select>
          <span class="label" style="text-align:right">${n(c.id)}</span>
          <span class="rowbtns"><button data-${c.hidden ? 'colshow' : 'colhide'}="${esc(c.id)}" class="${c.hidden ? 'off' : ''}" title="${c.hidden ? 'Nascosta nella bacheca: clic per mostrarla' : 'Nascondi nella bacheca'}" ${!c.hidden && cs.filter((x) => !x.hidden).length < 2 ? 'disabled' : ''}>${c.hidden ? I.eyeOff : I.eye}</button><button data-colmove="${esc(c.id)}" data-dir="-1" ${i === 0 ? 'disabled' : ''} title="Su">↑</button><button data-colmove="${esc(c.id)}" data-dir="1" ${i === cs.length - 1 ? 'disabled' : ''} title="Giù">↓</button><button class="danger" data-coldel="${esc(c.id)}" ${n(c.id) ? 'disabled title="Prima sposta le schede"' : 'title="Elimina"'}>✕</button></span>
        </div>`).join('')}</div>
        <div class="srow"><button class="btn small" data-addcol>+ Aggiungi colonna</button><span class="label" style="flex:1;text-align:right">Il significato decide cosa fa Overall con le schede della colonna.</span></div>
      </div>
      ${rulesGroup()}
    </div>`;
  }

  // ------------------------------------------------------------ impostazioni
  // IMPR-068: Overall da Claude nel web e dal telefono, anche a PC spento (connettore con accesso Google)
  const WEB_MCP_URL = 'https://dcxdupugqbjeutqyvtlw.supabase.co/functions/v1/overall-mcp';
  function webClaudeGroup() {
    const a = ACC(); if (!a || !a.user) return '';
    const w = APP.webClaude || {};
    return `<div class="group"><h3>Claude nel web e sul telefono</h3>
        <div class="srow"><span class="dot ${w.lastAt ? '' : 'off'}"></span><div class="k"><b>${w.lastAt ? 'Claude nel web usa Overall' : 'Non ancora collegato a Claude nel web'}</b><small>${w.lastAt ? `Ultima richiesta: ${ftime(w.lastAt)}` : 'Funziona anche a PC spento, sui dati online'}</small></div></div>
        <div class="srow"><div class="k">Indirizzo del connettore<small class="mono path">${esc(WEB_MCP_URL)}</small></div><button class="btn small" data-copyweb>Copia</button></div>
        <ol class="steps"><li>Su <b>claude.ai</b> (o nell'app Claude sul telefono) apri <b>Impostazioni › Connettori</b> e premi <b>Aggiungi connettore personalizzato</b>.</li><li>Nome: <b>Overall</b>; nell'indirizzo incolla quello qui sopra e premi <b>Aggiungi</b>.</li><li>Premi <b>Connetti</b>: si apre <b>Continua con Google</b>. Entra con <b>${esc(a.user.email)}</b>.</li><li>In una chat scrivi: <i>«Collegati a Overall e dimmi la situazione»</i>.</li></ol>
        <div class="srow"><div class="k">Cosa può fare<small>Le stesse cose che puoi fare tu, progetto per progetto. Nello storico compare «Claude per ${esc(a.name || 'te')}».</small></div></div>
      </div>`;
  }
  function settingsPage() {
    const nPub = D.versions.filter((v) => v.status === 'Pubblicata').length;
    const c = APP.claude || {};
    const totals = D.stats.reduce((a, s) => a, 0);
    void totals;
    const themeBtn = (k, l) => `<button data-settheme="${k}" class="${st.theme === k ? 'on' : ''}">${l}</button>`;
    const a = ACC();
    const acctGroup = a && a.user ? `<div class="group"><h3>Account</h3>
        <div class="srow">${avatar(a.name || a.user.email, 'lg')}<div class="k"><b>${esc(a.user.email)}</b><small>Entri con Google · ${a.status === 'offline' ? 'senza rete' : a.status === 'error' ? 'sincronizzazione ferma' : a.pending ? a.pending + ' modifiche in attesa' : 'tutto sincronizzato'}</small></div><button class="btn small" data-syncnow>Sincronizza ora</button></div>
        <div class="srow"><div class="k">Nome<small>Quello che vedono gli altri nello storico</small></div><input class="input" style="width:200px" value="${esc(a.name || '')}" data-accname maxlength="30"></div>
        ${a.error ? `<div class="srow warnrow"><span class="dot off"></span><div class="k"><b>La sincronizzazione si è fermata</b><small>${esc(a.error)}</small></div></div>` : ''}
        <div class="srow"><div class="k">Dettagli sincronizzazione<small>Per capire cosa non parte</small></div><button class="btn small" data-syncdetails>${st.syncDetails ? 'Nascondi' : 'Mostra'}</button></div>
        ${st.syncDetails ? `<div class="srow" style="display:block"><div class="sync-det">${st.syncDetails.projects.map((x) => `<div><b>${esc(x.name)}</b> <span class="mono">${esc(x.id)}</span> → ${x.remote ? `<span class="mono">${esc(x.remote)}</span> · ${esc(x.role)}` : '<i>non online</i>'} · in attesa: ${x.waiting}</div>`).join('')}
          <div class="label">Ultima: ${esc(st.syncDetails.lastSync || '—')} · in corso: ${st.syncDetails.busy ? 'sì' : 'no'} · processo ${esc(String(st.syncDetails.pid))} (segno: ${esc(st.syncDetails.owner || '—')})</div>
          ${st.syncDetails.log.map((l) => `<div class="mono">${esc(l)}</div>`).join('')}</div></div>` : ''}
        <div class="srow"><div class="k">Esci<small>I dati restano sul PC; per lavorare di nuovo online rientri con Google</small></div><button class="btn small" data-logout>Esci</button></div>
      </div>` : '';
    return `<div class="settings"><div style="display:flex;flex-direction:column;gap:16px">
      ${acctGroup}
      <div class="group"><h3>Collegamento a Claude</h3>
        <div class="srow"><span class="dot ${APP.claudeConnected ? '' : 'off'}"></span><div class="k"><b>${APP.claudeConnected ? 'Overall è collegato a Claude Desktop' : 'Overall non è ancora collegato a Claude Desktop'}</b><small>${D.meta.last_claude_at ? `Ultima richiesta di Claude: ${ftime(D.meta.last_claude_at)} (${esc(D.meta.last_claude_tool || '')})` : 'Claude non ha ancora usato Overall'}</small></div>
          <button class="btn small ${APP.claudeConnected ? '' : 'primary'}" data-app="connectClaude">${APP.claudeConnected ? 'Ricollega' : 'Collega a Claude Desktop'}</button></div>
        <ol class="steps"><li>Chiudi Claude Desktop del tutto: icona vicino all'orologio › <b>Quit</b>.</li><li>Premi <b>${APP.claudeConnected ? 'Ricollega' : 'Collega a Claude Desktop'}</b>: Overall si aggiunge a tutti i file di configurazione di Claude (installazione dal sito e dal Microsoft Store).</li><li>Riapri Claude Desktop e in una chat scrivi: <i>«Collegati a Overall e controlla il progetto ${esc(P().name)}»</i>.</li></ol>
        ${APP.claudeWatching ? `<div class="srow warnrow"><span class="dot wait"></span><div class="k"><b>Aspetto che Claude Desktop si chiuda</b><small>Chiudilo del tutto: icona vicino all'orologio › Quit. Appena si chiude, Overall ricontrolla il collegamento da solo.</small></div></div>` : ''}
        ${(c.files || []).map((f) => `<div class="srow"><span class="dot ${f.upToDate ? '' : 'off'}"></span><div class="k">${{ new: 'Claude Desktop (cartella nuova)', store: 'Claude dal Microsoft Store', site: 'Claude dal sito' }[f.kind || (f.store ? 'store' : 'site')]}<small class="mono path">${esc(f.path)}</small></div><span class="label nowrap">${f.upToDate ? 'Collegato' : f.entry ? 'Da aggiornare' : 'Non collegato'}</span></div>`).join('')}
        ${c.configPath ? `<div class="srow"><div class="k">Controllo automatico<small>Overall lo ricontrolla a ogni avvio.</small></div><button class="btn small" data-app="openClaudeConfigFolder">Apri cartella</button></div>` : ''}
        <div class="srow"><div class="k">Funziona quando<small>il PC è acceso e Claude Desktop è aperto, anche per le sessioni di Claude nel cloud collegate al PC</small></div></div>
      </div>
      ${webClaudeGroup()}
      <div class="group"><h3>Database</h3>
        <div class="srow"><div class="k">Posizione<small class="mono path">${esc(APP.dbPath || '')}</small></div><button class="btn small" data-app="openDbFolder">Apri cartella</button></div>
        <div class="srow"><div class="k">Contenuto<small>${D.projects.length} ${D.projects.length === 1 ? 'progetto' : 'progetti'} · in ${esc(P().name)}: ${D.items.filter((x) => x.type === 'improvement').length} migliorie · ${D.items.filter((x) => x.type === 'bug').length} bug · ${nPub} versioni pubblicate · ${D.versions.length - nPub} in roadmap · ${D.tests.length} test · ${D.rules.length} regole</small></div></div>
        ${D.meta.seeded_at ? `<div class="srow"><div class="k">Primo avvio<small>Dati importati da seed.json il ${ftime(D.meta.seeded_at)}</small></div></div>` : ''}
      </div></div>
      <div style="display:flex;flex-direction:column;gap:16px">
      <div class="group"><h3>Backup</h3>
        <div class="srow"><div class="k">Copia automatica<small>Una al giorno, all'apertura; tiene le ultime 30${APP.lastBackup ? ' · ultima: ' + esc(APP.lastBackup) : ''}</small></div><button class="btn small" data-app="openBackupFolder">Apri cartella</button></div>
        <div class="srow"><div class="k">Crea un backup ora<small>Salva una copia del database dove vuoi</small></div><button class="btn small" data-app="backupNow">Crea backup…</button></div>
        <div class="srow"><div class="k">Ripristina da un backup<small>Prima salva una copia dei dati attuali${(APP.drive || {}).folder ? '. Su un altro PC scegli il file nella cartella Overall di Google Drive' : ''}</small></div><button class="btn small" data-app="restore">Ripristina…</button></div>
      </div>
      ${driveGroup()}
      <div class="group"><h3>Esporta ${esc(P().name)}</h3>
        <div class="srow"><div class="k">Documento Markdown<small>Regole, roadmap, migliorie, bug e versioni</small></div><button class="btn small" data-app="exportMarkdown">Esporta .md…</button></div>
        <div class="srow"><div class="k">Tabelle CSV<small>Un file per migliorie, bug, versioni e test (si aprono con Excel)</small></div><button class="btn small" data-app="exportCsv">Esporta CSV…</button></div>
      </div>
      <div class="group"><h3>Aspetto</h3>
        <div class="srow"><div class="k">Tema</div><div class="seg">${themeBtn('system', 'Sistema')}${themeBtn('light', 'Chiaro')}${themeBtn('dark', 'Scuro')}</div></div>
        <div class="srow"><div class="k">Animazioni<small>Schede, finestre e pagine compaiono con un movimento breve${matchMedia('(prefers-reduced-motion: reduce)').matches ? ' · Windows ha le animazioni spente: Overall le segue' : ''}</small></div><div class="seg"><button data-motion="on" class="${st.motion !== 'off' ? 'on' : ''}">Sì</button><button data-motion="off" class="${st.motion === 'off' ? 'on' : ''}">No</button></div></div>
        <div class="srow"><div class="k">Suoni<small>Due note brevi quando pubblichi, quando una versione è completa, quando aggiungi una scheda e con Annulla e Ripeti</small></div><div class="seg"><button data-sound="on" class="${st.sound !== 'off' ? 'on' : ''}">Sì</button><button data-sound="off" class="${st.sound === 'off' ? 'on' : ''}">No</button></div></div>
        <div class="srow"><div class="k">Colore<small>Pulsanti, selezioni e evidenziazioni: ${esc((ACCENTS[st.accent] || ACCENTS.inchiostro)[0])}</small></div><div class="swatches accents">${Object.entries(ACCENTS).map(([k, v]) => `<span class="sw ${k === st.accent ? 'on' : ''}" title="${v[0]}" style="--c:${document.documentElement.dataset.theme === 'dark' ? v[2] : v[1]}" data-accent="${k}"></span>`).join('')}</div></div>
        ${APP.electron ? `<div class="srow"><div class="k">Icona vicino all'orologio<small>Clic per aggiungere al volo un bug o una miglioria</small></div><div class="seg"><button data-tray="1" class="${APP.tray ? 'on' : ''}">Sì</button><button data-tray="0" class="${!APP.tray ? 'on' : ''}">No</button></div></div>` : ''}
        ${APP.electron ? `<div class="srow"><div class="k">Segnalazione veloce<small>${(APP.quickBug || {}).error ? esc(APP.quickBug.error) : 'Da qualsiasi programma premi <b>Ctrl+Shift+B</b>: Overall fa la foto dello schermo e apre un nuovo bug con la foto già allegata'}</small></div><div class="seg"><button data-quickbug="1" class="${(APP.quickBug || {}).on !== false ? 'on' : ''}">Sì</button><button data-quickbug="0" class="${(APP.quickBug || {}).on === false ? 'on' : ''}">No</button></div></div>` : ''}
        <div class="srow"><div class="k">Overall installato su questo PC<small>${esc(updateLine())}</small></div><span class="label">${esc(APP.version || '')}</span>${APP.electron ? '<button class="btn small" data-newsopen>Novità</button><button class="btn small" data-update="check">Cerca aggiornamenti</button>' : ''}</div>
      </div></div></div>`;
  }

  // IMPR-031: backup su Google Drive
  function driveGroup() {
    const g = APP.drive;
    if (!g) return '';
    const status = !g.enabled ? 'Spento: i backup restano solo su questo PC'
      : !g.root ? 'Non trovo Google Drive per desktop su questo PC: aprilo, oppure scegli tu la cartella'
      : g.error ? `Non riesco a scrivere: ${esc(g.error)}`
      : `Ogni giorno in <span class="mono">${esc(g.folder)}</span>${g.last ? ` · ultimo: ${esc(g.last)}` : ''}`;
    return `<div class="group"><h3>Google Drive</h3>
      <div class="srow"><span class="dot ${g.enabled && g.root && !g.error ? '' : g.enabled ? 'off' : 'idle'}"></span><div class="k">Backup su Google Drive<small>${status}</small></div><div class="seg"><button data-drive="on" class="${g.enabled ? 'on' : ''}">Sì</button><button data-drive="off" class="${!g.enabled ? 'on' : ''}">No</button></div></div>
      ${g.enabled ? `<div class="srow"><div class="k">Riepilogo per il telefono<small>Un riepilogo per progetto, da leggere con l'app Google Drive</small></div><div class="seg"><button data-drive="sum1" class="${g.summary ? 'on' : ''}">Sì</button><button data-drive="sum0" class="${!g.summary ? 'on' : ''}">No</button></div></div>
      <div class="srow"><div class="k">Cartella<small>${g.chosen ? 'Scelta da te' : g.root ? 'Trovata da sola' : 'Da scegliere'}</small></div>${g.root ? '<button class="btn small" data-app="openDriveFolder">Apri cartella</button>' : ''}<button class="btn small" data-app="pickDriveFolder">Scegli cartella…</button>${g.root ? '<button class="btn small" data-app="driveNow">Salva ora</button>' : ''}</div>` : ''}
    </div>`;
  }

  // ------------------------------------------------------------ finestre (modali)
  function modalHtml() {
    const m = st.modal;
    if (!m || m === 'confirmDelete') return '';
    const wrap = (title, body, foot, form) => `<div class="scrim" data-closemodal></div><${form ? `form data-form="${form}"` : 'div'} class="modal">
      <div class="modal-head"><b>${title}</b><button type="button" class="x" data-closemodal>✕</button></div><div class="modal-body">${body}</div>
      <div class="drawer-foot"><span style="flex:1"></span>${foot}</div></${form ? 'form' : 'div'}>`;
    const btns = (ok) => `<button type="button" class="btn" data-closemodal>Annulla</button><button type="submit" class="btn primary">${ok}</button>`;
    if (m === 'news') { // IMPR-054: cosa c'è di nuovo, una volta dopo l'aggiornamento (e da Impostazioni › Novità)
      const n = st.newsShow || APP.news || {};
      const md = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
      return `<div class="scrim" data-newsclose></div><div class="modal news-modal"><div class="modal-head"><b>Novità di Overall ${esc(n.version || '')}</b><button type="button" class="x" data-newsclose>✕</button></div>
        <div class="modal-body">${n.date ? `<div class="label" style="margin-bottom:8px">${esc(n.date)}</div>` : ''}<ul class="news">${(n.lines || []).map((l) => `<li>${md(l)}</li>`).join('')}</ul></div>
        <div class="drawer-foot"><span style="flex:1"></span><button type="button" class="btn" data-newsclose>Chiudi</button><button type="button" class="btn primary" data-newsgo>Vai a Da provare</button></div></div>`;
    }
    if (m === 'askName') { // IMPR-065: il nome breve, al primo accesso
      const a = ACC() || {};
      const guess = String((a.user && a.user.email) || '').split('@')[0].split(/[._-]/)[0];
      const val = guess ? guess[0].toUpperCase() + guess.slice(1) : '';
      return `<div class="scrim"></div><form data-form="askName" class="modal" style="width:460px"><div class="modal-head"><b>Come ti chiami?</b></div>
        <div class="modal-body"><p>È il nome che vedono gli altri nello storico, accanto alle tue modifiche.</p>
        <div style="display:flex;gap:12px;align-items:center">${avatar(val || '?', 'lg')}<input class="input" name="name" value="${esc(val)}" maxlength="30" autofocus style="flex:1"></div>
        <div class="hint2">Puoi cambiarlo quando vuoi in Impostazioni › Account.</div></div>
        <div class="drawer-foot"><span style="flex:1"></span><button class="btn primary" type="submit">Continua</button></div></form>`;
    }
    if (m === 'phoneNew') return `<div class="scrim" data-closemodal></div><div class="modal sheet"><div class="modal-head"><b>Nuova</b><button type="button" class="x" data-closemodal>✕</button></div><div class="modal-body"><button class="btn" data-modal="newItem:bug">+ Bug</button><button class="btn" data-modal="newItem:improvement">+ Miglioria</button></div></div>`;
    if (m === 'codes') { // IMPR-079
      const c = st.codes; const what = { improvement: c.n === 1 ? 'miglioria' : 'migliorie', bug: 'bug', test: 'test' }[c.k];
      return `<div class="scrim" data-closemodal></div><div class="modal" style="width:480px"><div class="modal-head"><b>Cambiare ${esc(c.from)} in ${esc(c.to)}?</b><button type="button" class="x" data-closemodal>✕</button></div><div class="modal-body"><p>Cambia anche la sigla di <b>${c.n} ${what}</b> già registrat${c.k === 'improvement' ? (c.n === 1 ? 'a' : 'e') : (c.n === 1 ? 'o' : 'i')}, con lo stesso numero.</p><p>Cambiano anche i codici scritti in descrizioni, piani e regole. Le Novità già pubblicate restano come sono.</p></div><div class="drawer-foot"><span style="flex:1"></span><button type="button" class="btn" data-closemodal>Annulla</button><button type="button" class="btn primary" data-codesok>Cambia tutto</button></div></div>`;
    }
    if (m === 'share') {
      const ms = st.members[st.project];
      const owner = myRole() === 'owner';
      const roleSel = (x) => `<select class="select" data-memberrole="${esc(x.email)}">${[['editor', 'Può modificare'], ['viewer', 'Solo lettura']].map(([k, l]) => `<option value="${k}" ${x.role === k ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
      const row = (x) => `<div class="mrow">${avatar(x.name || x.email, 'lg')}<div class="grow"><b>${esc(x.name || x.email)}</b>${x.me ? ' <span class="label">(tu)</span>' : ''}${x.pending ? '<span class="pend">invito in attesa</span>' : ''}<small>${x.pending ? `Invitata il ${esc(fdate(String(x.invited_at).slice(0, 10)))}` : esc(x.email)}</small></div>
        ${x.role === 'owner' || !owner ? `<span class="label">${esc(x.roleName)}</span>` : `${roleSel(x)}<button type="button" class="x-btn" data-memberdel="${esc(x.email)}" title="Togli dal progetto">✕</button>`}</div>`;
      const body = !ms ? '<div class="label" style="padding:12px 0">Carico le persone…</div>' : `<div class="members">${ms.map(row).join('')}</div>
        ${owner ? `<div class="invite"><input class="input" name="email" placeholder="Email Google della persona" type="email"><select class="select" name="role" style="width:150px"><option value="editor">Può modificare</option><option value="viewer">Solo lettura</option></select><button class="btn primary" type="submit">Invita</button></div>
        ${st.lastInvite ? `<div class="invite-done"><div class="grow"><b>Invito pronto per ${esc(st.lastInvite)}</b><small>Copia il messaggio e mandalo tu (WhatsApp, email…): entra con quell'account Google e vede il progetto.</small></div><button type="button" class="btn small" data-copyinvite="${esc(st.lastInvite)}">Copia invito</button></div>`
          : '<div class="hint2">Poi copi il messaggio d\'invito e lo mandi tu: entra con il suo account Google e vede solo questo progetto.</div>'}` : '<div class="hint2">Solo il proprietario può invitare o togliere persone.</div>'}`;
      const canUnshare = owner && ms && ms.length > 1;
      return `<div class="scrim" data-closemodal></div><form data-form="invite" class="modal">
        <div class="modal-head"><b>Condividi ${esc(P().name)}</b><button type="button" class="x" data-closemodal>✕</button></div>
        <div class="modal-body">${body}</div>
        <div class="drawer-foot">${canUnshare ? '<button type="button" class="btn ghost danger" data-unshare>Rimuovi condivisione</button>' : ''}<span style="flex:1"></span><button type="button" class="btn" data-closemodal>Fatto</button></div></form>`;
    }
    if (m.startsWith('newItem:')) {
      const type = m.split(':')[1];
      const isBug = type === 'bug';
      const idea = st.fromIdea ? D.ideas.find((i) => i.id === st.fromIdea) : null;
      const imgs = `<span class="k">Immagini e video</span><div class="imgs">${st.newImgs.map((im) => { const del = `<button type="button" class="thumb-x" data-delnewimg="${im.id}" title="Togli">✕</button>`; return isVid(im) ? videoThumb(im, im.id, del) : `<div class="thumb"><img src="${esc(im.data)}" alt="" data-lightbox="${im.id}">${del}</div>`; }).join('')}<label class="imgdrop small"><input type="file" accept="${MEDIA_ACCEPT}" data-newimgfile multiple hidden><b>Incolla</b><span>oppure clicca per scegliere foto o video</span></label></div>`;
      // IMPR-052: il bug si scrive come una miglioria (titolo e descrizione), con i passi per riprodurlo facoltativi
      const body = isBug ? `<div class="fields">${st.quickShot ? '<span class="k"></span><p class="guide" style="margin:0"><b>Ho allegato la foto dello schermo.</b></p>' : ''}
        <span class="k">Titolo breve</span><input class="input" name="title" autofocus placeholder="Es. Barra di scorrimento in Elenco">
        <span class="k">Descrizione</span><textarea class="textarea" name="text" placeholder="Es. In Elenco, scegliendo Tutte le versioni, a destra compare una barra di scorrimento che non dovrebbe esserci"></textarea>
        <div class="dupes" id="dupes">${dupesHtml()}</div>
        <span class="k">Passi per riprodurlo<small class="k-opt">facoltativo</small></span><textarea class="textarea steps-input small-ta" name="repro" placeholder="1. Apro Elenco&#10;2. Scelgo Tutte le versioni"></textarea>
        <span class="k">Trovato in</span><select class="select" name="found_in">${versionOptions(latestVersion())}</select>
        <span class="k">Versione prevista</span><select class="select" name="version" data-nvsel>${versionOptions(st.nvInline ? '__new__' : '', { open: true, add: true })}</select>
        ${st.nvInline ? newVersionFields() : ''}
        <span class="k">Priorità</span>${prioSelect('', 'name="priority"')}
        ${imgs}</div>`
        : `<div class="fields">${idea ? `<span class="k">Dall'idea</span><div class="label">${esc(idea.text.length > 140 ? idea.text.slice(0, 137) + '…' : idea.text)}</div>` : ''}
        <span class="k">Titolo breve</span><input class="input" name="title" placeholder="Es. Colore a gradiente" autofocus>
        <span class="k">Descrizione</span><textarea class="textarea" name="text" placeholder="Cosa deve fare, con le decisioni prese">${esc(idea ? idea.text : '')}</textarea>
        <span class="k">Versione prevista</span><select class="select" name="version" data-nvsel>${versionOptions(st.nvInline ? '__new__' : '', { open: true, add: true })}</select>
        ${st.nvInline ? newVersionFields() : ''}
        <span class="k">Priorità</span>${prioSelect('', 'name="priority"')}
        ${imgs}</div>`;
      return wrap(isBug ? `Nuovo bug <span class="label">${esc(D.nextCodes.bug)}</span>` : `Nuova miglioria <span class="label">${esc(D.nextCodes.improvement)}</span>`, body + `<input type="hidden" name="type" value="${type}">`, btns('Aggiungi'), 'newItem');
    }
    if (m === 'schedule') {
      // #009: passando in Scheduled, Overall chiede in che versione
      const x = item(st.schedFor && st.schedFor.code); if (!x) return '';
      const to = colOf(x.type, st.schedFor.status);
      return wrap(`${esc(x.code)} → ${esc(to.name)}`, `<p>In che versione ${x.type === 'bug' ? 'lo correggiamo' : 'la facciamo'}?</p><div class="fields">
        <span class="k">Versione prevista</span><select class="select" name="version" data-nvsel autofocus>${versionOptions(st.nvInline ? '__new__' : nextOpenVersion(), { open: true, add: true })}</select>
        ${st.nvInline ? newVersionFields() : ''}</div>`, btns(`Sposta in ${esc(to.name)}`), 'schedule');
    }
    if (m === 'quickVersion') {
      const x = item(st.quickVerFor); if (!x) return '';
      return wrap('Nuova versione', `<p class="label" style="margin-top:0">Diventa la versione prevista di ${esc(x.code)}.</p><div class="fields">
        <span class="k">Numero</span><input class="input" name="nv_number" value="${esc(D.suggestVersion || '')}" style="width:140px" autofocus>
        <span class="k">Titolo</span><input class="input" name="nv_title" placeholder="Facoltativo"></div>`, btns('Crea e assegna'), 'quickVersion');
    }
    if (m === 'newProject') {
      // IMPR-042: si sceglie il tipo di app e Overall prepara regole, test di base e la prima versione 0.1.0
      const models = D.models || [{ id: 'windows', label: 'Programma per Windows', hint: '' }, { id: 'iphone', label: 'App per iPhone', hint: '' }, { id: 'web', label: 'Sito web', hint: '' }, { id: 'vuoto', label: 'Progetto vuoto', hint: '' }];
      const mico = { windows: I.desktop, iphone: I.phone, web: I.globe, vuoto: I.square }; // niente emoji: icone a linea come il menu
      return wrap('Nuovo progetto', `<div class="section-title" style="margin-top:0">Che tipo di app è?</div>
        <div class="models">${models.map((x, i) => `<label class="model"><input type="radio" name="model" value="${esc(x.id)}" ${i === 0 ? 'checked' : ''}><span class="m-ico">${mico[x.id] || I.square}</span><b>${esc(x.label)}</b><small>${esc(x.hint)}</small>${x.id !== 'vuoto' ? `<small class="m-what">${x.rules} regole · ${x.tests} test · versione 0.1.0</small>` : '<small class="m-what">Solo le colonne</small>'}</label>`).join('')}</div>
        <div class="fields" style="margin-top:14px">
          <span class="k">Nome</span><input class="input" name="name" placeholder="Es. il nome della tua prossima app" autofocus>
          <span class="k">Descrizione</span><input class="input" name="description" placeholder="Una riga: cos'è l'app">
          <span class="k">Colore</span><div class="swatches pick" style="padding:0">${Object.keys(COLOR_VAR).map((k) => `<label class="sw-pick"><input type="radio" name="color" value="${k}" ${k === 'indigo' ? 'checked' : ''}><span class="sw" style="--c:var(${COLOR_VAR[k]})"></span></label>`).join('')}</div>
        </div>
        <div class="section-title">Codici</div>
        <div class="codes"><label>Migliorie<input class="input" name="p_improvement" value="IMPR-"></label><label>Bug<input class="input" name="p_bug" value="#"></label><label>Test<input class="input" name="p_test" value="T-"></label></div>
        <div class="section-title">Colonne e regole</div>
        <label class="radio"><input type="radio" name="tpl" value="copy" checked> <span class="grow"><b>Copia da</b><small>Le stesse colonne del progetto scelto</small></span>
          <select class="select" name="from">${D.projects.map((x) => `<option value="${esc(x.id)}" ${x.id === P().id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>
        <label class="radio"><input type="radio" name="tpl" value="simple"> <span class="grow"><b>Colonne semplici</b><small>Da fare, In corso, Fatto</small></span></label>
        <label class="radio check"><input type="checkbox" name="copyRules"> <span class="grow"><b>Aggiungi anche le regole del progetto scelto</b><small>Oltre a quelle del modello; restano modificabili</small></span></label>`, btns('Crea progetto'), 'newProject');
    }
    if (m === 'event') { // IMPR-077: task, scadenza o nota del Calendario
      const ev = st.evEdit ? (D.events || []).find((x) => x.id === st.evEdit) : null;
      const v = ev || { kind: 'task', title: '', notes: '', version: '', ...(st.evNew || {}) };
      if (!v.day) return '';
      const opts = (pid) => (pid ? (D.calendarVersions || {})[pid] || [] : []);
      return wrap(ev ? `${EV_NAME[v.kind]}: ${esc(v.title)}` : (v.kind === 'task' ? 'Nuovo task' : `Nuova ${v.kind}`), `<div class="fields">
        <span class="k">Tipo</span><select class="select" name="kind">${['task', 'scadenza', 'nota'].map((k) => `<option value="${k}" ${k === v.kind ? 'selected' : ''}>${EV_NAME[k]}</option>`).join('')}</select>
        <span class="k">Titolo</span><input class="input" name="title" value="${esc(v.title)}" placeholder="${v.kind === 'scadenza' ? 'Es. Revisione App Store' : v.kind === 'nota' ? 'Es. Giornata di prove' : 'Es. Preparare le foto per lo Store'}" required autofocus>
        <span class="k">Giorno</span><input class="input" type="date" name="day" value="${esc(v.day)}" style="width:200px">
        <span class="k">Progetto</span><select class="select" name="project" id="evproj"><option value="">Nessun progetto (personale)</option>${D.projects.map((p) => `<option value="${esc(p.id)}" ${p.id === v.project ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select>
        <span class="k">Versione</span><select class="select" name="version" id="evver" ${v.project ? '' : 'disabled'}><option value="">Nessuna</option>${opts(v.project).map((n) => `<option ${n === v.version ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>
        <span class="k">Note</span><textarea class="textarea" name="notes" style="min-height:60px" placeholder="Facoltative">${esc(v.notes || '')}</textarea>
        ${ev && ev.kind === 'task' ? `<span class="k">Fatto</span><label class="label"><input type="checkbox" name="done" ${ev.done ? 'checked' : ''}> segnato come fatto</label>` : ''}
      </div>${!v.project ? '<p class="label" style="margin-top:8px">Le voci personali restano su questo PC: non vanno online.</p>' : ''}`,
      `${ev ? `<button type="button" class="btn danger" data-evdel="${ev.id}">Elimina</button><span style="flex:1"></span>` : ''}${btns(ev ? 'Salva' : 'Aggiungi')}`, 'event');
    }
    if (m === 'newVersion') {
      const fc = st.nvFromCal; // IMPR-075: dal Calendario, con il giorno toccato
      return wrap('Nuova versione', `<div class="fields">
        ${fc ? `<span class="k">Progetto</span><select class="select" name="project">${D.projects.map((p) => `<option value="${esc(p.id)}" ${p.id === fc.project ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select>` : ''}
        <span class="k">Numero</span><input class="input" name="number" placeholder="Es. 1.0.0 (vuoto per un'idea senza numero)" autofocus>
        <span class="k">Titolo</span><input class="input" name="title" placeholder="Es. Versione definitiva">
        <span class="k">Stato</span><select class="select" name="status" id="nvstatus">${VERSION_STATUSES.map((s) => `<option ${s === (st.nvStatus || 'In programma') ? 'selected' : ''}>${s}</option>`).join('')}</select>
        ${st.nvStatus === 'Pubblicata' ? `<span class="k">Pubblicata il</span><input class="input" type="date" name="date" value="${new Date().toISOString().slice(0, 10)}" style="width:200px">
        <span class="k">Sintesi</span><input class="input" name="summary" placeholder="Una riga: cosa c'era di nuovo">`
        : `<span class="k">Inizio sviluppo</span><input class="input" type="date" name="start_date" style="width:200px">
        <span class="k">Uscita prevista</span><input class="input" type="date" name="due_date" value="${esc(fc ? fc.day : '')}" style="width:200px">
        <span class="k">Cosa serve da Alessio</span><textarea class="textarea" name="needs" style="min-height:60px"></textarea>`}</div>
        ${st.nvStatus === 'Pubblicata' ? '<p class="label" style="margin-top:10px">Per una versione uscita prima di usare Overall.</p>' : ''}`, btns('Crea versione'), 'newVersion');
    }
    if (m === 'publish') {
      const v = D.versions.find((x) => x.vid === st.selVersion);
      if (!v) return '';
      const sched = (type) => D.items.filter((x) => x.type === type && x.version === v.number && colOf(type, x.status).role === 'versione');
      const toImp = cols('improvement').find((c) => c.role === 'fatto');
      const toBug = cols('bug').find((c) => c.role === 'da_provare') || cols('bug').find((c) => c.role === 'fatto');
      const list = [...sched('improvement').map((x) => `${x.code} ${x.title || ''} → ${toImp ? toImp.name : '—'}`), ...sched('bug').map((x) => `${x.code} → ${toBug ? toBug.name : '—'}`)];
      // IMPR-062: salto della cifra centrale (0.1.9 → 0.2.0): le chiuse delle versioni prima vanno in «Archiviato»
      const mm = (n) => String(n || '').split('.').slice(0, 2).map(Number);
      const vnum = (n) => String(n || '').split('.').map(Number);
      const lt = (a, b) => { const x = vnum(a), y = vnum(b); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) < (y[i] || 0); return false; };
      const prev = D.versions.filter((x) => x.status === 'Pubblicata' && x.number && lt(x.number, v.number)).map((x) => x.number).sort((a, b) => (lt(a, b) ? -1 : 1)).pop();
      const [na, nb] = mm(v.number);
      if (prev && (mm(prev)[0] !== na || mm(prev)[1] !== nb)) for (const type of ['improvement', 'bug']) {
        const arch = cols(type).find((c) => c.role === 'archiviato'); if (!arch) continue;
        const n = D.items.filter((x) => x.type === type && colOf(type, x.status).role === 'fatto' && ((a, b) => Number.isFinite(a) && Number.isFinite(b) && (a < na || (a === na && b < nb)))(...mm(x.done_in || x.version))).length;
        if (n) list.push(`${n} ${type === 'bug' ? (n === 1 ? 'bug chiuso' : 'bug chiusi') : (n === 1 ? 'miglioria chiusa' : 'migliorie chiuse')} prima della ${na}.${nb} → ${arch.name}`);
      }
      return wrap(`Pubblica ${esc(v.number || v.title)}`, v.number ? `<p>La versione diventa <b>Pubblicata</b> con la data di oggi${list.length ? ' e queste schede cambiano colonna:' : '. Nessuna scheda è assegnata a questa versione.'}</p>
        ${list.length ? `<ul class="plain">${list.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>` : ''}<div class="fields"><span class="k">Data</span><input class="input" type="date" name="date" value="${new Date().toISOString().slice(0, 10)}" style="width:200px"></div>` : '<p>Per pubblicarla serve un numero.</p>',
      v.number ? btns('Pubblica') : '<button type="button" class="btn" data-closemodal>Chiudi</button>', v.number ? 'publish' : null);
    }
    if (m === 'plan') {
      const v = D.versions.find((x) => x.vid === st.selVersion); if (!v) return '';
      const open = D.items.filter((x) => isOpen(x) && roleOf(x) !== 'da_provare');
      const here = open.filter((x) => x.version === v.number);
      const other = open.filter((x) => x.version !== v.number).sort((a, b) => b.type.localeCompare(a.type) || byPrio(a, b) || a.code.localeCompare(b.code, 'it', { numeric: true }));
      const pre = new Set(v.plan_request ? v.plan_request.codes : here.map((x) => x.code));
      const row = (x) => `<label class="pick"><input type="checkbox" name="c:${esc(x.code)}" ${pre.has(x.code) ? 'checked' : ''}><span class="code">${esc(x.code)}</span><span class="tt clamp1">${esc(ttl(x))}</span>${prioPill(x.priority, true)}${x.version && x.version !== v.number ? `<span class="chip">${esc(x.version)}</span>` : ''}</label>`;
      return wrap(`Piano della ${esc(v.number)}`, `<p class="label" style="margin-top:0">Scegli cosa vorresti nella ${esc(v.number)}: Claude propone l'ordine, poi decidi tu.</p>
        <div class="section-title">Già nella ${esc(v.number)} <span class="label">${here.length}</span></div><div class="picks">${here.map(row).join('') || '<div class="label">Nessuna scheda</div>'}</div>
        ${other.length ? `<div class="section-title">Altre aperte <span class="label">${other.length}</span></div><div class="picks">${other.map(row).join('')}</div>` : ''}`, btns('Chiedi il piano a Claude'), 'plan');
    }
    if (m === 'newTest') {
      const areas = [...new Set(D.tests.map((t) => t.area))];
      return wrap(`Nuovo test <span class="label">${esc(D.nextCodes.test)}</span>`, `<div class="fields">
        <span class="k">Area</span><input class="input" name="area" list="areas" value="${esc(st.testArea || '')}" placeholder="Es. Import"><datalist id="areas">${areas.map((a) => `<option value="${esc(a)}">`).join('')}</datalist>
        <span class="k">Cosa fare</span><textarea class="textarea" name="steps" style="min-height:60px" autofocus></textarea>
        <span class="k">Risultato atteso</span><textarea class="textarea" name="expected" style="min-height:60px"></textarea></div>`, btns('Aggiungi'), 'newTest');
    }
    if (m === 'newRound') {
      const round = D.rounds[D.rounds.length - 1] || { n: 0 };
      return wrap('Nuovo giro di test', `<p>Gli esiti del giro ${round.n} restano nello storico; tutti i ${D.tests.length} test tornano <b>Da fare</b> e le note si azzerano.</p>
        <div class="fields"><span class="k">Versione da provare</span><select class="select" name="version">${versionOptions(latestVersion())}</select></div>`, btns('Inizia il giro ' + (round.n + 1)), 'newRound');
    }
    if (m === 'rounds') {
      return wrap('Giri di test', `<table class="plain-table"><thead><tr><th>Giro</th><th>Versione</th><th>Dal</th><th>Al</th><th>OK</th><th>Bug</th><th>Saltati</th><th>Da fare</th></tr></thead><tbody>
        ${D.rounds.slice().reverse().map((r, i) => `<tr><td><b>${r.n}</b>${i === 0 ? ' <span class="chip">attuale</span>' : ''}</td><td>${esc(r.version || '—')}</td><td>${fdate(r.started)}</td><td>${r.ended ? fdate(r.ended) : '—'}</td>
          ${['OK', 'Bug', 'Saltato', 'Da fare'].map((k) => `<td>${i === 0 ? D.tests.filter((t) => t.result === k).length : r.results[k] || 0}</td>`).join('')}</tr>`).join('')}</tbody></table>`, '<button type="button" class="btn" data-closemodal>Chiudi</button>');
    }
    if (m === 'restore') {
      return wrap('Ripristinare il backup?', `<p>I dati attuali vengono sostituiti da quelli del file:</p><p class="mono">${esc(st.restoreFile || '')}</p><p class="label">Prima Overall salva una copia dei dati attuali.</p>`,
        `<button type="button" class="btn" data-closemodal>Annulla</button><button type="button" class="btn primary danger-fill" data-app="restoreConfirm">Ripristina</button>`);
    }
    if (m === 'deleteProject') {
      return wrap(`Eliminare ${esc(P().name)}?`, `<p>Verranno cancellati per sempre <b>${D.items.filter((x) => x.type === 'bug').length} bug, ${D.items.filter((x) => x.type === 'improvement').length} migliorie, ${D.versions.length} versioni, ${D.tests.length} test e ${D.rules.length} regole</b>, con tutto lo storico.</p>
        <p class="label">Prima Overall salva una copia di tutti i dati.</p>`,
        `<button type="button" class="btn" data-closemodal>Annulla</button><button type="button" class="btn primary danger-fill" data-deleteproject>Elimina ${esc(P().name)}</button>`);
    }
    if (m === 'archive') {
      return wrap(`Archiviare ${esc(P().name)}?`, `<p>Il progetto sparisce dall'elenco e da Claude, ma i dati restano nel database e puoi riaprirlo dalle Impostazioni progetto di un altro progetto.</p>`,
        `<button type="button" class="btn" data-closemodal>Annulla</button><button type="button" class="btn primary" data-archiveconfirm>Archivia</button>`);
    }
    return '';
  }

  // ------------------------------------------------------------ disegno
  function applyTheme() {
    const dark = st.theme === 'dark' || (st.theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    const a = ACCENTS[st.accent] || ACCENTS.inchiostro;
    const c = dark ? a[2] : a[1];
    document.documentElement.style.setProperty('--accent', c);
    document.documentElement.style.setProperty('--accent-soft', `color-mix(in srgb, ${c} ${dark ? (st.accent === 'inchiostro' ? 14 : 22) : (st.accent === 'inchiostro' ? 8 : 13)}%, transparent)`);
    document.documentElement.style.setProperty('--on-accent', (dark ? a[4] : a[3]) || '#fff'); // testo sopra il colore: scuro quando il colore è chiaro (Inchiostro in scuro)
    const bar = { color: dark ? '#000000' : '#f2f2f7', symbol: dark ? '#f2f2f7' : '#1c1c1e' };
    if (window.planvex && applyTheme.last !== bar.color + c) { applyTheme.last = bar.color + c; Api.app('setTitleBar', { ...bar, dark, accent: c }).catch(() => {}); } // #012: anche per la finestrella dell'aggiornamento
  }
  function keepScroll(fn) {
    const sel = ['.content', '.drawer-body', '.vlist', '.modal-body'];
    const saved = sel.map((s) => $$(s).map((e) => e.scrollTop));
    const cols = $$('.col-body').map((e) => e.scrollTop);
    fn();
    sel.forEach((s, i) => $$(s).forEach((e, j) => { if (saved[i][j] != null) e.scrollTop = saved[i][j]; }));
    $$('.col-body').forEach((e, j) => { if (cols[j] != null) e.scrollTop = cols[j]; });
  }
  function updateLine() {
    const u = APP.update || {};
    return { checking: 'Sto cercando aggiornamenti…', available: `È disponibile la ${u.version}`, downloading: `Scarico la ${u.version}…`, ready: `La ${u.version} è pronta: si installa al riavvio`, none: 'È la versione più recente', error: 'Non riesco a cercare aggiornamenti adesso' }[u.state] || 'Gli aggiornamenti arrivano da soli';
  }
  function updateBanner() {
    const u = APP.update || {};
    if (u.dismissed || !['available', 'downloading', 'ready'].includes(u.state)) return '';
    if (u.state === 'available') return `<div class="update-bar"><span class="up-ico">↑</span><div class="grow"><b>È disponibile Overall ${esc(u.version)}</b><small>${esc(u.notes || 'Scarico solo le parti cambiate; i tuoi dati restano dove sono.')}</small></div><button class="btn small" data-update="later">Più tardi</button><button class="btn small primary" data-update="download">Aggiorna</button></div>`;
    if (u.state === 'downloading') return `<div class="update-bar"><span class="up-ico">↓</span><div class="grow"><b>Scarico Overall ${esc(u.version)}… ${Math.round(u.percent || 0)}%</b><div class="bar"><span style="width:${u.percent || 0}%;background:var(--accent)"></span></div></div></div>`;
    return `<div class="update-bar ready"><span class="up-ico">✓</span><div class="grow"><b>Overall ${esc(u.version)} è pronto</b><small>Si installa alla chiusura, oppure subito con Riavvia ora.</small></div><button class="btn small" data-update="later">Più tardi</button><button class="btn small primary" data-update="restart">Riavvia ora</button></div>`;
  }
  function reminderBanner() {
    const r = st.reminder;
    if (!r) return '';
    return `<div class="update-bar remind"><span class="up-ico">!</span><div class="grow"><b>${esc(r.text)}</b></div><button class="btn small" data-reminddismiss>Ok</button><button class="btn small primary" data-remindgo>${{ verify: 'Vai a Da provare', versions: 'Vai alla versione', journal: 'Vai al Diario' }[r.page] || 'Vai'}</button></div>`;
  }
  async function updateAction(what) {
    if (what === 'later') { APP.update = { ...(APP.update || {}), dismissed: true }; render(); if (APP.electron) Api.app('update', 'later').catch(() => {}); return; }
    try { await Api.app('update', what); await refreshApp(); render(); } catch (e) { toast(e.message, true); render(); }
  }
  // IMPR-067: Overall sul telefono
  const PHONE = () => window.matchMedia('(max-width: 600px)').matches;
  function morePage() {
    const row = (k, l, ico, sub) => `<button class="more-row" data-nav="${k}">${ico}<span><b>${l}</b><small>${sub}</small></span><i>›</i></button>`;
    return `<div class="more-list">${row('calendar', 'Calendario', I.cal, 'Versioni, task, scadenze e note')}${row('ideas', 'Idee', I.idea, 'La bacheca delle idee')}${row('journal', 'Diario', I.journal, 'Resoconti delle giornate')}${row('projects', 'Tutti i progetti', I.grid, 'Cambia progetto')}${row('settings', 'Impostazioni', I.gear, 'Aspetto e account')}</div>`;
  }
  function tabbar() {
    const tabs = [['board', 'Bacheca', I.board], ['verify', 'Da provare', I.verify], ['versions', 'Versioni', I.road], ['more', 'Altro', I.grid]];
    const cur = st.page === 'tests' ? 'verify' : tabs.some((t) => t[0] === st.page) ? st.page : 'more';
    const fab = ['board', 'verify', 'versions'].includes(st.page) && !st.modal && !st.open && !readOnly() ? '<button class="fab" data-modal="phoneNew">+ Nuova</button>' : '';
    return `${fab}<nav class="tabbar">${tabs.map(([k, l, ico]) => `<button data-nav="${k}" class="${cur === k ? 'on' : ''}">${ico}<span>${l}</span></button>`).join('')}</nav>`;
  }
  function phoneCalendar() {
    const today = isoDay(new Date()); const ym = st.calMonth || today.slice(0, 7); const [y, m] = ym.split('-').map(Number);
    const off = (new Date(y, m - 1, 1).getDay() + 6) % 7; const days = new Date(y, m, 0).getDate();
    const vs = D.calendar || [], evs = D.events || [];
    const color = (x) => (x.project ? projColor(x.project) : 'var(--text-3)');
    let cells = '<span></span>'.repeat(off);
    for (let d = 1; d <= days; d++) { const iso = isoDay(new Date(y, m - 1, d)); const dots = [...vs.filter((v) => v.day === iso), ...evs.filter((e) => e.day === iso)].slice(0, 3); cells += `<span class="pd ${iso === today ? 'is-today' : ''}"><b>${d}</b><em>${dots.map((x) => `<i style="background:${color(x)}"></i>`).join('')}</em></span>`; }
    // nel mese di oggi: da oggi in poi; negli altri mesi: tutto il mese
    const now = ym === today.slice(0, 7);
    const items = [...vs.map((v) => ({ day: v.day, c: color(v), t: `${v.projectName} ${v.number}`, s: v.published ? 'Pubblicata' : v.title || v.status })), ...evs.map((e) => ({ day: e.day, c: color(e), t: e.title, s: EV_NAME[e.kind] + (e.done ? ' · fatto' : '') }))]
      .filter((x) => (now ? x.day >= today : x.day.startsWith(ym))).sort((a, b) => a.day.localeCompare(b.day)).slice(0, 20);
    return `<div class="pcal"><div class="pcal-head"><button class="btn" data-calmonth="${isoDay(new Date(y, m - 2, 1)).slice(0, 7)}" aria-label="Mese prima">‹</button><h2>${MESI_LUNGHI[m - 1][0].toUpperCase() + MESI_LUNGHI[m - 1].slice(1)} ${y}</h2><button class="btn" data-calmonth="${isoDay(new Date(y, m, 1)).slice(0, 7)}" aria-label="Mese dopo">›</button></div>
      <div class="pgrid">${['L', 'M', 'M', 'G', 'V', 'S', 'D'].map((g) => `<small>${g}</small>`).join('')}${cells}</div><h3>${now ? 'Prossimi giorni' : 'In questo mese'}</h3>${items.map((x) => `<div class="pitem" style="--pc:${x.c}"><span>${fdate(x.day)}</span><div><b>${esc(x.t)}</b><small>${esc(x.s)}</small></div></div>`).join('') || '<div class="label">Niente in programma.</div>'}</div>`;
  }
  function phoneSettings() {
    const a = ACC() || {}; const themeBtn = (k, l) => `<button data-settheme="${k}" class="${st.theme === k ? 'on' : ''}">${l}</button>`;
    return `<div class="more-list">${a.user ? `<div class="group"><h3>Account</h3><div class="srow"><div class="k"><b>${esc(a.user.email)}</b><small>${a.status === 'synced' ? 'Tutto salvato online' : 'In attesa della rete'}</small></div></div>
      <div class="srow"><div class="k">Nome</div><input class="input" style="width:180px" value="${esc(a.name || '')}" data-accname maxlength="30"></div>
      <div class="srow"><div class="k">Esci</div><button class="btn" data-logout>Esci</button></div></div>` : ''}
      <div class="group"><h3>Aspetto</h3><div class="srow"><div class="k">Tema</div><div class="seg">${themeBtn('system', 'Sistema')}${themeBtn('light', 'Chiaro')}${themeBtn('dark', 'Scuro')}</div></div></div>
      <div class="label">Overall ${esc(APP.version || '')} · backup, esportazioni e collegamento a Claude si fanno dal PC.</div></div>`;
  }
  // IMPR-067 (scelta B): gli stati uno sotto l'altro; aperti quelli su cui si lavora
  const shutKey = (col) => `${st.project}:${st.boardType}:${col}`;
  const isShut = (col) => st.shut[shutKey(col)] ?? !['nuovo', 'versione'].includes((colOf(st.boardType, col) || {}).role);
  function phoneBoard() { for (const c of $$('.col')) { const shut = isShut(c.dataset.col); c.classList.toggle('shut', shut); const h = c.querySelector('.col-head'); h.dataset.phonecol = c.dataset.col; h.setAttribute('aria-expanded', String(!shut)); } }
  function render() {
    // IMPR-022: senza account si entra prima con Google
    if (ACC() && ACC().status === 'signedout') { applyTheme(); document.body.classList.toggle('framed', !!(window.planvex || FAKE_FRAME)); document.body.innerHTML = loginPage(); return; }
    if (!D) { if (EMPTY) { applyTheme(); document.body.classList.toggle('framed', !!(window.planvex || FAKE_FRAME)); const keep = $('[name="fp_name"]')?.value; document.body.innerHTML = emptyPage(); if (keep) $('[name="fp_name"]').value = keep; } return; }
    if (signedIn() && ACC().profileLoaded && !ACC().name && !st.modal) st.modal = 'askName'; // beta.4: solo se online il nome non c'è davvero
    if (APP.news && !st.modal && !st.newsDone) { st.newsDone = true; st.newsShow = APP.news; st.modal = 'news'; }
    // IMPR-019: uscendo da Elenco, ordinamento e filtri tornano come all'inizio
    if (st.lastPage === 'list' && st.page !== 'list') { st.sort = ['date', -1]; st.listType = ''; st.listStatus = ''; st.listVersion = ''; st.listPrio = ''; }
    st.lastPage = st.page;
    applyTheme();
    const pages = { dashboard: dashboardPage, calendar: calendarPage, stats: statsPage, journal: journalPage, verify: verifyPage, ideas: ideasPage, projects: projectsPage, project: projectSettingsPage, board, list, versions: versionsPage, tests: testsPage, rules: projectSettingsPage, settings: settingsPage, more: morePage };
    if (PHONE()) pages.calendar = phoneCalendar;
    if (APP.web) pages.settings = phoneSettings;
    document.body.classList.toggle('phone', PHONE());
    document.body.classList.toggle('framed', !!(window.planvex || FAKE_FRAME));
    // #006: con una scheda, una finestra o un'immagine aperta la barra in alto non trascina la finestra, così la «✕» si clicca tutta
    document.body.classList.toggle('overlay', !!(st.open || (st.modal && st.modal !== 'confirmDelete') || st.lightbox));
    // IMPR-034: al massimo un promemoria, all'avvio
    if (st.reminder === undefined) st.reminder = (D.reminders || [])[0] || null;
    if (st.reminder && !(D.reminders || []).some((r) => r.kind === st.reminder.kind)) st.reminder = null; // IMPR-041: avviso accettato → sparisce
    const keep = $$('.modal [name], .idea-new [name], .vc-fail [name], .idea.editing [name]').filter((el) => el.type !== 'hidden' && el.type !== 'radio' && el.type !== 'checkbox').map((el) => [el.closest('[data-form]')?.dataset.form + ':' + el.name, el.value]);
    const focused = document.activeElement && document.activeElement.name ? document.activeElement.closest('[data-form]')?.dataset.form + ':' + document.activeElement.name : null;
    const prev = render.prev || {};
    const lv = $('.lb-video'); const vidKeep = lv ? { id: st.lightbox, t: lv.currentTime, paused: lv.paused } : null;
    keepScroll(() => {
      document.body.innerHTML = `${FAKE_FRAME ? '<div class="fake-frame"><span>─</span><span>▢</span><span>✕</span></div>' : ''}<div class="app">${sidebar()}<main class="main">${topbar()}<div class="content" id="content">${updateBanner() || offlineBanner() || reminderBanner()}${pages[st.page]()}</div></main></div>${PHONE() ? tabbar() : ''}${st.open ? drawer() : ''}${modalHtml()}${lightboxHtml()}${st.toast ? `<div class="toast ${st.toast.error ? 'error' : ''}">${st.toast.error ? '!' : '✓'} ${esc(st.toast.msg)}${st.toast.undo ? '<button class="toast-undo" data-undo>Annulla</button>' : ''}${st.toast.redo ? '<button class="toast-undo" data-redo>Ripeti</button>' : ''}</div>` : ''}`;
    });
    for (const [k, v] of keep) { const [form, name] = k.split(':'); const el = $(`[data-form="${form}"] [name="${name}"]`); if (el && el.tagName !== 'SELECT' && !el.value) el.value = v; else if (el && el.tagName === 'SELECT') el.value = v; }
    if (focused) { const [form, name] = focused.split(':'); const el = $(`[data-form="${form}"] [name="${name}"]`); if (el) el.focus(); }
    $$('textarea.autosize').forEach(autosize);
    if (PHONE() && st.page === 'board') phoneBoard();
    // IMPR-039: animazioni solo quando qualcosa compare (pagina nuova, scheda, finestra, avviso), non a ogni aggiornamento
    document.documentElement.classList.toggle('no-motion', st.motion === 'off');
    document.body.classList.toggle('syncing', (ACC() || {}).status === 'syncing'); // IMPR-061: l'orbita gira anche mentre si sincronizza
    if (prev.page !== st.page) { const c = $('.content'); if (c) c.classList.add('anim-page'); }
    if (st.open && prev.open !== st.open) { $('.drawer')?.classList.add(prev.open ? 'anim-swap' : 'anim-in'); if (!prev.open) $('.scrim')?.classList.add('anim-fade'); }
    const modalNow = st.modal && st.modal !== 'confirmDelete' ? st.modal : null;
    if (modalNow && prev.modal !== modalNow) { $('.modal')?.classList.add('anim-pop'); if (!prev.modal) $$('.scrim').pop()?.classList.add('anim-fade'); }
    if (st.toast && prev.toast !== st.toast) $('.toast')?.classList.add('anim-toast');
    if (st.lightbox && prev.lightbox !== st.lightbox) $('.lightbox')?.classList.add('anim-fade');
    const banner = $('.update-bar'); const bkey = banner ? banner.textContent.slice(0, 40) : null;
    if (banner && prev.banner !== bkey) banner.classList.add('anim-drop');
    if (st.flash) { $(`.card[data-code="${CSS.escape(st.flash)}"]`)?.classList.add('anim-flash'); st.flash = null; }
    render.prev = { page: st.page, open: st.open, modal: modalNow, toast: st.toast, lightbox: st.lightbox, banner: bkey };
    if (st.draw) setupDraw();
    // IMPR-072: durata sulle miniature dei video; il video aperto riprende dal punto in cui era
    for (const v of $$('video[data-vthumb]')) v.addEventListener('loadedmetadata', () => { const d = v.parentElement.querySelector('[data-vdur]'); if (d) d.textContent = fmtDur(v.duration); try { v.currentTime = Math.min(0.1, v.duration || 0); } catch { /* */ } }, { once: true });
    if (vidKeep && st.lightbox === vidKeep.id) { const v = $('.lb-video'); if (v) { v.addEventListener('loadedmetadata', () => { v.currentTime = vidKeep.t; if (vidKeep.paused) v.pause(); }, { once: true }); } }
    const af = $('.modal [autofocus]'); if (af && !document.activeElement?.closest('.modal')) af.focus();
    if (signedIn() && !st.members[st.project]) setTimeout(() => loadMembers(), 0);
  }
  // IMPR-039: la scheda e le finestre escono con una breve animazione prima di sparire
  function animateOut(then) {
    const els = [$('.drawer'), $('.modal'), ...$$('.scrim')].filter(Boolean);
    if (st.motion === 'off' || !els.length || matchMedia('(prefers-reduced-motion: reduce)').matches) { then(); return; }
    els.forEach((e) => e.classList.add('anim-out'));
    setTimeout(then, 150);
  }
  function autosize(t) { t.style.height = 'auto'; t.style.height = Math.max(84, t.scrollHeight + 2) + 'px'; }

  // ------------------------------------------------------------ colonne
  async function saveColumns(type, list) { await act(() => Api.call('setColumns', st.project, type, list)); }
  function moveCol(type, id, dir) {
    const list = cols(type).map((c) => ({ ...c }));
    const i = list.findIndex((c) => c.id === id); let j = i + dir;
    if (st.page === 'board') while (list[j] && list[j].hidden) j += dir; // IMPR-064: salta le colonne nascoste
    if (j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j], list[i]];
    saveColumns(type, list);
  }
  function addColumn(type) {
    const list = cols(type).map((c) => ({ ...c }));
    let n = 1; let name = 'Nuova colonna'; while (list.some((c) => c.name === name)) name = 'Nuova colonna ' + ++n;
    list.push({ name, role: 'altro', color: 'gray' });
    st.page = 'project'; st.psType = type;
    saveColumns(type, list).then(() => { const ins = $$('[data-colname]'); const last = ins[ins.length - 1]; if (last) { last.focus(); last.select(); } });
  }

  // ------------------------------------------------------------ eventi
  function formData(form) {
    const o = {};
    for (const el of form.elements) {
      if (!el.name) continue;
      if (el.type === 'checkbox') o[el.name] = el.checked;
      else if (el.type === 'radio') { if (el.checked) o[el.name] = el.value; }
      else o[el.name] = el.value;
    }
    return o;
  }
  document.addEventListener('submit', async (e) => {
    const form = e.target.closest('[data-form]'); if (!form) return;
    e.preventDefault();
    const f = formData(form);
    const kind = form.dataset.form;
    if (kind === 'askName') {
      try { APP.account = await Api.app('setName', f.name); st.modal = null; await refreshApp(); toast(`Ciao ${APP.account.name}`); } catch (err) { toast(err.message, true); }
      render(); return;
    }
    if (kind === 'invite') {
      try { st.members[st.project] = await Api.app('invite', st.project, f.email, f.role); st.lastInvite = String(f.email).trim().toLowerCase(); } catch (err) { toast(err.message, true); }
      render(); return;
    }
    // IMPR-040: «+ Nuova versione…» crea prima la versione, poi la usa
    const newVer = async () => {
      if (f.version !== '__new__') return f.version || null;
      // il numero si accetta anche con le virgole (tastierino) o come beta («0.2.0 beta 6»); il controllo vero lo fa il programma
      const num = String(f.nv_number || '').trim().replace(/,/g, '.').replace(/\s+/g, ' ');
      if (!num) throw new Error('Scrivi il numero della nuova versione, come 0.1.6.');
      const v = await Api.call('createVersion', st.project, { number: num, title: (f.nv_title || '').trim() || undefined, status: 'In programma' });
      return v.number;
    };
    if (kind === 'schedule') {
      const sf = st.schedFor;
      const r = await act(async () => { const version = await newVer(); if (!version) throw new Error('Scegli la versione (o creane una nuova).'); return Api.call('updateItemUndoable', st.project, sf.code, { status: sf.status, version }); }, (x) => `${x.code} → ${colOf(x.type, x.status).name} · ${x.version}`, UNDO);
      if (r) { st.modal = null; st.schedFor = null; st.nvInline = false; render(); }
      return;
    }
    if (kind === 'quickVersion') {
      const code = st.quickVerFor;
      const r = await act(async () => { f.version = '__new__'; const version = await newVer(); return Api.call('updateItemUndoable', st.project, code, { version }); }, (x) => `Versione ${x.version} creata e assegnata a ${x.code}`, UNDO);
      if (r) { st.modal = null; st.quickVerFor = null; render(); }
      return;
    }
    if (kind === 'newItem') {
      const fields = { title: f.title, text: f.text, priority: f.priority || null };
      if (f.type === 'bug') {
        if (!(f.text || '').trim()) { toast('Scrivi la descrizione del bug', true); render(); return; }
        fields.found_in = f.found_in || null;
        if ((f.repro || '').trim()) fields.repro = f.repro.split('\n').map((l) => l.replace(/^\s*(\d+[.)]|[-*•])\s*/, '').trim()).filter(Boolean).map((l, i) => `${i + 1}. ${l}`).join('\n');
      }
      const imgs = st.newImgs.slice();
      const fromIdea = st.fromIdea;
      const r = await act(async () => {
        fields.version = await newVer();
        const it = fromIdea ? await Api.call('ideaToImprovement', st.project, fromIdea, fields) : await Api.call('createItem', st.project, f.type, fields);
        for (const im of imgs) await (isVid(im) ? Api.call('addVideo', st.project, it.code, im.data, im.name) : Api.call('addImage', st.project, it.code, im.data));
        return it;
      }, (x) => `${x.code} aggiunto${imgs.length ? ` con ${mediaCount(imgs)}` : ''}`);
      if (r) { st.dupes = []; st.modal = null; st.newImgs = []; st.fromIdea = null; st.nvInline = false; st.quickShot = false; delete st.imgs[r.code]; delete st.vids[r.code]; st.open = r.code; render(); }
    } else if (kind === 'newProject') {
      const r = await act(() => Api.call('createProject', {
        name: f.name, description: f.description, color: f.color,
        prefixes: { improvement: f.p_improvement, bug: f.p_bug, test: f.p_test },
        template: f.tpl === 'simple' ? 'simple' : undefined, copyColumnsFrom: f.tpl === 'copy' ? f.from : undefined,
        copyRulesFrom: f.copyRules ? f.from : undefined, model: f.model || undefined,
      }), (p) => `Progetto ${p.name} creato`);
      if (r) { st.modal = null; st.project = r.id; st.page = 'board'; await load(); render(); }
    } else if (kind === 'event') { // IMPR-077
      const fields = { kind: f.kind, title: f.title, day: f.day, project: f.project || '', version: f.version || '', notes: f.notes || '' };
      if (st.evEdit) fields.done = !!f.done;
      const r = await act(() => (st.evEdit ? Api.call('updateEvent', st.evEdit, fields) : Api.call('createEvent', fields)), st.evEdit ? 'Salvato' : `${EV_NAME[f.kind]} aggiunt${f.kind === 'task' ? 'o' : 'a'}`);
      if (r) { st.modal = null; st.evEdit = null; st.evNew = null; render(); }
    } else if (kind === 'newVersion') {
      const status = f.status.startsWith('Pubblicata') ? 'Pubblicata' : f.status;
      if (status === 'Pubblicata' && !f.number) { toast('Una versione pubblicata ha bisogno del numero (es. 0.1.0).', true); render(); return; }
      const pid = f.project || st.project, fromCal = !!st.nvFromCal;
      const r = await act(() => Api.call('createVersion', pid, { number: f.number || undefined, title: f.title || undefined, status, needs: f.needs || undefined, due_date: status !== 'Pubblicata' ? f.due_date || undefined : undefined, start_date: status !== 'Pubblicata' ? f.start_date || undefined : undefined, date: status === 'Pubblicata' ? f.date || undefined : undefined, summary: f.summary || undefined }), (v) => `Versione ${v.number || v.title} creata`);
      if (r) { st.modal = null; st.nvStatus = null; st.nvFromCal = null; if (!fromCal) st.selVersion = r.vid; render(); }
    } else if (kind === 'version') {
      const v = D.versions.find((x) => x.vid === st.selVersion);
      const fields = { number: f.number, title: f.title, status: f.status, date: f.date, summary: f.summary, script_name: f.script_name, script_done: f.script_done, needs: f.needs, details_md: f.details_md };
      if (v.status !== 'Pubblicata') fields.due_date = f.due_date || '';
      fields.start_date = f.start_date || ''; // IMPR-075
      if (v.number && !f.number) { toast('Il numero non si può togliere a una versione che lo ha già.', true); render(); return; }
      if (!v.date && !f.date) delete fields.date;
      const r = await act(() => Api.call('updateVersion', st.project, v.vid, fields), 'Versione salvata');
      if (r) { st.editVersion = false; st.selVersion = r.vid; render(); }
    } else if (kind === 'publish') {
      const v = D.versions.find((x) => x.vid === st.selVersion);
      const r = await act(() => Api.call('publishVersion', st.project, v.vid, { date: f.date }), (x) => `${x.versione.number} pubblicata${x.spostati.length ? ' · ' + x.spostati.length + ' schede spostate' : ''}`);
      if (r) { st.modal = null; render(); }
    } else if (kind === 'userNotes') {
      const r = await act(() => Api.call('updateVersion', st.project, st.selVersion, { user_notes: f.text || '' }), 'Note per gli utenti salvate');
      if (r) { st.editUserNotes = null; render(); }
    } else if (kind === 'plan') {
      const codes = Object.keys(f).filter((k) => k.startsWith('c:') && f[k]).map((k) => k.slice(2));
      const r = await act(() => Api.call('requestPlan', st.project, st.selVersion, codes), `Piano chiesto a Claude (${codes.length} ${codes.length === 1 ? 'scheda' : 'schede'})`);
      if (r) { st.modal = null; render(); }
    } else if (kind === 'newTest') {
      const r = await act(() => Api.call('createTest', st.project, { area: f.area, steps: f.steps, expected: f.expected }), (t) => `${t.code} aggiunto`);
      if (r) { st.modal = null; render(); }
    } else if (kind === 'newRound') {
      const r = await act(() => Api.call('newRound', st.project, f.version || null), (x) => `Giro ${x.n} iniziato`);
      if (r) { st.modal = null; render(); }
    } else if (kind === 'idea') {
      if (!(f.text || '').trim()) return;
      form.reset();
      await act(() => Api.call('createIdea', st.project, f.text), 'Idea annotata');
    } else if (kind === 'ideaEdit') {
      const r = await act(() => Api.call('updateIdea', st.project, +form.dataset.id, f.text), 'Idea salvata');
      if (r) { st.editIdea = null; render(); }
    } else if (kind === 'vfail') {
      const code = form.dataset.code;
      const r = await act(() => Api.call('verify', st.project, code, false, f.note, 'Alessio', f.steps || ''), (x) => (x.bug ? `Creato il bug ${x.bug}` : `${code} riaperto`));
      if (r) { st.vfail = null; render(); }
    } else if (kind === 'rule') {
      const id = form.dataset.id;
      const r = await act(() => (id ? Api.call('updateRule', st.project, +id, f) : Api.call('createRule', st.project, f)), 'Regola salvata');
      if (r) { st.editRule = null; render(); }
    }
  });

  document.addEventListener('click', async (e) => {
    if (e.target.closest('.lb-video')) return; // IMPR-072: i comandi del video non chiudono la finestra
    if (st.page === 'calendar') { // IMPR-077
      const cc = e.target.closest('[data-calcolor]');
      if (cc) { e.stopPropagation(); st.calColorFor = st.calColorFor === cc.dataset.calcolor ? null : cc.dataset.calcolor; render(); return; }
      if ((st.calColorFor && !e.target.closest('.cal-colors')) || (st.calAddFor && !e.target.closest('.cal-add'))) { const had = st.calColorFor || st.calAddFor; st.calColorFor = null; st.calAddFor = null; if (had && !e.target.closest('button')) { render(); return; } }
      if (!e.target.closest('button,.cal-ev,.menu')) { // clic su un giorno vuoto: cosa aggiungere
        const day = calDayAt(e);
        if (day) { const wr = $('.cal-wrap').getBoundingClientRect(); st.calAddFor = { day, x: Math.max(8, Math.min(e.clientX - wr.left, wr.width - 200)), y: Math.min(e.clientY - wr.top + 6, wr.height - 190) }; render(); return; }
      }
    }
    const t = e.target.closest('button,[data-dgo],[data-dver],[data-nav],[data-open],[data-close],[data-closemodal],[data-selv],[data-tres],[data-proj],[data-modal],[data-newrule],[data-notefor],[data-cyclecolor],[data-pcolor],[data-colcolor],[data-switcher],[data-settheme],[data-accent],[data-sort],[data-lightbox],[data-closelightbox],[data-goversion],[data-codesok],[data-phonecol],[data-vback],.claude-status');
    if (!t) { if (st.colMenu || st.switcher) { st.colMenu = null; st.switcher = false; render(); } return; }
    if (t.dataset.phonecol !== undefined) { st.shut[shutKey(t.dataset.phonecol)] = !isShut(t.dataset.phonecol); render(); return; }
    if (PHONE() && t.dataset.selv !== undefined) st.vopen = true;
    if (PHONE() && (t.dataset.nav !== undefined || t.dataset.vback !== undefined)) { st.vopen = false; if (t.dataset.vback !== undefined) { render(); return; } }
    if (t && t.dataset.codesok !== undefined) { const c = st.codes; st.modal = null; act(() => Api.call('updateProject', st.project, { prefixes: { [c.k]: c.to }, rename: true }), `Codici cambiati in ${c.to}`); return; }
    if (t.closest('form') && t.type === 'submit') return;
    const d = t.dataset;
    if (d.firstproj !== undefined) { // #021
      const name = $('[name="fp_name"]').value.trim(); if (!name) { toast('Scrivi il nome del progetto', true); render(); return; }
      try { const p = await Api.call('createProject', { name, model: $('[name="fp_model"]').value }); st.project = p.id; st.page = 'board'; await load(); } catch (err) { toast(err.message, true); }
      render(); return;
    }
    if (d.switcher !== undefined) { st.switcher = !st.switcher; st.colMenu = null; render(); return; }
    if (d.colmenu) { st.colMenu = st.colMenu === d.colmenu ? null : d.colmenu; st.switcher = false; render(); return; }
    if (d.colcolor) { const list = cols(st.boardType).map((c) => (c.id === d.colcolor ? { ...c, color: d.k } : { ...c })); st.colMenu = null; saveColumns(st.boardType, list); return; }
    if (d.cyclecolor) { const keys = Object.keys(COLOR_VAR); const list = cols(st.psType).map((c) => (c.id === d.cyclecolor ? { ...c, color: keys[(keys.indexOf(c.color) + 1) % keys.length] } : { ...c })); saveColumns(st.psType, list); return; }
    if (d.colmove) { st.colMenu = null; moveCol(st.page === 'project' ? st.psType : st.boardType, d.colmove, +d.dir); return; }
    if (d.colhide || d.colshow) { const type = st.page === 'project' ? st.psType : st.boardType; const id = d.colhide || d.colshow; st.colMenu = null; saveColumns(type, cols(type).map((c) => (c.id === id ? { ...c, hidden: !!d.colhide } : { ...c }))); return; }
    if (d.coldel) { const type = st.page === 'project' ? st.psType : st.boardType; st.colMenu = null; saveColumns(type, cols(type).filter((c) => c.id !== d.coldel).map((c) => ({ ...c }))); return; }
    if (d.addcol !== undefined) { addColumn(st.page === 'project' ? st.psType : st.boardType); return; }
    if (d.rename) { st.renaming = d.rename; st.colMenu = null; render(); const inp = $('.col-rename'); inp.focus(); inp.select(); return; }
    if (d.calmonth) { st.calMonth = d.calmonth; render(); return; } // IMPR-075
    if (d.calview) { st.calView = d.calview; LS.set('overall.calView', d.calview); if (d.calview === 'month' && st.calWeek) st.calMonth = st.calWeek.slice(0, 7); render(); return; } // IMPR-077
    if (d.calweekof) { st.calView = 'week'; LS.set('overall.calView', 'week'); st.calWeek = d.calweekof === 'oggi' ? null : d.calweekof; render(); return; }
    if (d.calsetcolor) { const pid = st.calColorFor; st.calColorFor = null; act(() => Api.call('updateProject', pid, { color: d.calsetcolor }), 'Colore cambiato'); return; }
    if (d.evdone) { const ev = (D.events || []).find((x) => String(x.id) === d.evdone); if (ev) { if (!ev.done) playSound('item'); act(() => Api.call('updateEvent', ev.id, { done: !ev.done })); } return; }
    if (d.evopen) { st.evEdit = +d.evopen; st.modal = 'event'; render(); return; }
    if (d.calnew) {
      const at = st.calAddFor; st.calAddFor = null;
      if (d.calnew === 'versione') { st.modal = 'newVersion'; st.nvStatus = null; st.nvFromCal = { day: at.day, project: st.calProj && st.calProj !== '_me' ? st.calProj : st.project }; }
      else { st.evEdit = null; st.evNew = { kind: d.calnew, day: at.day, project: st.calProj === '_me' ? '' : st.calProj || st.project }; st.modal = 'event'; }
      render(); return;
    }
    if (d.evdel) { const id = +d.evdel; const r = await act(() => Api.call('deleteEvent', id), (x) => `Eliminata: ${x.eliminata}`); if (r) { st.modal = null; st.evEdit = null; render(); } return; }
    if (d.dashtab) { st.dashTab = d.dashtab; LS.set('overall.dashTab', d.dashtab); render(); return; } // IMPR-076
    if (d.dashdays) { st.dashDays = +d.dashdays; LS.set('overall.dashDays', d.dashdays); render(); return; }
    if (d.dashproj !== undefined) { st.dashProj = d.dashproj; LS.set('overall.dashProj', d.dashproj); render(); return; }
    if (d.dashedit !== undefined) { st.dashEdit = !st.dashEdit; render(); return; }
    if (d.dwtoggle) { const tab = st.dashTab || 'panoramica'; const l = dashLayout(); const w = dashWidgets(tab); const h = new Set(w.hidden); if (h.has(d.dwtoggle)) h.delete(d.dwtoggle); else h.add(d.dwtoggle); l[tab] = { order: w.order, hidden: [...h] }; saveDashLayout(l); render(); return; }
    if (d.calproj !== undefined) { st.calProj = d.calproj; LS.set('overall.calProj', d.calproj); render(); return; }
    if (d.dgo || d.dver) { // IMPR-056: dalla Dashboard alla scheda o alla versione, anche in un altro progetto
      const pid = d.dgo || d.dver;
      if (pid !== st.project) { st.project = pid; st.selVersion = null; st.boardVersion = ''; st.listVersion = ''; st.testArea = ''; await load(); }
      st.modal = null; st.editVersion = false;
      if (d.dgo) { st.page = 'board'; st.boardType = item(d.code)?.type || st.boardType; st.open = d.code; }
      else { st.open = null; st.page = 'versions'; st.selVersion = d.vid; }
      render(); return;
    }
    if (d.proj) {
      st.switcher = false; st.colMenu = null;
      if (d.proj !== st.project) { st.project = d.proj; st.open = null; st.selVersion = null; st.boardVersion = ''; st.listVersion = ''; st.testArea = ''; await load(); }
      if (d.go) st.page = d.go; else if (['projects', 'settings'].includes(st.page)) st.page = 'board';
      render(); return;
    }
    if (d.modal !== undefined) {
      st.switcher = false;
      if (d.modal === 'share') { st.lastInvite = null; st.modal = 'share'; render(); loadMembers(true); return; }
      if (d.modal === 'archive') { st.modal = 'archive'; render(); return; }
      if (String(d.modal).startsWith('newItem:')) { st.newImgs = []; st.fromIdea = null; st.nvInline = false; st.dupes = []; }
      if (d.modal === 'newVersion') { st.nvStatus = null; st.nvFromCal = null; }
      st.modal = d.modal || null; render(); return;
    }
    if (d.closemodal !== undefined) { animateOut(() => { st.dupes = []; st.quickShot = false; st.modal = null; st.fromIdea = null; st.newImgs = []; st.nvInline = false; st.schedFor = null; st.quickVerFor = null; st.nvFromCal = null; render(); }); return; }
    if (d.pstype) { st.psType = d.pstype; render(); return; }
    if (d.pcolor) { act(() => Api.call('updateProject', st.project, { color: d.pcolor })); return; }
    if (d.archive !== undefined) { st.modal = 'archive'; render(); return; }
    if (d.archiveconfirm !== undefined) {
      const name = P().name;
      const r = await act(() => Api.call('updateProject', st.project, { archived: true }), `${name} archiviato`);
      if (r) { st.modal = null; st.project = ''; await load(); await refreshApp(); st.page = 'projects'; render(); }
      return;
    }
    if (d.deleteproject !== undefined) {
      const name = P().name; const id = st.project;
      try { await Api.app('backupBeforeDelete'); } catch { /* nel browser di prova non c'è */ }
      const r = await act(() => Api.call('deleteProject', id), `${name} eliminato`);
      if (r) { st.modal = null; st.project = ''; st.page = 'projects'; await load(); render(); }
      return;
    }
    if (d.drawstart !== undefined) { st.draw = { tool: LS.get('overall.drawTool', 'circle'), marks: [] }; render(); return; }
    if (d.drawtool) { st.draw.tool = d.drawtool; LS.set('overall.drawTool', d.drawtool); for (const b of $$('[data-drawtool]')) b.classList.toggle('on', b.dataset.drawtool === d.drawtool); return; }
    if (d.drawundo !== undefined) { st.draw.marks.pop(); render(); return; }
    if (d.drawcancel !== undefined) { st.draw = null; render(); return; }
    if (d.drawsave !== undefined) { await saveDraw(); return; }
    if (d.closelightbox !== undefined) { st.lightbox = null; render(); return; }
    if (d.lightbox) { st.draw = null; st.lightbox = isNaN(+d.lightbox) ? d.lightbox : +d.lightbox; render(); return; }
    if (d.delimg) { const code = st.open; await act(() => Api.call('deleteImage', st.project, +d.delimg), 'Immagine tolta'); delete st.imgs[code]; render(); return; }
    if (d.delvideo) { e.stopPropagation(); const code = st.open; await act(() => Api.call('deleteVideo', st.project, +d.delvideo), 'Video tolto'); delete st.vids[code]; render(); return; }
    if (d.delnewimg) { st.newImgs = st.newImgs.filter((x) => x.id !== d.delnewimg); render(); return; }
    if (d.vok) { act(() => Api.call('verify', st.project, d.vok, true), `${d.vok}: funziona ✓`); return; }
    if (d.vko) { st.vfail = d.vko; render(); const ta = $('.vc-fail textarea'); if (ta) ta.focus(); return; }
    if (d.undo !== undefined) { doUndo(); return; }
    if (d.redo !== undefined) { doRedo(); return; }
    if (d.vcancel !== undefined) { st.vfail = null; render(); return; }
    if (d.editidea) { st.editIdea = +d.editidea; render(); const ta = $('.idea.editing textarea'); if (ta) { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); } return; }
    if (d.delidea) { const r = await act(() => Api.call('deleteIdea', st.project, +d.delidea), 'Idea eliminata'); if (r) { st.editIdea = null; render(); } return; }
    if (d.ideaimp) { st.fromIdea = +d.ideaimp; st.newImgs = []; st.nvInline = false; st.modal = 'newItem:improvement'; render(); return; }
    if (d.remindgo !== undefined) { const r = st.reminder; st.reminder = null; if (r) { st.page = r.page; if (r.version) st.selVersion = r.version; } render(); return; }
    if (d.dupeopen) { st.modal = null; st.dupes = []; st.newImgs = []; st.nvInline = false; st.open = d.dupeopen; render(); return; }
    if (d.applyplan !== undefined) { act(() => Api.call('applyPlan', st.project, st.selVersion), 'Piano accettato: è nei dettagli della versione'); return; }
    if (d.dropplan !== undefined) { act(() => Api.call('dropPlan', st.project, st.selVersion), 'Piano tolto'); return; }
    if (d.skipday) { act(() => Api.call('skipReport', st.project, d.skipday), 'Avviso tolto'); return; }
    if (d.reminddismiss !== undefined) { st.reminder = null; render(); return; }
    if (d.drive) { const i = APP.drive || {}; const patch = d.drive === 'on' ? { enabled: true } : d.drive === 'off' ? { enabled: false } : d.drive === 'sum1' ? { summary: true } : { summary: false }; try { await Api.app('setDrive', patch); } catch (err) { toast(err.message, true); } void i; await refreshApp(); render(); return; }
    if (d.quickbug) { await Api.app('setQuickBug', d.quickbug === '1').catch(() => {}); await refreshApp(); render(); return; }
    if (d.setsize !== undefined) { const code = t.closest('[data-sizefor]')?.dataset.sizefor; if (code) act(() => Api.call('updateItemUndoable', st.project, code, { size: d.setsize }), d.setsize ? `${code}: dimensione ${d.setsize}` : `${code}: dimensione tolta`, UNDO); return; }
    if (d.notestab) { st.notesTab = d.notestab; st.editUserNotes = null; render(); return; }
    if (d.editunotes !== undefined) { st.editUserNotes = d.editunotes || null; render(); return; }
    if (d.copyunotes) { const v = D.versions.find((x) => x.vid === d.copyunotes); try { await navigator.clipboard.writeText((v && v.user_notes) || ''); toast('Note per gli utenti copiate'); } catch { toast('Non riesco a copiare: seleziona il testo e premi Ctrl+C', true); } render(); return; }
    if (d.copyweb !== undefined) { try { if (APP.electron) await Api.app('copyText', WEB_MCP_URL); else await navigator.clipboard.writeText(WEB_MCP_URL); toast('Indirizzo copiato: incollalo in Claude › Impostazioni › Connettori'); } catch { toast('Non riesco a copiare: seleziona l\'indirizzo e premi Ctrl+C', true); } render(); return; } // IMPR-068
    if (d.copynotes) { try { await navigator.clipboard.writeText(D.releaseNotes[d.copynotes] || ''); toast('Note di rilascio copiate'); } catch { toast('Non riesco a copiare: seleziona il testo e premi Ctrl+C', true); } render(); return; }
    if (d.noicon !== undefined) { act(() => Api.call('updateProject', st.project, { icon: '' }), 'Icona tolta'); return; }
    if (d.motion) { st.motion = d.motion; LS.set('planvex.motion', d.motion); render(); return; }
    if (d.sound) { st.sound = d.sound; LS.set('overall.sound', d.sound); if (d.sound === 'on') playSound('item'); render(); return; } // IMPR-061
    if (d.accent) { st.accent = d.accent; LS.set('planvex.accent', d.accent); render(); return; }
    if (d.update) { updateAction(d.update); return; }
    if (d.unarchive) { await act(() => Api.call('updateProject', d.unarchive, { archived: false }), 'Progetto riaperto'); await refreshApp(); render(); return; }
    if (d.res) { act(() => Api.call('updateTest', st.project, d.t, { result: d.res })); return; }
    if (d.tbug) { const r = await act(() => Api.call('createBugFromTest', st.project, d.tbug), (b) => `${b.code} creato dal test ${d.tbug}`); if (r) { st.open = r.code; render(); } return; }
    if (d.notefor) { st.noteFor = d.notefor; render(); const n = $('.note-input'); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } return; }
    if (d.newrule !== undefined) { st.page = 'project'; st.editRule = 'new'; render(); const i = $('[data-form="rule"] input'); if (i) { i.scrollIntoView({ block: 'center' }); i.focus(); } return; }
    if (d.editrule) { st.editRule = +d.editrule; render(); return; }
    if (d.delrule) { const r = await act(() => Api.call('deleteRule', st.project, +d.delrule), 'Regola eliminata'); if (r) { st.editRule = null; render(); } return; }
    if (d.canceledit !== undefined) { st.editRule = null; st.editVersion = false; st.editIdea = null; render(); return; }
    if (d.editversion !== undefined) { st.editVersion = true; render(); return; }
    if (d.delversion !== undefined) { const r = await act(() => Api.call('deleteVersion', st.project, st.selVersion), 'Versione eliminata'); if (r) { st.editVersion = false; st.selVersion = null; await load(); render(); } return; }
    if (d.scriptdone) { act(() => Api.call('updateVersion', st.project, st.selVersion, { script_done: d.scriptdone === '1' })); return; }
    if (d.delitem) { const r = await act(() => Api.call('deleteItemUndoable', st.project, d.delitem), `${d.delitem} eliminato`, UNDO); if (r) { st.open = null; st.modal = null; render(); } return; }
    if (d.settheme) { st.theme = d.settheme; LS.set("planvex.theme", d.settheme); render(); return; }
    if (d.tray) { await Api.app('setTray', d.tray === '1'); await refreshApp(); render(); return; }
    if (d.newsclose !== undefined || d.newsgo !== undefined) {
      if (APP.news) { Api.app('newsSeen').catch(() => {}); APP.news = null; }
      st.modal = null; st.newsShow = null; if (d.newsgo !== undefined) { st.page = 'verify'; st.open = null; }
      render(); return;
    }
    if (d.newsopen !== undefined) { const all = await Api.app('changelog').catch(() => []); st.newsShow = all.find((c) => c.version === APP.version) || all[0] || null; if (st.newsShow) { st.modal = 'news'; render(); } return; }
    if (d.togglebeta !== undefined) { st.hideBeta = !st.hideBeta; LS.set('overall.hideBeta', st.hideBeta ? '1' : ''); render(); return; } // IMPR-070
    if (d.login !== undefined) {
      st.loggingIn = true; st.loginError = null; render();
      try { APP.account = await Api.app('login'); await refreshApp(); await load(); } catch (err) { st.loginError = err.message; }
      st.loggingIn = false; render(); return;
    }
    if (d.syncdetails !== undefined) { st.syncDetails = st.syncDetails ? null : await Api.app('syncDetails').catch((err) => { toast(err.message, true); return null; }); render(); return; }
    if (d.syncnow !== undefined) { APP.account = await Api.app('syncNow').catch(() => APP.account); render(); return; }
    if (d.memberdel) { try { st.members[st.project] = await Api.app('removeMember', st.project, d.memberdel); } catch (err) { toast(err.message, true); } render(); return; }
    if (d.unshare !== undefined) { try { st.members[st.project] = await Api.app('unshare', st.project); st.lastInvite = null; toast('Condivisione rimossa: il progetto è di nuovo solo tuo'); } catch (err) { toast(err.message, true); } render(); return; }
    if (d.copyinvite) { try { await Api.app('copyText', await Api.app('inviteText', st.project, d.copyinvite)); toast('Invito copiato: incollalo dove vuoi'); } catch (err) { toast(err.message, true); } render(); return; }
    if (d.logout !== undefined) { await Api.app('logout').catch(() => {}); await refreshApp(); render(); return; }
    if (d.app) { appAction(d.app); return; }
    st.colMenu = null; st.switcher = false;
    if (d.nav) { st.page = d.nav; st.open = null; st.editVersion = false; st.editRule = null; }
    else if (t.classList.contains('claude-status')) { st.page = 'settings'; }
    else if (d.btype) { st.boardType = d.btype; st.boardVersion = ''; }
    else if (d.ltype !== undefined) st.listType = d.ltype;
    else if (d.sort) st.sort = st.sort[0] === d.sort ? [d.sort, -st.sort[1]] : [d.sort, 1];
    else if (d.open) { if (!item(d.open)) return; st.open = d.open; st.modal = null; }
    else if (d.close !== undefined) { animateOut(() => { st.open = null; if (st.modal === 'confirmDelete') st.modal = null; render(); }); return; }
    else if (d.expand) st.expanded[d.expand] = true;
    else if (d.selv) { st.selVersion = d.selv; st.editVersion = false; }
    else if (d.tarea !== undefined) st.testArea = d.tarea;
    else if (d.tres) st.testResult = st.testResult === d.tres ? '' : d.tres;
    else if (d.goversion) { st.page = 'versions'; const v = D.versions.find((x) => x.number === d.goversion); if (v) st.selVersion = v.vid; st.open = null; }
    else return;
    render();
  });

  async function appAction(name) {
    try {
      if (name === 'restore') {
        const file = await Api.app('pickRestoreFile');
        if (!file) return;
        st.restoreFile = file; st.modal = 'restore'; render(); return;
      }
      if (name === 'restoreConfirm') {
        await Api.app('restore', st.restoreFile);
        st.modal = null; await load(); await refreshApp(); toast('Backup ripristinato'); render(); return;
      }
      const msg = await Api.app(name, st.project);
      await refreshApp();
      if (msg) toast(msg);
      render();
    } catch (e) { toast(e.message, true); render(); }
  }

  // #003: prima l'immagine veniva aperta con un indirizzo «blob:», che le regole di sicurezza
  // della pagina (img-src 'self' data:) bloccano: ogni PNG risultava «non valido».
  function readIcon(file) {
    return new Promise((resolve, reject) => {
      const fail = () => reject(new Error('Questa immagine non si apre: prova con un PNG o un JPG.'));
      const fr = new FileReader();
      fr.onerror = fail;
      fr.onload = () => {
        const img = new Image();
        img.onload = () => {
          const c = document.createElement('canvas'); c.width = c.height = 256;
          const x = c.getContext('2d'); const s = Math.min(img.width, img.height);
          x.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 256, 256);
          resolve(c.toDataURL('image/png'));
        };
        img.onerror = fail;
        img.src = fr.result;
      };
      fr.readAsDataURL(file);
    });
  }
  // IMPR-025: immagini nelle schede. Le foto grandi vengono rimpicciolite (lato lungo 1600 px) per non appesantire il database.
  function readImage(file) {
    return new Promise((resolve, reject) => {
      if (!/^image\/(png|jpeg|webp|gif)$/.test(file.type)) { reject(new Error('Si possono allegare solo immagini PNG, JPG, WebP o GIF.')); return; }
      const fr = new FileReader();
      fr.onerror = () => reject(new Error('Questa immagine non si apre.'));
      fr.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Questa immagine non si apre.'));
        img.onload = () => {
          const max = 1600; const k = Math.min(1, max / Math.max(img.width, img.height));
          if (k === 1 && fr.result.length < 1500000) { resolve(fr.result); return; }
          const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          let out = c.toDataURL('image/png');
          if (out.length > 1500000) out = c.toDataURL('image/jpeg', 0.86);
          resolve(out);
        };
        img.src = fr.result;
      };
      fr.readAsDataURL(file);
    });
  }
  /* IMPR-072: i video si allegano così come sono (MP4, WebM o MOV), fino al limite del programma (10 MB). */
  const VIDEO_TYPES = /^video\/(mp4|webm|quicktime)$/;
  const isVideoFile = (f) => VIDEO_TYPES.test(f.type) || /\.(mp4|webm|mov)$/i.test(f.name || '');
  function readVideo(file) {
    return new Promise((resolve, reject) => {
      const max = (D && D.maxVideoMb) || 10;
      if (file.size > max * 1024 * 1024) { reject(new Error(`Il video «${file.name}» è di ${(file.size / 1048576).toFixed(1).replace('.', ',')} MB: il massimo è ${max} MB. Accorcialo o registralo più piccolo.`)); return; }
      const mime = VIDEO_TYPES.test(file.type) ? file.type : /\.webm$/i.test(file.name) ? 'video/webm' : /\.mov$/i.test(file.name) ? 'video/quicktime' : 'video/mp4';
      const fr = new FileReader();
      fr.onerror = () => reject(new Error('Questo video non si apre.'));
      fr.onload = () => resolve(String(fr.result).replace(/^data:[^;,]*/, `data:${mime}`));
      fr.readAsDataURL(file);
    });
  }
  const mediaCount = (list) => {
    const nv = list.filter((m) => (m.data ? isVid(m) : isVideoFile(m))).length, ni = list.length - nv;
    return [ni ? `${ni} ${ni === 1 ? 'immagine' : 'immagini'}` : '', nv ? `${nv} video` : ''].filter(Boolean).join(' e ');
  };
  async function addImages(files, where) {
    let ok = 0; const added = [];
    for (const f of files) {
      try {
        const video = isVideoFile(f);
        if (!video && !/^image\//.test(f.type)) throw new Error('Si possono allegare immagini (PNG, JPG, WebP, GIF) e video (MP4, WebM, MOV).');
        if (video && where !== 'new') toast(`Carico il video «${f.name}»…`);
        const data = video ? await readVideo(f) : await readImage(f);
        if (where === 'new') st.newImgs.push({ id: 'n' + Date.now() + Math.random().toString(36).slice(2, 5), data, name: video ? f.name : undefined });
        else {
          const code = st.open;
          if (video) { await Api.call('addVideo', st.project, code, data, f.name); delete st.vids[code]; } else { await Api.call('addImage', st.project, code, data); delete st.imgs[code]; }
          await load();
        }
        ok++; added.push(f);
      } catch (err) { toast(err.message, true); }
    }
    if (where !== 'new' && ok) toast(`${mediaCount(added).replace(/^1 immagine$/, 'Immagine').replace(/^1 video$/, 'Video')} ${ok === 1 ? 'aggiunt' + (isVideoFile(added[0]) ? 'o' : 'a') : 'aggiunti'}`);
    render();
  }
  document.addEventListener('paste', (e) => {
    const files = [...(e.clipboardData ? e.clipboardData.items : [])].filter((i) => i.kind === 'file' && (i.type.startsWith('image/') || VIDEO_TYPES.test(i.type))).map((i) => i.getAsFile()).filter(Boolean);
    if (!files.length) return;
    if (st.modal && st.modal.startsWith('newItem:')) { e.preventDefault(); addImages(files, 'new'); return; }
    if (st.open && !st.modal) { e.preventDefault(); addImages(files, 'item'); }
  });
  document.addEventListener('change', (e) => {
    const el = e.target;
    if (el.dataset.iconfile !== undefined && el.files && el.files[0]) { readIcon(el.files[0]).then((icon) => act(() => Api.call('updateProject', st.project, { icon }), 'Icona aggiornata')).catch((err) => { toast(err.message, true); render(); }); return; }
    if (el.dataset.imgfile !== undefined && el.files && el.files.length) { addImages([...el.files], 'item'); return; }
    if (el.dataset.newimgfile !== undefined && el.files && el.files.length) { addImages([...el.files], 'new'); return; }
    const id = el.id;
    if (id === 'evproj') { // IMPR-077: le versioni del progetto scelto
      const sel = $('#evver'); const vs = el.value ? (D.calendarVersions || {})[el.value] || [] : [];
      sel.innerHTML = `<option value="">Nessuna</option>${vs.map((n) => `<option>${esc(n)}</option>`).join('')}`; sel.disabled = !el.value; return;
    }
    if (id === 'nvstatus') { st.nvStatus = el.value.startsWith('Pubblicata') ? 'Pubblicata' : el.value; render(); return; }
    if (id === 'bver') { st.boardVersion = el.value; render(); return; }
    if (id === 'lstatus') { st.listStatus = el.value; render(); return; }
    if (id === 'lver') { st.listVersion = el.value; render(); return; }
    if (id === 'lprio') { st.listPrio = el.value; render(); return; }
    if (el.dataset.nvsel !== undefined) { const on = el.value === '__new__'; if (on !== st.nvInline) { st.nvInline = on; render(); const n = $('[name="nv_number"]'); if (on && n) { n.focus(); n.select(); } } return; }
    if (el.dataset.memberrole) { Api.app('setRole', st.project, el.dataset.memberrole, el.value).then((ms) => { st.members[st.project] = ms; toast('Ruolo cambiato'); render(); }).catch((err) => { toast(err.message, true); render(); }); return; }
    if (el.closest('[data-form]')) return;
    if (el.dataset.renamecol) { const v = el.value.trim(); st.renaming = null; if (!v) { render(); return; } saveColumns(st.boardType, cols(st.boardType).map((c) => (c.id === el.dataset.renamecol ? { ...c, name: v } : { ...c }))); return; }
    if (el.dataset.colname) { saveColumns(st.psType, cols(st.psType).map((c) => (c.id === el.dataset.colname ? { ...c, name: el.value.trim() } : { ...c }))); return; }
    if (el.dataset.colrole) { saveColumns(st.psType, cols(st.psType).map((c) => (c.id === el.dataset.colrole ? { ...c, role: el.value } : { ...c }))); return; }
    if (el.dataset.accname) { Api.app('setName', el.value).then(async () => { await refreshApp(); toast('Nome salvato'); render(); }).catch((err) => { toast(err.message, true); render(); }); return; }
    if (el.dataset.pf) { act(() => Api.call('updateProject', st.project, { [el.dataset.pf]: el.value }), 'Salvato'); return; }
    if (el.dataset.prefix) { // IMPR-079: se ci sono già schede di quel tipo, prima si chiede
      const k = el.dataset.prefix; const from = P().prefixes[k]; const to = el.value.trim();
      const n = k === 'test' ? D.tests.length : D.items.filter((x) => x.type === k).length;
      if (to && to !== from && n) { st.codes = { k, from, to, n }; st.modal = 'codes'; render(); return; }
      act(() => Api.call('updateProject', st.project, { prefixes: { [k]: to } }), 'Codici salvati'); return;
    }
    if (el.dataset.note) { const code = el.dataset.note; st.noteFor = null; act(() => Api.call('updateTest', st.project, code, { notes: el.value })); return; }
    if (el.dataset.f && st.open) {
      const v = el.value;
      const field = el.dataset.f;
      const x = item(st.open);
      // IMPR-040: versione nuova al volo
      if (field === 'version' && v === '__new__') { st.quickVerFor = x.code; st.modal = 'quickVersion'; render(); const n = $('[name="nv_number"]'); if (n) n.select(); return; }
      // #009: in Scheduled senza versione → prima chiede la versione
      if (field === 'status' && colOf(x.type, v).role === 'versione' && !x.version) { askSchedule(x.code, v); return; }
      updItem(st.open, { [field]: v === '' && field !== 'title' && field !== 'resolution' ? null : v });
    }
  });
  document.addEventListener('input', (e) => {
    if (e.target.id === 'q') { st.q = e.target.value; const pos = e.target.selectionStart; render(); const q = $('#q'); q.focus(); q.setSelectionRange(pos, pos); }
    if (e.target.classList.contains('autosize')) autosize(e.target);
    if (e.target.closest('[data-form="newItem"]') && ['title', 'text'].includes(e.target.name)) checkDupes();
  });

  // ------------------------------------------------------------ IMPR-059: ricerca rapida (Ctrl+K)
  const CMD_PAGES = [['board', 'Bacheca', I.board], ['verify', 'Da provare', I.verify], ['list', 'Elenco', I.list], ['ideas', 'Idee', I.idea], ['versions', 'Versioni e roadmap', I.road], ['journal', 'Diario', I.journal], ['stats', 'Statistiche', I.chart], ['project', 'Impostazioni progetto', I.sliders], ['dashboard', 'Dashboard Progetti', I.dash], ['calendar', 'Calendario', I.cal], ['projects', 'Tutti i progetti', I.grid], ['settings', 'Impostazioni', I.gear]];
  const cmd = { el: null, rows: [], sel: 0, seq: 0 };
  const fold = (t) => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  function cmdClose() { if (cmd.el) { cmd.el.remove(); cmd.el = null; } }
  function cmdOpen() {
    if (cmd.el) { cmdClose(); return; }
    const el = document.createElement('div');
    el.className = 'cmdk';
    el.innerHTML = `<div class="cmdk-scrim"></div><div class="cmdk-box" role="dialog" aria-label="Ricerca rapida"><label class="cmdk-in">${I.search}<input placeholder="Cerca una scheda, una versione, un'idea o una pagina" autocomplete="off" spellcheck="false"><kbd>Esc</kbd></label><div class="cmdk-list" role="listbox"></div><div class="cmdk-foot">↑ ↓ per scegliere · Invio per aprire · Esc per chiudere</div></div>`;
    document.documentElement.appendChild(el);
    cmd.el = el; cmd.sel = 0;
    const input = el.querySelector('input');
    el.querySelector('.cmdk-scrim').addEventListener('click', cmdClose);
    input.addEventListener('input', () => cmdSearch(input.value));
    el.querySelector('.cmdk-list').addEventListener('click', (e) => { const b = e.target.closest('[data-i]'); if (b) cmdGo(cmd.rows[+b.dataset.i]); });
    el.querySelector('.cmdk-list').addEventListener('mousemove', (e) => { const b = e.target.closest('[data-i]'); if (b && +b.dataset.i !== cmd.sel) { cmd.sel = +b.dataset.i; cmdPaint(); } });
    input.focus();
    cmdSearch('');
  }
  async function cmdSearch(q) {
    const my = ++cmd.seq;
    const words = fold(q).split(/\s+/).filter(Boolean);
    const pages = CMD_PAGES.filter(([, name]) => words.every((w) => fold(name).includes(w)));
    let found = { items: [], versions: [], ideas: [] };
    if (words.length) found = await Api.call('search', q.trim()).catch(() => found);
    if (my !== cmd.seq || !cmd.el) return;
    const rows = [];
    const pageRows = pages.map(([page, name, ico]) => ({ group: 'Pagine', kind: 'page', page, title: name, ico }));
    if (words.length && pages.some(([, name]) => fold(name).startsWith(words[0]))) rows.push(...pageRows); // scrivendo il nome di una pagina, la pagina viene prima
    for (const x of found.items) rows.push({ group: 'Schede', kind: 'item', ...x });
    for (const x of found.versions) rows.push({ group: 'Versioni', kind: 'version', ...x });
    for (const x of found.ideas) rows.push({ group: 'Idee', kind: 'idea', ...x });
    if (!rows.some((r) => r.kind === 'page')) rows.push(...pageRows);
    cmd.rows = rows; cmd.sel = 0; cmd.q = q.trim();
    cmdPaint();
  }
  function cmdPaint() {
    if (!cmd.el) return;
    const list = cmd.el.querySelector('.cmdk-list');
    if (!cmd.rows.length) { list.innerHTML = `<div class="cmdk-empty">Nessun risultato per ${esc(cmd.q)}</div>`; return; }
    let last = ''; let html = '';
    cmd.rows.forEach((r, i) => {
      if (r.group !== last) { html += `<div class="cmdk-h">${r.group}</div>`; last = r.group; }
      const sub = r.kind === 'item' ? [r.projectName, r.status].filter(Boolean).join(' · ') : r.kind === 'version' ? [r.projectName, r.status].filter(Boolean).join(' · ') : r.projectName || '';
      const lead = r.kind === 'item' ? `<span class="code ${r.type === 'bug' ? 'bug' : ''}">${esc(r.code)}</span>` : r.kind === 'version' ? `<span class="code">${esc(r.number || 'idea')}</span>` : `<span class="cmdk-ico">${r.kind === 'idea' ? I.idea : r.ico}</span>`;
      html += `<button type="button" class="cmdk-row ${i === cmd.sel ? 'on' : ''}" role="option" data-i="${i}">${lead}<span class="tt clamp1">${esc(r.title)}</span>${sub ? `<span class="cmdk-sub">${esc(sub)}</span>` : ''}</button>`;
    });
    list.innerHTML = html;
    list.querySelector('.cmdk-row.on')?.scrollIntoView({ block: 'nearest' });
  }
  async function cmdGo(r) {
    if (!r) return;
    cmdClose();
    if (r.project && r.project !== st.project) { st.project = r.project; st.selVersion = null; st.boardVersion = ''; st.listVersion = ''; st.testArea = ''; await load(); }
    st.open = null; st.editVersion = false; st.editRule = null; st.modal = null;
    if (r.kind === 'item') st.open = r.code;
    else if (r.kind === 'version') { st.page = 'versions'; st.selVersion = r.vid; }
    else if (r.kind === 'idea') st.page = 'ideas';
    else st.page = r.page;
    render();
  }
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k') { e.preventDefault(); e.stopPropagation(); cmdOpen(); return; }
    if (!cmd.el) return;
    const move = (d) => { e.preventDefault(); e.stopPropagation(); if (cmd.rows.length) { cmd.sel = (cmd.sel + d + cmd.rows.length) % cmd.rows.length; cmdPaint(); } };
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cmdClose(); }
    else if (e.key === 'ArrowDown') move(1);
    else if (e.key === 'ArrowUp') move(-1);
    else if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); cmdGo(cmd.rows[cmd.sel]); }
  }, true);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (st.draw) { st.draw = null; render(); return; }
      if (st.lightbox) { st.lightbox = null; render(); return; }
      if (st.renaming) { st.renaming = null; render(); return; }
      if (st.modal && st.modal !== 'confirmDelete') { animateOut(() => { st.modal = null; st.dupes = []; render(); }); return; }
      if (st.open) { animateOut(() => { st.open = null; st.modal = null; render(); }); return; }
      if (st.colMenu || st.switcher) { st.colMenu = null; st.switcher = false; render(); }
    }
    if (st.draw && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); st.draw.marks.pop(); render(); return; }
    // IMPR-058: Ctrl+Z annulla l'ultima azione sulle schede; dentro un campo di testo resta l'annulla del testo
    const kz = e.key.toLowerCase();
    if ((e.ctrlKey || e.metaKey) && !e.altKey && (kz === 'z' || (kz === 'y' && !e.shiftKey)) && !st.draw && !st.lightbox && !(st.modal && st.modal !== 'confirmDelete')) {
      const tg = e.target; if (tg && (tg.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName))) return;
      e.preventDefault();
      if (kz === 'z' && !e.shiftKey) doUndo(); else doRedo(); // IMPR-074: Ctrl+Y o Ctrl+Maiusc+Z
      return;
    }
    if (e.key === 'Enter' && e.target.dataset && e.target.dataset.renamecol) e.target.blur();
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { const f = e.target.closest('form'); if (f) f.requestSubmit(); }
  });

  // trascinamento: colonne (intestazioni), righe dell'editor colonne, schede
  let drag = null;
  document.addEventListener('dragstart', (e) => {
    const h = e.target.closest && e.target.closest('[data-colhead]');
    const r = e.target.closest && e.target.closest('[data-colrow]');
    const c = e.target.closest && e.target.closest('.card');
    const vr = e.target.closest && e.target.closest('[data-vrow]');
    const nv = e.target.closest && e.target.closest('[data-navitem]');
    const ce = e.target.closest && e.target.closest('[data-calev]'); // IMPR-077
    const cv = e.target.closest && e.target.closest('[data-calv],[data-calbar]'); // IMPR-075
    const dw = st.dashEdit && e.target.closest && e.target.closest('[data-dw]'); // IMPR-076
    if (dw) drag = { kind: 'dw', id: dw.dataset.dw };
    else if (ce) drag = { kind: 'calev', id: +ce.dataset.calev };
    else if (cv) { const [pid, vid] = (cv.dataset.calv || cv.dataset.calbar).split('|'); drag = { kind: cv.dataset.calbar ? 'calbar' : 'calv', id: vid, pid, from: calDayAt(e) }; }
    else if (nv) drag = { kind: 'nav', id: nv.dataset.navitem };
    else if (vr) drag = { kind: 'vrow', id: vr.dataset.vrow };
    else if (h) drag = { kind: 'col', id: h.dataset.colhead };
    else if (r) drag = { kind: 'row', id: r.dataset.colrow };
    else if (c) drag = { kind: 'card', id: c.dataset.code };
    else return;
    e.dataTransfer.effectAllowed = 'move';
    try { e.dataTransfer.setData('text/plain', drag.id); } catch { /* */ }
  });
  document.addEventListener('dragover', (e) => {
    if (!drag) return;
    if (drag.kind === 'dw') { const t = e.target.closest('[data-dw]'); $$('.dw.drop').forEach((x) => x !== t && x.classList.remove('drop')); if (t) { e.preventDefault(); t.classList.add('drop'); } return; } // IMPR-076
    if (drag.kind === 'calv' || drag.kind === 'calbar' || drag.kind === 'calev') { // IMPR-075: si illumina il giorno sotto il puntatore
      const wk = e.target.closest('[data-calweek]'); const day = calDayAt(e);
      $$('.cal-day.drop').forEach((x) => x.classList.remove('drop'));
      if (wk && day) { e.preventDefault(); wk.querySelectorAll('.cal-day')[dayDiff(wk.dataset.calweek, day)]?.classList.add('drop'); }
      return;
    }
    const target = drag.kind === 'nav' ? e.target.closest('[data-navitem]') : drag.kind === 'row' ? e.target.closest('[data-colrow]') : drag.kind === 'vrow' ? e.target.closest('[data-vrow]') : e.target.closest('.col');
    $$('.drop').forEach((x) => x !== target && x.classList.remove('drop'));
    if (target) { e.preventDefault(); target.classList.add('drop'); }
  });
  document.addEventListener('drop', async (e) => {
    if (!drag) return;
    const dg = drag; drag = null;
    $$('.drop').forEach((x) => x.classList.remove('drop'));
    if (dg.kind === 'dw') { // IMPR-076: nuovo ordine dei riquadri della scheda
      const t = e.target.closest('[data-dw]'); if (!t || t.dataset.dw === dg.id) return; e.preventDefault();
      const tab = st.dashTab || 'panoramica', w = dashWidgets(tab), ord = w.order.slice();
      ord.splice(ord.indexOf(t.dataset.dw), 0, ord.splice(ord.indexOf(dg.id), 1)[0]);
      const l = dashLayout(); l[tab] = { order: ord, hidden: [...w.hidden] }; saveDashLayout(l); render(); return;
    }
    if (dg.kind === 'calev') { // IMPR-077: la voce cambia giorno
      const day = calDayAt(e); if (!day) return; e.preventDefault();
      const ev = (D.events || []).find((x) => x.id === dg.id); if (!ev || ev.day === day) return;
      await act(() => Api.call('updateEvent', ev.id, { day }), `${ev.title}: ${fdate(day)}`); return;
    }
    if (dg.kind === 'calv' || dg.kind === 'calbar') { // IMPR-075: nuova data dal Calendario
      const day = calDayAt(e); if (!day) return; e.preventDefault();
      const v = (D.calendar || []).find((x) => x.project === dg.pid && x.vid === dg.id); if (!v) return;
      if (dg.kind === 'calv') {
        if (day === v.day) return;
        await act(() => Api.call('updateVersion', dg.pid, dg.id, { due_date: day }), `${v.projectName} ${v.number}: esce il ${fdate(day)}`);
      } else {
        const n = dayDiff(dg.from || v.day, day); if (!n) return;
        await act(() => Api.call('updateVersion', dg.pid, dg.id, { start_date: addDays(v.start, n), due_date: addDays(v.day, n) }), `${v.projectName} ${v.number}: dal ${fdate(addDays(v.start, n))} al ${fdate(addDays(v.day, n))}`);
      }
      return;
    }
    if (dg.kind === 'nav') {
      const row = e.target.closest('[data-navitem]'); if (!row || row.dataset.navitem === dg.id) return; e.preventDefault();
      const ord = $$('[data-navitem]').map((b) => b.dataset.navitem);
      const from = ord.indexOf(dg.id), to = ord.indexOf(row.dataset.navitem);
      ord.splice(to, 0, ord.splice(from, 1)[0]);
      st.navOrder = ord; LS.set('planvex.navOrder', ord.join(',')); render(); return;
    }
    if (dg.kind === 'vrow') {
      const row = e.target.closest('[data-vrow]'); if (!row || row.dataset.vrow === dg.id) return; e.preventDefault();
      const ord = D.versions.filter((v) => v.status !== 'Pubblicata').map((v) => v.vid);
      const from = ord.indexOf(dg.id), to = ord.indexOf(row.dataset.vrow);
      ord.splice(to, 0, ord.splice(from, 1)[0]);
      act(() => Api.call('reorderVersions', st.project, ord), 'Roadmap riordinata');
      return;
    }
    if (dg.kind === 'row') {
      const row = e.target.closest('[data-colrow]'); if (!row) return; e.preventDefault();
      const list = cols(st.psType).map((c) => ({ ...c }));
      const from = list.findIndex((c) => c.id === dg.id), to = list.findIndex((c) => c.id === row.dataset.colrow);
      if (from === to) return;
      const [m] = list.splice(from, 1); list.splice(to, 0, m); saveColumns(st.psType, list); return;
    }
    const col = e.target.closest('.col'); if (!col) return; e.preventDefault();
    if (dg.kind === 'col') {
      const list = cols(st.boardType).map((c) => ({ ...c }));
      const from = list.findIndex((c) => c.id === dg.id), to = list.findIndex((c) => c.id === col.dataset.col);
      if (from === to) return;
      const [m] = list.splice(from, 1); list.splice(to, 0, m); saveColumns(st.boardType, list); return;
    }
    const x = item(dg.id); const target = col.dataset.col;
    if (!x || x.status === target) return;
    const tc = colOf(x.type, target);
    if (tc.role === 'versione' && !x.version) { askSchedule(x.code, target); return; }
    st.flash = x.code;
    await act(() => Api.call('updateItemUndoable', st.project, x.code, { status: target }), `${x.code} → ${tc.name}`, UNDO);
  });
  function askSchedule(code, status) { st.schedFor = { code, status }; st.nvInline = false; st.modal = 'schedule'; render(); }
  document.addEventListener('dragend', () => { drag = null; $$('.drop').forEach((x) => x.classList.remove('drop')); });

  // ------------------------------------------------------------ aggiornamento automatico
  // Se Claude (o un'altra finestra) cambia il database, l'interfaccia si ricarica da sola.
  let lastVersion = null; let pending = false;
  // si sta scrivendo in un campo (la ricerca in alto non conta)
  // #022: quello che dello stato dell'account cambia la pagina (avviso senza rete, accesso, nome); il resto sta nel riquadro
  let lastShape = null;
  const syncShape = () => { const a = ACC() || {}; return [a.status === 'offline' || a.status === 'error' ? 'off' : a.status === 'signedout' ? 'out' : a.status === 'syncing' && !a.lastSync ? 'first' : 'on', a.name || '', a.profileLoaded ? 1 : 0, a.error || ''].join('|'); };
  const typing = () => !!(document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && document.activeElement.id !== 'q');
  async function poll() {
    try {
      const v = await Api.call('dataVersion');
      if (lastVersion !== null && v !== lastVersion) pending = true;
      lastVersion = v;
      const busy = typing();
      if (pending && (!busy || EMPTY) && !drag) { pending = false; await load(); await refreshApp(); render(); }
    } catch { /* il programma si sta chiudendo */ }
  }
  async function refreshApp() { try { APP = await Api.app('info'); } catch { APP = {}; } }

  window.startPlanvex = async function () {
    const p = new URLSearchParams(location.hash.slice(1));
    FAKE_FRAME = p.get('frame') === '1';
    if (p.get('accent')) st.accent = p.get('accent');
    if (p.get('theme')) st.theme = p.get('theme');
    if (p.get('motion')) st.motion = p.get('motion');
    for (const k of ['page', 'boardType', 'testArea', 'listType', 'psType']) if (p.get(k)) st[k] = p.get(k);
    if (p.get('project')) st.project = p.get('project');
    await refreshApp();
    await load();
    if (p.get('selVersion')) st.selVersion = p.get('selVersion');
    if (p.get('open')) st.open = p.get('open');
    if (p.get('modal')) st.modal = p.get('modal');
    if (p.get('colMenu')) st.colMenu = p.get('colMenu');
    if (p.get('update')) APP.update = { state: p.get('update'), version: '0.1.3', percent: 42 };
    if (window.planvex) window.planvex.on('update-state', async () => { await refreshApp(); render(); });
    // IMPR-022: stato della sincronizzazione; se sono arrivate modifiche degli altri, ricarico i dati
    // #020: mentre scrivi in un campo non si ridisegna la pagina (si perdeva quello che stavi scrivendo):
    // si aggiorna solo il riquadro dell'account; le modifiche arrivate si mostrano appena esci dal campo
    if (window.planvex) window.planvex.on('sync-state', async (extra) => {
      await refreshApp();
      if (extra && extra.dataChanged) { pending = true; st.members = {}; triedMembers.clear(); }
      if (extra && extra.conflicts) toast(`${extra.conflicts === 1 ? 'Un conflitto risolto' : extra.conflicts + ' conflitti risolti'}: lo trovi nello storico della scheda`);
      if ((typing() || drag) && !EMPTY) { const box = $('.acct'); const html = accountBox(); if (box && html) box.outerHTML = html; return; }
      // #022: «Sincronizzo…» → «Sincronizzato» cambia solo il riquadro in basso a sinistra: ridisegnare tutta la pagina
      // a ogni giro faceva saltare su e giù la schermata dopo ogni modifica
      const shape = syncShape();
      if (!pending && !EMPTY && shape === lastShape && st.page !== 'settings') { const box = $('.acct'); const html = accountBox(); if (box && html && box.outerHTML !== html) box.outerHTML = html; return; }
      lastShape = shape;
      if (pending) { pending = false; await load(); }
      render(); if (extra && extra.dataChanged) loadMembers();
    });
    if (APP.migratedFrom) toast(`Benvenuto in Overall, il nuovo nome di ${APP.migratedFrom}: ho portato qui tutti i tuoi dati`);
    else if (APP.justSeeded) toast(`Primo avvio: importati da seed.json ${D.items.filter((x) => x.type === 'improvement').length} migliorie, ${D.items.filter((x) => x.type === 'bug').length} bug, ${D.versions.length} versioni e ${D.tests.length} test`);
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => render());
    if (window.planvex) window.planvex.on('open-item', async (code) => { await load(); if (item(code)) { st.open = code; render(); } });
    // IMPR-033: Ctrl+Shift+B → nuovo bug con la foto dello schermo già allegata
    if (window.planvex) window.planvex.on('quick-bug', (data) => { if (!['board', 'list', 'verify'].includes(st.page)) st.page = 'board'; st.boardType = 'bug'; st.open = null; st.fromIdea = null; st.nvInline = false; st.newImgs = data ? [{ id: 'n' + Date.now(), data }] : []; st.quickShot = !!data; st.modal = 'newItem:bug'; render(); });
    if (window.planvex) window.planvex.on('notify', async (msg) => { await refreshApp(); toast(msg); render(); });
    if (p.get('quickbug')) { st.newImgs = [{ id: 'nq', data: p.get('quickbug') }]; st.quickShot = true; st.modal = 'newItem:bug'; }
    if (p.get('reminder') === '0') st.reminder = null;
    if (p.get('fakeapp')) Object.assign(APP, { electron: true, tray: true, quickBug: { on: true }, version: '0.1.5' }); // solo anteprime nel browser
    render();
    lastVersion = D ? D.dataVersion : null;
    setInterval(poll, 1500);
  };
})();
