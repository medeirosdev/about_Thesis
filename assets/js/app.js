/* =========================================================
   Thesis — workspace app (mock)
   ========================================================= */
(() => {
  /* ---------------- helpers ---------------- */
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fmt = (n) => Number(n).toLocaleString('pt-BR');
  const cap = (s) => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
  const lower1 = (s) => s ? s.charAt(0).toLowerCase() + s.slice(1) : s;
  const last = (name) => name.split(' ').slice(-1)[0];
  const sleepRaw = (ms) => new Promise(r => setTimeout(r, ms));
  const store = {
    get(k, d) { try { const v = localStorage.getItem('thesis:' + k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem('thesis:' + k, JSON.stringify(v)); } catch { /* ignore */ } },
    clear() { try { Object.keys(localStorage).filter(k => k.startsWith('thesis:')).forEach(k => localStorage.removeItem(k)); } catch { /* ignore */ } },
  };
  const ago = (iso) => {
    const s = (Date.now() - new Date(iso).getTime()) / 1000;
    if (s < 60) return 'agora';
    if (s < 3600) return `há ${Math.floor(s / 60)} min`;
    if (s < 86400) return `há ${Math.floor(s / 3600)} h`;
    const d = Math.floor(s / 86400);
    return d === 1 ? 'ontem' : `há ${d} dias`;
  };
  const download = (name, text, type = 'text/plain') => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type }));
    a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 200);
  };
  const copy = async (text, msg = 'Copiado para a área de transferência') => {
    try { await navigator.clipboard.writeText(text); } catch {
      const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select();
      try { document.execCommand('copy'); } catch { /* ignore */ } t.remove();
    }
    toast(msg, 'copy');
  };
  const stripTags = (h) => h.replace(/<[^>]+>/g, '');
  const isTyping = () => { const a = document.activeElement; return a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA' || a.tagName === 'SELECT' || a.isContentEditable); };

  /* ---------------- icons ---------------- */
  const ICONS = {
    plus: '<path d="M12 5v14M5 12h14"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
    users: '<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M17 11a3 3 0 1 0 0-6M22 21a6 6 0 0 0-4-5.6"/>',
    plug: '<path d="M9 2v6M15 2v6M6 8h12v4a6 6 0 0 1-12 0zM12 18v4"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    up: '<path d="M12 19V5M5 12l7-7 7 7"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
    bookmark: '<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    check: '<path d="M5 12l5 5 9-10"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 17l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    paperclip: '<path d="m21.4 11-9.2 9.2a6 6 0 0 1-8.5-8.5l9.2-9.2a4 4 0 0 1 5.7 5.7l-9.2 9.2a2 2 0 0 1-2.8-2.8l8.5-8.5"/>',
    external: '<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    alert: '<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>',
    bulb: '<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/>',
    db: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.7 4 3 9 3s9-1.3 9-3V5M3 12c0 1.7 4 3 9 3s9-1.3 9-3"/>',
    code: '<path d="m16 18 6-6-6-6M8 6l-6 6 6 6"/>',
    pen: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    quote: '<path d="M3 21c3 0 7-1 7-8V5H3v8h4M14 21c3 0 7-1 7-8V5h-7v8h4"/>',
    trend: '<path d="M22 7 13.5 15.5l-5-5L2 17"/><path d="M16 7h6v6"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    help: '<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
    mic: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
    star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
    flask: '<path d="M9 3h6M10 3v6L4.5 19a1.5 1.5 0 0 0 1.3 2h12.4a1.5 1.5 0 0 0 1.3-2L14 9V3"/><path d="M7 15h10"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/>',
    graph: '<circle cx="5" cy="6" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="12" cy="18" r="2"/><path d="M7 6h10M6 8l5 8.5M18 8l-5 8.5"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>',
    filter: '<path d="M22 3H2l8 9.5V19l4 2v-8.5z"/>',
    layers: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/>',
  };
  const ic = (n) => `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[n] || ''}</svg>`;
  const I = (n) => `<i data-i="${n}">${ic(n)}</i>`;
  const hydrate = (root = document) => $$('i[data-i]', root).forEach(el => { if (!el.firstChild) el.innerHTML = ic(el.dataset.i); });

  /* ---------------- toast ---------------- */
  function toast(msg, icon = 'check') {
    const t = document.createElement('div');
    t.className = 'toast'; t.innerHTML = `${ic(icon)}<span>${msg}</span>`;
    $('#toasts').appendChild(t);
    setTimeout(() => { t.style.transition = 'opacity .3s, transform .3s'; t.style.opacity = '0'; t.style.transform = 'translateY(6px)'; }, 2600);
    setTimeout(() => t.remove(), 3000);
  }

  /* ---------------- state ---------------- */
  const app = $('#app');
  const URLP = new URLSearchParams(location.search);
  const isEmbed = URLP.get('embed') === '1' || window.self !== window.top;
  if (isEmbed) document.body.classList.add('embed');

  function notifyParent() {
    if (!isEmbed) return;
    try {
      window.parent.postMessage({
        type: 'thesis:state',
        view: S.view,
        tab: S.tab,
        slug: S.report?.slug || '',
        seed: S.report?.seed || '',
        idea: S.report?.idea || '',
        chat: app.classList.contains('chat-open'),
      }, '*');
    } catch { /* ignore */ }
  }
  const S = {
    view: 'new', report: null, tab: 'overview', depth: 'deep',
    sources: new Set(['arXiv', 'PubMed', 'Semantic Scholar', 'OpenAlex', 'Google Patents', 'GitHub', 'Crossref', 'bioRxiv', 'SciELO']),
    attachments: [],
    history: store.get('history', null),
    saved: store.get('saved', []),
    monitored: store.get('monitored', null),
    integrations: store.get('integrations', { Zotero: true, Overleaf: false, Notion: false, Mendeley: false, 'Google Drive': true, Slack: false }),
    readAlerts: store.get('readAlerts', []),
    pf: { q: '', type: 'all', sort: 'rel', oa: false, saved: false, since: 'all' },
    peopleFilter: 'all', refStyle: 'abnt', writeTpl: null, running: false,
    following: store.get('following', []),
  };
  const ALL_SOURCES = ['arXiv', 'PubMed', 'Semantic Scholar', 'OpenAlex', 'Google Patents', 'GitHub', 'Crossref', 'bioRxiv', 'SciELO', 'CAPES Periódicos', 'Dimensions', 'Lens.org'];
  const EXAMPLES = [
    { f: 'Saúde', t: 'Usar modelos de linguagem para detectar sinais precoces de Alzheimer a partir da fala espontânea de idosos brasileiros' },
    { f: 'Clima', t: 'Sensoriamento remoto com deep learning para detectar desmatamento ilegal na Amazônia em tempo real' },
    { f: 'Agro', t: 'Biochar de resíduos de cana para reduzir emissões de óxido nitroso em solos tropicais' },
    { f: 'Sociedade', t: 'Impacto de algoritmos de recomendação na polarização política de jovens brasileiros' },
    { f: 'Energia', t: 'Gêmeos digitais para prever falhas em turbinas eólicas offshore' },
    { f: 'Saúde', t: 'Aprendizado federado para diagnóstico de retinopatia diabética em hospitais públicos' },
  ];

  // Seed history on first run
  if (!S.history) {
    const now = Date.now();
    S.history = [EXAMPLES[0], EXAMPLES[1], EXAMPLES[5], { t: 'Grafos de conhecimento para descoberta de novos usos de medicamentos aprovados' }].map((e, i) => {
      const r = Engine.generate(e.t);
      return { seed: r.seed, idea: r.idea, createdAt: new Date(now - (i * 26 + 3) * 3600e3).toISOString(), novelty: r.novelty, field: r.field, papers: r.stats.papers };
    });
    store.set('history', S.history);
  }
  if (!S.monitored) { S.monitored = S.history.slice(0, 2).map(h => h.seed); store.set('monitored', S.monitored); }

  /* ---------------- views / nav ---------------- */
  function showView(v, crumb) {
    S.view = v;
    $$('.view').forEach(el => el.classList.toggle('on', el.id === 'view-' + v));
    $$('.sb-nav a[data-view]').forEach(a => a.classList.toggle('on', a.dataset.view === v || (v === 'run' && a.dataset.view === 'new')));
    const names = { new: 'Nova pesquisa', run: 'Pesquisando…', report: 'Relatório', library: 'Biblioteca', alerts: 'Alertas' };
    $('#crumbs').innerHTML = `<span>Workspace</span><span class="sep">/</span><strong>${esc(crumb || names[v])}</strong>`;
    $('#chatFab')?.classList.toggle('on', v === 'report');
    if (v !== 'report') app.classList.remove('chat-open');
    app.classList.remove('sb-open');
    renderHistory();
    $('#view-' + v).scrollTop = 0;
    notifyParent();
  }

  function renderHistory() {
    const el = $('#history');
    if (!S.history.length) { el.innerHTML = '<div class="h-empty">Nenhuma pesquisa ainda.</div>'; return; }
    el.innerHTML = S.history.map(h => `
      <button class="h-item ${S.view === 'report' && S.report?.seed === h.seed ? 'on' : ''}" data-open-hist="${h.seed}" title="${esc(h.idea)}">
        <strong>${esc(h.idea)}</strong>
        <span><span class="h-score">${h.novelty}/100</span>·<span>${ago(h.createdAt)}</span></span>
      </button>`).join('');
  }

  function addHistory(rep) {
    S.history = S.history.filter(h => h.seed !== rep.seed);
    S.history.unshift({ seed: rep.seed, idea: rep.idea, createdAt: rep.createdAt, novelty: rep.novelty, field: rep.field, papers: rep.stats.papers });
    S.history = S.history.slice(0, 30);
    store.set('history', S.history);
  }

  function openHistory(seed) {
    const h = S.history.find(x => x.seed === Number(seed));
    if (!h) return;
    const rep = Engine.generate(h.idea);
    rep.createdAt = h.createdAt;
    openReport(rep);
  }

  /* ---------------- composer ---------------- */
  function initComposer() {
    const hr = new Date().getHours();
    $('#greetHello').textContent = `${hr < 12 ? 'BOM DIA' : hr < 18 ? 'BOA TARDE' : 'BOA NOITE'}, GUILHERME`;
    const idea = $('#idea');
    const upd = () => { $('#charCount').textContent = `${idea.value.length} / 2000`; idea.style.height = 'auto'; idea.style.height = Math.min(idea.scrollHeight, 320) + 'px'; };
    idea.addEventListener('input', upd);
    idea.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submitIdea(); } });
    $('#composer').addEventListener('submit', e => { e.preventDefault(); submitIdea(); });
    idea.maxLength = 2000;

    $('#srcChips').innerHTML = ALL_SOURCES.map(s => `<button type="button" class="src-chip ${S.sources.has(s) ? 'on' : ''}" data-src="${s}">${s}</button>`).join('');
    $('#srcChips').addEventListener('click', e => {
      const b = e.target.closest('[data-src]'); if (!b) return;
      const s = b.dataset.src;
      if (['Dimensions', 'Lens.org'].includes(s) && !S.sources.has(s)) { toast(`${s} disponível no plano Lab`, 'zap'); return; }
      S.sources.has(s) ? S.sources.delete(s) : S.sources.add(s);
      b.classList.toggle('on', S.sources.has(s));
    });
    $('#depthSeg').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      S.depth = b.dataset.v;
      $$('#depthSeg button').forEach(x => x.classList.toggle('on', x === b));
    });
    $('#exGrid').innerHTML = EXAMPLES.map(x => `<button type="button" class="ex" data-ex="${esc(x.t)}"><small>${x.f}</small><span>${esc(x.t)}</span></button>`).join('');
    $('#exGrid').addEventListener('click', e => {
      const b = e.target.closest('[data-ex]'); if (!b) return;
      idea.value = b.dataset.ex; upd(); idea.focus();
    });
    $('#fileInput').addEventListener('change', e => { const f = e.target.files[0]; if (f) addAttachment(f.name, f.size); e.target.value = ''; });
  }

  function addAttachment(name, size) {
    const id = 'a' + Date.now();
    S.attachments.push({ id, name });
    const el = document.createElement('div');
    el.className = 'att'; el.dataset.att = id;
    el.innerHTML = `${ic('file')}<strong>${esc(name)}</strong><span class="muted st">Analisando…</span><span class="bar"><i></i></span><button type="button" data-rm-att="${id}">${ic('x')}</button>`;
    $$('svg', el).forEach(s => { s.style.width = '14px'; s.style.height = '14px'; });
    $('#attachRow').appendChild(el);
    requestAnimationFrame(() => { $('.bar i', el).style.width = '100%'; });
    setTimeout(() => {
      $('.bar', el)?.remove();
      const pages = Math.max(3, Math.round((size || 200000) / 40000));
      $('.st', el).textContent = `${pages} páginas · ${Math.round(pages * 1.7)} referências extraídas`;
      toast('Documento analisado — será usado como contexto', 'file');
    }, 1300);
  }

  function voiceDictation() {
    const btn = $('#voiceBtn');
    if (btn.classList.contains('rec')) return;
    btn.classList.add('rec');
    toast('Ouvindo… (simulado)', 'mic');
    const text = 'Quero investigar se modelos de linguagem conseguem detectar depressão a partir de mensagens de texto de adolescentes brasileiros';
    const idea = $('#idea'); idea.value = '';
    let i = 0;
    setTimeout(function type() {
      if (i <= text.length) { idea.value = text.slice(0, i); idea.dispatchEvent(new Event('input')); i += 2; setTimeout(type, 22); }
      else btn.classList.remove('rec');
    }, 900);
  }

  function refineIdea() {
    const text = $('#idea').value.trim();
    if (text.length < 8) { toast('Escreva sua ideia primeiro', 'alert'); $('#idea').focus(); return; }
    const r = Engine.generate(text); const a = r.analysis;
    const m0 = a.methods[0].pt, m1 = a.methods[1].pt, s1 = a.s1.pt, s2 = a.s2.pt, g = a.goal.pt;
    const ctx = a.brazil ? 'no contexto brasileiro' : 'em populações diversas';
    const opts = [
      { k: 'PERGUNTA DE PESQUISA', t: `Em que medida ${m0} aplicados a ${s2} permitem a ${g} de ${s1} ${ctx}, em comparação com ${m1}?` },
      { k: 'HIPÓTESE TESTÁVEL', t: `${cap(m0)} treinados com ${s2} alcançam desempenho superior (AUC ≥ 0,85) a ${m1} na ${g} de ${s1}, mantendo-se robustos em validação externa.` },
      { k: 'RECORTE PICO', t: `P: ${a.brazil ? 'população brasileira' : 'população-alvo a definir'} · I: ${m0} sobre ${s2} · C: ${m1} / prática atual · O: ${g} de ${s1} (sensibilidade, especificidade).` },
    ];
    openModal(`
      <div class="md-head"><div><h3>${I('sparkle')} Refinar ideia</h3><p>A IA sugeriu 3 formulações mais precisas. Escolha uma para usar.</p></div><button class="btn-icon" data-action="modal-close">${ic('x')}</button></div>
      <div class="md-body">
        ${opts.map(o => `<button class="refine-opt" data-refine="${esc(o.t)}"><small>${o.k}</small>${esc(o.t)}</button>`).join('')}
        <p class="muted" style="font-size:12px;margin:0">Conceitos detectados: ${r.concepts.map(c => `<span class="pill pill-soft" style="height:22px;margin:2px">${esc(c)}</span>`).join('')}</p>
      </div>`);
  }

  function submitIdea() {
    const text = $('#idea').value.trim();
    if (text.length < 8) { toast('Descreva sua ideia com um pouco mais de detalhe', 'alert'); $('#idea').focus(); return; }
    runResearch(text);
  }

  /* ---------------- run pipeline ---------------- */
  let skip = false, wake = null, runToken = 0;
  const sleep = (ms) => new Promise(r => {
    if (skip) return r();
    const t = setTimeout(() => { wake = null; r(); }, ms);
    wake = () => { clearTimeout(t); wake = null; r(); };
  });

  async function runResearch(idea) {
    const token = ++runToken;
    skip = false; S.running = true;
    const rep = Engine.generate(idea, { depth: S.depth });
    rep.sourcesUsed = [...S.sources];
    const mult = S.depth === 'quick' ? 0.55 : S.depth === 'prisma' ? 1.35 : 1;
    showView('run');
    $('#runIdea').textContent = idea;
    $('#termBody').innerHTML = ''; $('#conceptsLive').innerHTML = '';
    ['cScanned', 'cPapers', 'cPeople', 'cPatents'].forEach(id => { $('#' + id).textContent = '0'; });
    const srcs = rep.sourcesUsed.length ? rep.sourcesUsed : ['OpenAlex'];
    const steps = [
      { t: 'Entendendo sua ideia', d: 'Extraindo objetivo, método e conceitos', dur: 900 },
      { t: 'Expandindo a consulta', d: 'Sinônimos, termos MeSH/ACM e traduções PT↔EN', dur: 900 },
      { t: 'Buscando nas fontes', d: `${srcs.length} bases consultadas em paralelo`, dur: 1900 },
      { t: 'Triagem e deduplicação', d: 'Ranking semântico e filtros de qualidade', dur: 1100 },
      { t: 'Lendo textos completos', d: 'Métodos, resultados e limitações de cada artigo', dur: 1700 },
      { t: 'Mapeando pesquisadores', d: 'Coautoria, afiliações e h-index', dur: 1000 },
      { t: 'Análise de novidade', d: 'Comparação com trabalhos próximos e patentes', dur: 1100 },
      { t: 'Identificando lacunas', d: 'Perguntas em aberto e oportunidades', dur: 900 },
      { t: 'Escrevendo o relatório', d: 'Síntese com citações verificáveis', dur: 800 },
    ];
    $('#runSteps').innerHTML = steps.map((s, i) => `<li class="rs" data-step="${i}"><span class="rs-ic">${i + 1}</span><div class="rs-t"><strong>${s.t}</strong><span>${s.d}</span></div></li>`).join('');
    const total = steps.reduce((s, x) => s + x.dur * mult, 0);
    let elapsed = 0;
    const counters = { cScanned: 0, cPapers: 0, cPeople: 0, cPatents: 0 };
    const targets = { cScanned: rep.stats.scanned, cPapers: rep.stats.papers, cPeople: rep.stats.researchers, cPatents: rep.stats.patents };
    const bump = (id, frac) => { counters[id] = Math.max(counters[id], Math.round(targets[id] * frac)); $('#' + id).textContent = fmt(counters[id]); };
    const t0 = performance.now();
    const log = (html) => {
      const ts = ((performance.now() - t0) / 1000).toFixed(1).padStart(5, '0');
      const d = document.createElement('div'); d.innerHTML = `<span class="t">${ts}s</span>${html}`;
      $('#termBody').appendChild(d); $('#termBody').scrollTop = 1e6;
    };
    const per = rep.stats.scanned / srcs.length;
    const a = rep.analysis;
    const logs = [
      [`parse → objetivo: <b>${a.goal.pt}</b>`, `parse → método: <b>${a.methods.map(m => m.pt).join(', ')}</b>`, `parse → área: <b>${rep.field}</b>`],
      [`expand → "${esc(a.s1.en)}" OR "${esc(a.s1.pt)}"`, `expand → +${rep.concepts.length + 9} termos relacionados`, `expand → query: <b>(${esc(a.goal.en)}) AND (${esc(a.s1.en)})</b>`],
      srcs.map(s => `search <b>${s}</b> → ${fmt(Math.round(per * (0.6 + (s.length % 5) / 6)))} resultados`),
      [`dedup → ${fmt(Math.round(rep.stats.scanned * 0.29))} duplicatas removidas`, `rank → embeddings semânticos (cosine ≥ 0.62)`, `filter → <b>${fmt(rep.stats.papers)}</b> artigos relevantes`],
      rep.papers.slice(0, 5).map(p => `read → <b>${esc(p.title.slice(0, 54))}…</b>`),
      [`graph → ${fmt(rep.stats.researchers)} autores, ${fmt(rep.stats.researchers * 3)} arestas de coautoria`, `rank → top: <b>${esc(rep.researchers[0].name)}</b> (h=${rep.researchers[0].h})`],
      [`compare → 3 trabalhos mais próximos (sim. máx. ${rep.prior.closest[0].sim}%)`, `patents → ${rep.stats.patents} patentes analisadas`, `novelty → <b>${rep.novelty}/100</b>`],
      [`extract → ${rep.limitations.length} limitações recorrentes`, `extract → <b>${rep.gaps.length} lacunas</b> identificadas`],
      [`write → síntese com ${rep.papers.length} citações`, `done ✓ relatório pronto`],
    ];
    for (let i = 0; i < steps.length; i++) {
      if (token !== runToken) return;
      const li = $(`.rs[data-step="${i}"]`); li.classList.add('active');
      const dur = steps[i].dur * mult;
      const lines = logs[i];
      for (let j = 0; j < lines.length; j++) {
        log(lines[j]);
        const frac = (elapsed + dur * (j + 1) / lines.length) / total;
        bump('cScanned', Math.min(1, frac * 2.2));
        if (i >= 3) bump('cPapers', Math.min(1, (frac - 0.3) * 2.2));
        if (i >= 5) bump('cPeople', Math.min(1, (frac - 0.55) * 3.5));
        if (i >= 6) bump('cPatents', Math.min(1, (frac - 0.66) * 4));
        await sleep(dur / lines.length);
        if (token !== runToken) return;
      }
      if (i === 0) $('#conceptsLive').innerHTML = rep.concepts.map((c, k) => `<span class="pill" style="animation-delay:${k * 60}ms">${esc(c)}</span>`).join('');
      elapsed += dur;
      li.classList.remove('active'); li.classList.add('done');
      li.querySelector('.rs-ic').innerHTML = ic('check');
      $('.rs-ic svg', li).style.cssText = 'width:13px;height:13px';
      const pct = Math.round(elapsed / total * 100);
      $('#runBar').style.width = pct + '%';
      $('#runPct').textContent = pct + '%';
      const rem = Math.max(0, Math.round((total - elapsed) / 1000 * (S.depth === 'prisma' ? 70 : S.depth === 'quick' ? 8 : 26)));
      $('#runEta').textContent = rem ? `~${rem}s restantes (tempo real estimado)` : 'Finalizando…';
    }
    Object.keys(targets).forEach(k => bump(k, 1));
    await sleep(500);
    if (token !== runToken) return;
    S.running = false;
    addHistory(rep);
    openReport(rep);
    toast('Relatório pronto', 'check');
  }

  /* ---------------- report ---------------- */
  const gaugeSVG = (n, light = false, size = 112) => {
    const C = 2 * Math.PI * 50;
    return `<div class="gauge ${light ? 'gauge-light' : ''}" style="width:${size}px;height:${size}px">
      <svg viewBox="0 0 120 120"><circle class="g-bg" cx="60" cy="60" r="50"/><circle class="g-fg" cx="60" cy="60" r="50" stroke-dasharray="${C}" stroke-dashoffset="${C}" data-target="${C * (1 - n / 100)}"/></svg>
      <div class="gauge-v"><strong>${n}</strong><span>novidade</span></div></div>`;
  };
  const animateGauges = (root) => requestAnimationFrame(() => requestAnimationFrame(() => $$('.g-fg', root).forEach(c => { c.style.strokeDashoffset = c.dataset.target; })));
  const cites = (...ns) => ns.map(n => `<span class="cite" data-cite="${n}">${n}</span>`).join('');

  function openReport(rep) {
    S.report = rep; S.tab = 'overview'; S.writeTpl = null;
    S.pf = { q: '', type: 'all', sort: 'rel', oa: false, saved: false, since: 'all' };
    S.peopleFilter = 'all';
    renderReport();
    showView('report', rep.idea.length > 60 ? rep.idea.slice(0, 60) + '…' : rep.idea);
    resetChat();
    const m = location.hash.match(/tab=(\w+)/);
    if (m && TABS.some(([k]) => k === m[1])) { setTab(m[1]); if (m[1] === 'write') generateWrite('review'); }
  }

  const TABS = [
    ['overview', 'Visão geral'], ['papers', 'Artigos'], ['prior', 'Já foi feito?'], ['people', 'Pesquisadores'],
    ['limits', 'Limitações'], ['gaps', 'Lacunas'], ['resources', 'Recursos'], ['refs', 'Referências'], ['write', 'Escrever com IA'],
  ];

  function renderReport() {
    const r = S.report;
    const monitored = S.monitored.includes(r.seed);
    const counts = { papers: r.papers.length, people: r.researchers.length, limits: r.limitations.length, gaps: r.gaps.length };
    const depthLbl = { quick: 'Busca rápida', deep: 'Busca profunda', prisma: 'Revisão sistemática' }[r.depth] || 'Busca profunda';
    $('#report').innerHTML = `
      <div class="rp-head">
        <div>
          <div class="rp-meta">
            <span class="pill pill-dark">${esc(r.field)}</span>
            <span class="pill">${depthLbl}</span>
            <span>${fmt(r.stats.scanned)} fontes · ${r.stats.sources} bases</span><span>·</span><span>${ago(r.createdAt)}</span>
          </div>
          <h1 class="rp-title">${esc(r.idea)}</h1>
          <div class="rp-concepts">${r.concepts.map(c => `<span class="pill pill-soft">${esc(c)}</span>`).join('')}</div>
        </div>
        <div class="rp-actions">
          <button class="btn btn-ghost btn-sm ${monitored ? 'on' : ''}" data-action="monitor">${ic('eye')} ${monitored ? 'Monitorando' : 'Monitorar'}</button>
          <button class="btn btn-ghost btn-sm" data-action="share">${ic('share')} Compartilhar</button>
          <button class="btn btn-ghost btn-sm" data-action="rerun">${ic('refresh')} Atualizar</button>
          <button class="btn btn-primary btn-sm" data-action="export">${ic('download')} Exportar</button>
        </div>
      </div>
      <nav class="tabs" id="tabs">
        ${TABS.map(([k, l], i) => `<button class="tab ${k === S.tab ? 'on' : ''}" data-tab="${k}" title="Atalho: ${i + 1}">${k === 'write' ? ic('sparkle').replace('<svg', '<svg style="width:14px;height:14px"') : ''}${l}${counts[k] ? `<span class="n">${counts[k]}</span>` : ''}</button>`).join('')}
      </nav>
      <div class="panel ${S.tab === 'overview' ? 'on' : ''}" data-panel="overview" data-title="Visão geral">${pOverview(r)}</div>
      <div class="panel ${S.tab === 'papers' ? 'on' : ''}" data-panel="papers" data-title="Artigos">${pPapers(r)}</div>
      <div class="panel ${S.tab === 'prior' ? 'on' : ''}" data-panel="prior" data-title="Já foi feito?">${pPrior(r)}</div>
      <div class="panel ${S.tab === 'people' ? 'on' : ''}" data-panel="people" data-title="Pesquisadores">${pPeople(r)}</div>
      <div class="panel ${S.tab === 'limits' ? 'on' : ''}" data-panel="limits" data-title="Limitações">${pLimits(r)}</div>
      <div class="panel ${S.tab === 'gaps' ? 'on' : ''}" data-panel="gaps" data-title="Lacunas e oportunidades">${pGaps(r)}</div>
      <div class="panel ${S.tab === 'resources' ? 'on' : ''}" data-panel="resources" data-title="Recursos">${pResources(r)}</div>
      <div class="panel ${S.tab === 'refs' ? 'on' : ''}" data-panel="refs" data-title="Referências">${pRefs(r)}</div>
      <div class="panel ${S.tab === 'write' ? 'on' : ''}" data-panel="write" data-title="Escrever">${pWrite(r)}</div>
    `;
    hydrate($('#report'));
    renderPaperList();
    renderPeople();
    renderRefs();
    animateGauges($('#report'));
  }

  function setTab(k) {
    if (!S.report) return;
    S.tab = k;
    $$('#tabs .tab').forEach(t => t.classList.toggle('on', t.dataset.tab === k));
    $$('#report .panel').forEach(p => p.classList.toggle('on', p.dataset.panel === k));
    animateGauges($(`[data-panel="${k}"]`));
    const tabsEl = $('#tabs'); const v = $('#view-report');
    if (v.scrollTop > tabsEl.offsetTop) v.scrollTop = tabsEl.offsetTop - 4;
    notifyParent();
  }

  /* ----- overview ----- */
  function pOverview(r) {
    const tl = r.timeline;
    const W = 520, H = 190, pad = 22, bw = (W - pad) / tl.years.length;
    const max = Math.max(...tl.years.map(y => y.n));
    const bars = tl.years.map((y, i) => {
      const h = Math.max(2, (y.n / max) * (H - 30));
      return `<rect class="bar ${y.y === 2026 ? 'dim' : ''}" x="${pad + i * bw + 3}" y="${H - 18 - h}" width="${bw - 6}" height="${h}" rx="2" data-tip="${y.y}: ${fmt(y.n)} publicações${y.y === 2026 ? ' (parcial)' : ''}"/>
        ${i % 2 === 0 ? `<text x="${pad + i * bw + bw / 2}" y="${H - 4}" text-anchor="middle">${String(y.y).slice(2)}'</text>` : ''}`;
    }).join('');
    const grid = [0.25, 0.5, 0.75, 1].map(f => `<line class="gl" x1="${pad}" x2="${W}" y1="${H - 18 - f * (H - 30)}" y2="${H - 18 - f * (H - 30)}"/><text x="0" y="${H - 15 - f * (H - 30)}">${Math.round(max * f)}</text>`).join('');
    const s = r.stats;
    const dedup = Math.round(s.scanned * 0.71);
    const fullText = Math.round(s.papers * 1.6);
    const included = s.papers;
    const stepsDone = store.get('steps:' + r.seed, []);
    return `
      <div class="verdict">
        ${gaugeSVG(r.novelty)}
        <div>
          <p class="v-k">JÁ FOI FEITO?</p>
          <h2 class="v-title">${r.prior.verdict}</h2>
          <p class="v-text">${r.prior.verdictText}</p>
        </div>
        <button class="btn btn-sm" data-goto="prior">Ver comparação ${ic('arrow')}</button>
      </div>

      <div class="kpis">
        <div class="kpi"><small>${ic('book')} Artigos relevantes</small><strong>${fmt(s.papers)}</strong><em>de ${fmt(s.scanned)} vasculhados</em></div>
        <div class="kpi"><small>${ic('users')} Pesquisadores</small><strong>${fmt(s.researchers)}</strong><em>em ${s.countries} países</em></div>
        <div class="kpi"><small>${ic('file')} Patentes</small><strong>${fmt(s.patents)}</strong><em>máx. ${Math.max(...r.prior.patents.map(p => p.sim))}% similar</em></div>
        <div class="kpi"><small>${ic('code')} Repositórios</small><strong>${fmt(s.repos)}</strong><em>${r.resources.repos.length} em destaque</em></div>
        <div class="kpi"><small>${ic('trend')} Crescimento</small><strong>+${tl.cagr}%</strong><em>ao ano desde 2014</em></div>
      </div>

      <div class="cols-main block">
        <div class="box">
          <div class="h3-row"><h3 class="h3">Síntese da IA</h3><span class="ai-badge">${ic('sparkle').replace('<svg', '<svg style="width:12px;height:12px"')} GERADO COM ${r.papers.length} FONTES</span></div>
          <div class="summary">
            <p>${r.summary[0]} ${cites(1, 2)}</p>
            <p>${r.summary[1]} ${cites(3, 5, 8)}</p>
            <p>${r.summary[2]} ${cites(1, 2, 3)}</p>
          </div>
          <div style="height:20px"></div>
          <h3 class="h3">Achados-chave</h3>
          <div class="findings">${r.findings.map(f => `<div class="finding"><span>${f.k}</span><div>${esc(f.v)}</div></div>`).join('')}</div>
        </div>
        <div class="box">
          <div class="h3-row"><h3 class="h3">Publicações por ano</h3><span class="muted" style="font-size:12px">${fmt(tl.total)} no total</span></div>
          <div class="chart" id="pubChart"><svg viewBox="0 0 ${W} ${H}">${grid}${bars}</svg><div class="chart-tip"></div></div>
          <ul class="milestones">${tl.mile.map(m => `<li><b>${m.y}</b><span>${esc(m.t)}</span></li>`).join('')}</ul>
        </div>
      </div>

      <div class="grid-2 block">
        <div class="box">
          <div class="h3-row"><h3 class="h3">Funil de triagem <span class="muted">· PRISMA 2020</span></h3><button class="btn btn-text btn-sm" data-action="prisma-export">${ic('download')} Exportar</button></div>
          <div class="prisma">
            <div class="pr-row"><div class="pr-box"><span>Registros identificados</span><b>${fmt(s.scanned)}</b></div><span class="pr-ex">${s.sources} bases</span></div>
            <div class="pr-arrow"></div>
            <div class="pr-row"><div class="pr-box"><span>Após remover duplicatas</span><b>${fmt(dedup)}</b></div><span class="pr-ex">−${fmt(s.scanned - dedup)} dup.</span></div>
            <div class="pr-arrow"></div>
            <div class="pr-row"><div class="pr-box"><span>Avaliados em texto completo</span><b>${fmt(fullText)}</b></div><span class="pr-ex">−${fmt(dedup - fullText)} título/resumo</span></div>
            <div class="pr-arrow"></div>
            <div class="pr-row"><div class="pr-box final"><span>Incluídos na síntese</span><b>${fmt(included)}</b></div><span class="pr-ex">−${fmt(fullText - included)} critérios</span></div>
          </div>
        </div>
        <div class="box">
          <h3 class="h3">Mapa de conceitos</h3>
          <div class="cloud">${r.related.map(x => `<span class="w${x.w}">${esc(x.c)}</span>`).join('')}</div>
        </div>
      </div>

      <div class="cols-main block">
        <div>
          <div class="h3-row"><h3 class="h3">Comece por estes</h3><button class="btn btn-text btn-sm" data-goto="papers">Ver todos os ${r.papers.length} ${ic('arrow')}</button></div>
          <div class="papers">${r.papers.slice(0, 3).map(paperRow).join('')}</div>
        </div>
        <div class="box">
          <h3 class="h3">Próximos passos sugeridos</h3>
          <div class="checklist">${r.nextSteps.map((t, i) => `<label class="ck"><input type="checkbox" data-step-ck="${i}" ${stepsDone[i] ? 'checked' : ''}/><span class="box-ck"></span><span>${esc(t)}</span></label>`).join('')}</div>
        </div>
      </div>`;
  }

  /* ----- papers ----- */
  const isSaved = (seed, id) => S.saved.some(x => x.seed === seed && x.id === id);
  function paperRow(p) {
    const r = S.report;
    const saved = isSaved(r.seed, p.id);
    const au = p.authors.length > 2 ? `${last(p.authors[0])}, ${last(p.authors[1])} et al.` : p.authors.map(last).join(' & ');
    return `<article class="paper" data-paper="${p.id}">
      <div class="rel ${p.relevance >= 88 ? 'hi' : ''}"><strong>${p.relevance}</strong><span>REL</span></div>
      <div>
        <h4 class="p-title">${esc(p.title)}</h4>
        <div class="p-meta"><span>${esc(au)}</span><span class="sep">•</span><span>${esc(p.venue)}</span><span class="sep">•</span><span>${p.year}</span><span class="sep">•</span><span>${fmt(p.citations)} citações</span>${p.oa ? '<span class="sep">•</span><span>Acesso aberto</span>' : ''}</div>
        <p class="p-tldr"><b>TL;DR</b><span>${esc(p.tldr)}</span></p>
        <div class="p-tags"><span class="pill">${p.type}</span><span class="pill pill-soft">${esc(p.method)}</span>${r.prior.closest.some(c => c.id === p.id) ? '<span class="pill pill-dark">Muito próximo da sua ideia</span>' : ''}</div>
      </div>
      <div class="p-actions">
        <button class="btn-icon ${saved ? 'on' : ''}" data-save="${p.id}" title="${saved ? 'Remover dos salvos' : 'Salvar'}">${ic('bookmark')}</button>
        <button class="btn-icon" data-cite-paper="${p.id}" title="Copiar citação (ABNT)">${ic('quote')}</button>
        <button class="btn-icon" data-ext="${p.id}" title="Abrir DOI">${ic('external')}</button>
      </div>
    </article>`;
  }

  function pPapers(r) {
    const years = [...new Set(r.papers.map(p => p.year))].sort();
    return `
      <div class="toolbar">
        <div class="search-in">${ic('search')}<input id="pfQ" placeholder="Filtrar por título, autor, venue… (atalho: /)" value="${esc(S.pf.q)}"/></div>
        <select class="select" id="pfType"><option value="all">Todos os tipos</option><option>Artigo</option><option>Conferência</option><option>Preprint</option><option>Revisão</option></select>
        <select class="select" id="pfSince"><option value="all">Qualquer ano</option>${years.filter((y, i) => i % 2 === 0 || y >= 2023).map(y => `<option value="${y}">Desde ${y}</option>`).join('')}</select>
        <select class="select" id="pfSort"><option value="rel">Relevância</option><option value="cit">Mais citados</option><option value="new">Mais recentes</option></select>
        <button class="toggle-chip" data-pf="oa">Acesso aberto</button>
        <button class="toggle-chip" data-pf="saved">${ic('bookmark').replace('<svg', '<svg style="width:13px;height:13px"')} Salvos</button>
      </div>
      <div class="h3-row"><div class="result-count" id="pfCount"></div><button class="btn btn-text btn-sm" data-action="export-bib">${ic('download')} Exportar .bib</button></div>
      <div class="papers" id="paperList"></div>`;
  }

  function filteredPapers() {
    const r = S.report, f = S.pf;
    let list = r.papers.filter(p => {
      if (f.type !== 'all' && p.type !== f.type) return false;
      if (f.since !== 'all' && p.year < Number(f.since)) return false;
      if (f.oa && !p.oa) return false;
      if (f.saved && !isSaved(r.seed, p.id)) return false;
      if (f.q) { const q = f.q.toLowerCase(); if (!(p.title + ' ' + p.authors.join(' ') + ' ' + p.venue + ' ' + p.tldr).toLowerCase().includes(q)) return false; }
      return true;
    });
    if (f.sort === 'cit') list = list.slice().sort((a, b) => b.citations - a.citations);
    if (f.sort === 'new') list = list.slice().sort((a, b) => b.year - a.year || b.relevance - a.relevance);
    return list;
  }
  function renderPaperList() {
    const el = $('#paperList'); if (!el) return;
    const list = filteredPapers();
    $('#pfCount').textContent = `${list.length} de ${S.report.papers.length} artigos exibidos · ${fmt(S.report.stats.papers)} no corpus completo`;
    el.innerHTML = list.length ? list.map(paperRow).join('') : `<div class="empty">Nenhum artigo com esses filtros.</div>`;
    $('#pfType').value = S.pf.type; $('#pfSort').value = S.pf.sort; $('#pfSince').value = S.pf.since;
    $$('[data-pf]').forEach(b => b.classList.toggle('on', !!S.pf[b.dataset.pf]));
  }

  function toggleSave(id) {
    const r = S.report; const p = r.papers.find(x => x.id === id);
    if (isSaved(r.seed, id)) { S.saved = S.saved.filter(x => !(x.seed === r.seed && x.id === id)); toast('Removido da biblioteca', 'bookmark'); }
    else { S.saved.unshift({ seed: r.seed, id, title: p.title, venue: p.venue, year: p.year, idea: r.idea, authors: p.authors.slice(0, 3) }); toast('Salvo na biblioteca', 'bookmark'); }
    store.set('saved', S.saved);
    $$(`[data-save="${id}"]`).forEach(b => b.classList.toggle('on', isSaved(r.seed, id)));
    if (S.pf.saved) renderPaperList();
  }

  /* ----- paper drawer ----- */
  function openPaper(id) {
    const r = S.report; const p = r.papers.find(x => x.id === id); if (!p) return;
    const idx = r.papers.indexOf(p) + 1;
    const close = r.prior.closest.find(c => c.id === id);
    let abs = esc(p.abstract);
    [r.analysis.s1.pt, r.analysis.s2.pt, r.analysis.methods[0].pt].forEach(w => { if (w && w.length > 2) abs = abs.split(w).join(`<span class="highlight">${w}</span>`); });
    const lims = r.limitations.filter((_, i) => (p.relevance + i) % 3 === 0).slice(0, 2);
    $('#drawer').innerHTML = `
      <div class="dr-head"><span class="mono muted" style="font-size:12px">REF. [${idx}] · ${esc(p.doi)}</span><button class="btn-icon" data-action="drawer-close">${ic('x')}</button></div>
      <div class="dr-body">
        <div class="p-tags" style="margin:0"><span class="pill pill-dark">${p.type}</span><span class="pill">${esc(p.venue)}</span>${p.oa ? '<span class="pill pill-soft">Acesso aberto</span>' : ''}</div>
        <h2>${esc(p.title)}</h2>
        <div class="dr-authors">${p.authors.map(esc).join(', ')}</div>
        <div class="dr-kv"><div><span>Relevância</span><b>${p.relevance}%</b></div><div><span>Citações</span><b>${fmt(p.citations)}</b></div><div><span>Ano</span><b>${p.year}</b></div></div>
        <div class="dr-sec"><h5>TL;DR DA IA</h5><p>${esc(p.tldr)}</p></div>
        <div class="dr-sec"><h5>POR QUE IMPORTA PARA SUA IDEIA</h5><p>${close ? `É um dos 3 trabalhos mais próximos da sua proposta (${close.sim}% de similaridade). ${esc(r.prior.diffs[r.prior.closest.indexOf(close)].gap)}` : `Fornece base metodológica em ${esc(p.method)} e um ponto de comparação útil para ${esc(r.analysis.goal.pt)} de ${esc(r.analysis.s1.pt)}.`}</p></div>
        <div class="dr-sec"><h5>RESUMO</h5><p>${abs}</p></div>
        <div class="dr-sec"><h5>MÉTODO & DADOS</h5><p>${esc(cap(p.method))} · ${esc(p.sample)} · autores de ${p.country}</p></div>
        <div class="dr-sec"><h5>LIMITAÇÕES APONTADAS</h5><p>${lims.length ? lims.map(l => '• ' + esc(l.title)).join('<br/>') : '• Amostra limitada e ausência de validação externa'}</p></div>
        <div class="dr-sec"><h5>CITAR</h5>
          <div class="seg" id="drCiteSeg" style="margin-bottom:10px"><button class="on" data-cs="abnt">ABNT</button><button data-cs="apa">APA</button><button data-cs="bibtex">BibTeX</button></div>
          <div class="box box-soft" id="drCite" style="font-size:13px;padding:14px"></div>
        </div>
      </div>
      <div class="dr-foot">
        <button class="btn btn-ghost btn-sm ${isSaved(r.seed, id) ? 'on' : ''}" data-save="${id}">${ic('bookmark')} Salvar</button>
        <button class="btn btn-ghost btn-sm" data-ask-paper="${id}">${ic('chat')} Perguntar</button>
        <button class="btn btn-ghost btn-sm" data-ext="${id}">${ic('external')} DOI</button>
        <button class="btn btn-primary btn-sm" data-action="read-pdf">${ic('file')} Ler PDF com IA</button>
      </div>`;
    const renderCite = (st) => { const c = Engine.cite(p, st); $('#drCite').innerHTML = st === 'bibtex' ? `<pre class="mono" style="margin:0;white-space:pre-wrap;font-size:12px">${esc(c)}</pre>` : c; $('#drCite').dataset.raw = st === 'bibtex' ? c : stripTags(c); };
    renderCite('abnt');
    $('#drCiteSeg').addEventListener('click', e => { const b = e.target.closest('[data-cs]'); if (!b) return; $$('#drCiteSeg button').forEach(x => x.classList.toggle('on', x === b)); renderCite(b.dataset.cs); });
    $('#drCite').addEventListener('click', () => copy($('#drCite').dataset.raw, 'Citação copiada'));
    $('#drCite').style.cursor = 'copy'; $('#drCite').title = 'Clique para copiar';
    $('#drawer').classList.add('on'); $('#drawerBg').classList.add('on');
  }
  const closeDrawer = () => { $('#drawer').classList.remove('on'); $('#drawerBg').classList.remove('on'); };

  /* ----- prior art ----- */
  function pPrior(r) {
    const pr = r.prior;
    const head = pr.closest.map(c => `${last(c.authors[0])} '${String(c.year).slice(2)}`);
    const maxPat = Math.max(...pr.patents.map(p => p.sim));
    return `
      <div class="prior-top box">
        ${gaugeSVG(r.novelty, true, 140)}
        <div>
          <p class="eyebrow mono">VEREDITO</p>
          <h2 class="serif" style="font-size:34px;margin:0 0 8px;font-weight:400;line-height:1.1">${pr.verdict}</h2>
          <p style="margin:0 0 14px;color:var(--fg-2)">${pr.verdictText}</p>
          <div class="legend"><span><i class="mk same"></i> Igual</span><span><i class="mk part"></i> Parcial</span><span><i class="mk diff"></i> Diferente</span><span>· Score calculado em 6 dimensões vs. ${fmt(r.stats.papers)} artigos e ${r.stats.patents} patentes</span></div>
        </div>
      </div>
      <div class="block" style="margin-top:20px">
        <h3 class="h3">Comparação com os 3 trabalhos mais próximos</h3>
        <div class="table-wrap"><table class="matrix">
          <thead><tr><th>Dimensão</th><th>Sua ideia</th>${head.map((h, i) => `<th class="c"><a href="#" data-open-paper="${pr.closest[i].id}">${esc(h)}</a></th>`).join('')}</tr></thead>
          <tbody>${pr.matrix.map(d => `<tr><td>${d.key}</td><td class="you">${esc(d.yours)}</td>${d.cells.map(c => `<td class="c"><i class="mk ${c}" title="${{ same: 'Igual', part: 'Parcial', diff: 'Diferente' }[c]}"></i></td>`).join('')}</tr>`).join('')}</tbody>
        </table></div>
      </div>
      <div class="grid-3 block">
        ${pr.closest.map((c, i) => `
          <div class="close-card">
            <div class="sim"><span>${c.sim}% similar</span><span class="sim-bar"><i style="width:${c.sim}%"></i></span></div>
            <h4 data-open-paper="${c.id}">${esc(c.title)}</h4>
            <span class="muted" style="font-size:12px">${esc(last(c.authors[0]))} et al. · ${esc(c.venue)} · ${c.year}</span>
            <dl><div><dt>O que fizeram</dt><dd>${esc(pr.diffs[i].did)}</dd></div><div><dt>O que falta → sua oportunidade</dt><dd><strong>${esc(pr.diffs[i].gap)}</strong></dd></div></dl>
          </div>`).join('')}
      </div>
      <div class="block">
        <div class="h3-row"><h3 class="h3">Patentes relacionadas</h3><span class="pill ${maxPat < 75 ? '' : 'pill-dark'}">${maxPat < 75 ? '✓ Baixo risco de conflito de PI' : '⚠ Verifique conflito de PI'}</span></div>
        <div class="table-wrap"><table class="table">
          <thead><tr><th>Número</th><th>Título</th><th>Titular</th><th>Ano</th><th>Status</th><th>Similaridade</th></tr></thead>
          <tbody>${pr.patents.map(p => `<tr><td class="mono">${p.id}</td><td>${esc(p.title)}</td><td>${esc(p.assignee)}</td><td>${p.year}</td><td><span class="status ${p.status === 'Expirada' ? 'off' : ''}">${p.status}</span></td><td class="mono">${p.sim}%</td></tr>`).join('')}</tbody>
        </table></div>
      </div>`;
  }

  /* ----- people ----- */
  function pPeople(r) {
    return `
      <div class="block">
        <div class="h3-row"><h3 class="h3">Rede de colaboração <span class="muted">· passe o mouse sobre os nós</span></h3>
          <span class="muted" style="font-size:12px">${r.researchers.length} principais de ${fmt(r.stats.researchers)} pesquisadores</span></div>
        <div class="network-box" id="netBox">${networkSVG(r)}<div class="net-legend"><span>● Sua ideia</span><span>○ Pesquisador</span><span>— Coautoria</span></div><div class="net-info" id="netInfo"></div></div>
      </div>
      <div class="h3-row">
        <div class="seg" id="peopleSeg"><button data-pfil="all" class="on">Todos</button><button data-pfil="BR">🇧🇷 Brasil</button><button data-pfil="intl">Internacional</button><button data-pfil="fit">Melhor encaixe</button></div>
        <button class="btn btn-text btn-sm" data-action="export-people">${ic('download')} Exportar CSV</button>
      </div>
      <div class="people block" id="peopleGrid"></div>
      <div class="block">
        <h3 class="h3">Laboratórios e grupos ativos</h3>
        <div class="table-wrap"><table class="table">
          <thead><tr><th>Grupo</th><th>Instituição</th><th>Líder</th><th>Membros</th><th>Publicações</th><th>Foco</th></tr></thead>
          <tbody>${r.labs.map(l => `<tr><td><strong style="font-weight:500">${esc(l.name)}</strong></td><td>${l.flag} ${esc(l.inst)}</td><td>${esc(l.lead)}</td><td class="mono">${l.members}</td><td class="mono">${l.papers}</td><td class="muted">${esc(l.focus)}</td></tr>`).join('')}</tbody>
        </table></div>
      </div>`;
  }

  function networkSVG(r) {
    const W = 860, H = 380, cx = W / 2, cy = H / 2;
    const P = r.researchers.map((p, i) => {
      const ring = i < 6 ? 0 : 1;
      const k = ring ? i - 6 : i, n = ring ? 8 : 6;
      const ang = (k / n) * Math.PI * 2 + (ring ? 0.4 : -0.3);
      const rx = ring ? 360 : 200, ry = ring ? 150 : 95;
      return { ...p, x: cx + Math.cos(ang) * rx, y: cy + Math.sin(ang) * ry, i };
    });
    const edges = [];
    P.forEach((p, i) => {
      if (i < 6) edges.push([-1, i]);
      else edges.push([(i - 6) % 6, i]);
      const j = (i * 5 + 3) % P.length; if (j !== i && i % 2 === 0) edges.push([i, j]);
    });
    const pos = (k) => k === -1 ? { x: cx, y: cy } : P[k];
    return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet">
      ${edges.map(([a, b]) => `<line class="edge" data-e="${a},${b}" x1="${pos(a).x}" y1="${pos(a).y}" x2="${pos(b).x}" y2="${pos(b).y}"/>`).join('')}
      <g class="node you" transform="translate(${cx},${cy})"><circle r="26"/><text class="ini" text-anchor="middle" dy="3.5">VOCÊ</text></g>
      ${P.map(p => `<g class="node" data-node="${p.i}" transform="translate(${p.x},${p.y})"><circle r="${12 + p.h / 9}"/><text class="ini" text-anchor="middle" dy="3">${p.initials}</text><text text-anchor="middle" dy="${12 + p.h / 9 + 13}">${esc(last(p.name))} ${p.flag}</text></g>`).join('')}
    </svg>`;
  }

  function renderPeople() {
    const el = $('#peopleGrid'); if (!el) return;
    const r = S.report;
    let list = r.researchers.slice();
    if (S.peopleFilter === 'BR') list = list.filter(p => p.cc === 'BR');
    if (S.peopleFilter === 'intl') list = list.filter(p => p.cc !== 'BR');
    if (S.peopleFilter === 'fit') list.sort((a, b) => b.fit - a.fit);
    el.innerHTML = list.map((p, i) => {
      const fol = S.following.includes(r.seed + ':' + p.id);
      return `<div class="person">
        <div class="ps-top"><span class="av ${i % 3 ? 'light' : ''}">${p.initials}</span><div><div class="ps-name">${esc(p.name)}</div><div class="ps-aff">${esc(p.role)} · ${p.flag} ${esc(p.inst)}</div></div></div>
        <div><span class="pill ${p.tag === 'Mais citado' ? 'pill-dark' : ''}">${esc(p.tag)}</span> <span class="muted" style="font-size:12px">ativo em ${p.active}</span></div>
        <div class="ps-stats"><div><b>${p.h}</b><span>h-index</span></div><div><b>${p.papers}</b><span>no tema</span></div><div><b>${fmt(p.citations)}</b><span>citações</span></div></div>
        <div class="p-tags" style="margin:0">${p.topics.map(t => `<span class="pill pill-soft">${esc(t)}</span>`).join('')}</div>
        <div class="ps-recent">Recente: <em>${esc(p.recent)}</em></div>
        <div class="ps-foot">
          <span class="fit" title="Potencial de colaboração com sua ideia"><span class="fit-bar"><i style="width:${p.fit}%"></i></span>${p.fit}% encaixe</span>
          <span style="display:flex;gap:4px"><button class="btn btn-ghost btn-sm" data-follow="${p.id}">${fol ? 'Seguindo' : 'Seguir'}</button><button class="btn btn-primary btn-sm" data-connect="${p.id}">Conectar</button></span>
        </div>
      </div>`;
    }).join('') || '<div class="empty">Nenhum pesquisador neste filtro.</div>';
    $$('#peopleSeg button').forEach(b => b.classList.toggle('on', b.dataset.pfil === S.peopleFilter));
  }

  /* ----- limitations ----- */
  function pLimits(r) {
    const treated = store.get('lim:' + r.seed, []);
    const n = treated.filter(Boolean).length;
    return `
      <div class="box box-soft block" style="display:flex;justify-content:space-between;align-items:center;gap:20px;flex-wrap:wrap">
        <div><h3 class="h3" style="margin:0 0 4px">Checklist de robustez do seu projeto</h3><span class="muted" style="font-size:13px">Extraído da leitura de ${fmt(Math.round(r.stats.papers * 0.6))} textos completos. Marque o que seu desenho já resolve.</span></div>
        <div style="display:flex;align-items:center;gap:12px"><span class="mono" style="font-size:24px;font-weight:500" id="robScore">${n}/${r.limitations.length}</span><span class="muted" style="font-size:12px">limitações<br/>endereçadas</span></div>
      </div>
      <div class="limits">${r.limitations.map((l, i) => `
        <div class="limit">
          <div>
            <div style="display:flex;gap:8px;align-items:center"><span class="pill">${l.cat}</span></div>
            <h4>${esc(l.title)}</h4>
            <p>${esc(l.desc)}</p>
            <div class="fix"><b>Como mitigar →</b><span>${esc(l.fix)}</span></div>
          </div>
          <div class="lim-side">
            <div><span>Frequência na literatura</span><div class="freq-bar"><i style="width:${l.freq}%"></i></div><span class="mono" style="color:var(--fg)">${l.freq}% dos artigos</span></div>
            <div><span>Severidade</span><div class="sev">${[1, 2, 3].map(k => `<i class="${k <= l.sev ? 'on' : ''}"></i>`).join('')}</div></div>
            <div style="flex-direction:row;align-items:center;justify-content:space-between"><span>Meu projeto trata isso</span><button class="switch ${treated[i] ? 'on' : ''}" data-lim="${i}" aria-label="Alternar"></button></div>
          </div>
        </div>`).join('')}
      </div>`;
  }

  /* ----- gaps ----- */
  function pGaps(r) {
    return `<div class="gaps">${r.gaps.map((g, i) => `
      <div class="gap ${i === 0 ? 'top' : ''}">
        <div class="g-head"><span class="pill">${i === 0 ? '★ Melhor oportunidade · ' : ''}${esc(g.tag)}</span><span class="g-pot">Potencial ${g.potential}/100</span></div>
        <h4>${esc(g.title)}</h4>
        <p class="g-why">${esc(g.why)}</p>
        <div class="g-hyp"><b>HIPÓTESE SUGERIDA</b>${esc(g.hypothesis)}</div>
        <div class="g-foot"><span class="muted" style="font-size:12px">Esforço estimado: <strong style="color:inherit">${g.effort}</strong></span>
          <span style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn btn-ghost btn-sm" data-gap-new="${i}">${ic('search')} Pesquisar esta lacuna</button><button class="btn btn-ghost btn-sm" data-gap-write="${i}">${ic('pen')} Gerar projeto</button></span></div>
      </div>`).join('')}</div>`;
  }

  /* ----- resources ----- */
  function pResources(r) {
    const R = r.resources;
    const fitP = (f) => `<span class="pill ${f === 'Alto' ? 'pill-dark' : ''}">${f}</span>`;
    const confs = r.papers.map(p => p.venue).filter((v, i, a) => a.indexOf(v) === i && !/arXiv|Rxiv|SSRN/.test(v)).slice(0, 4);
    return `
      <div class="grid-2 block">
        <div>
          <h3 class="h3">${ic('db')} Datasets</h3>
          <div class="table-wrap"><table class="table">
            <thead><tr><th>Nome</th><th>Tamanho</th><th>Licença</th></tr></thead>
            <tbody>${R.datasets.map(d => `<tr><td><strong style="font-weight:500">${esc(d.name)}</strong><br/><span class="muted" style="font-size:12px">${esc(d.desc)}</span></td><td class="mono">${esc(d.size)}</td><td style="font-size:12px">${esc(d.license)}</td></tr>`).join('')}</tbody>
          </table></div>
        </div>
        <div>
          <h3 class="h3">${ic('code')} Código & repositórios</h3>
          <div class="box res-list">${R.repos.map(x => `
            <div class="repo"><span class="repo-ic">${ic('code')}</span><div><strong>${esc(x.owner)}/${esc(x.name)}</strong><p>${esc(x.desc)}</p><small><span>★ ${fmt(x.stars)}</span><span>${x.lang}</span><span>atualizado ${x.updated}</span></small></div></div>`).join('')}
          </div>
        </div>
      </div>
      <div class="block">
        <div class="h3-row"><h3 class="h3">${ic('zap')} Editais e fomento abertos</h3><span class="muted" style="font-size:12px">Ordenado por encaixe com sua ideia</span></div>
        <div class="table-wrap"><table class="table">
          <thead><tr><th>Agência</th><th>Chamada</th><th>Valor</th><th>Prazo</th><th>Encaixe</th><th></th></tr></thead>
          <tbody>${R.grants.map((g, i) => `<tr><td><strong style="font-weight:500">${esc(g.agency)}</strong></td><td>${esc(g.name)}</td><td class="mono">${esc(g.value)}</td><td class="mono">${new Date(g.deadline + 'T12:00').toLocaleDateString('pt-BR')}</td><td>${fitP(g.fit)}</td><td><button class="btn btn-ghost btn-sm" data-remind="${i}">${ic('bell')} Lembrar</button></td></tr>`).join('')}</tbody>
        </table></div>
      </div>
      <div class="block">
        <h3 class="h3">${ic('globe')} Onde publicar</h3>
        <div class="grid-2">${confs.map((c, i) => `<div class="box" style="display:flex;justify-content:space-between;align-items:center;gap:12px"><div><strong style="font-weight:500">${esc(c)}</strong><br/><span class="muted" style="font-size:12px">${i % 2 ? 'Periódico' : 'Alta aderência'} · ${r.papers.filter(p => p.venue === c).length} artigos do corpus</span></div><span class="pill">${['Fator alto', 'Open access', 'Rápida revisão', 'Qualis A1'][i % 4]}</span></div>`).join('')}</div>
      </div>`;
  }

  /* ----- references ----- */
  function pRefs() {
    return `
      <div class="toolbar">
        <div class="seg" id="refSeg"><button data-rs="abnt" class="on">ABNT</button><button data-rs="apa">APA</button><button data-rs="bibtex">BibTeX</button></div>
        <span style="flex:1"></span>
        <button class="btn btn-ghost btn-sm" data-action="copy-refs">${ic('copy')} Copiar tudo</button>
        <button class="btn btn-ghost btn-sm" data-action="export-bib">${ic('download')} Baixar .bib</button>
        <button class="btn btn-primary btn-sm" data-action="zotero">${ic('plug')} Enviar ao Zotero</button>
      </div>
      <div class="ref-list" id="refList"></div>`;
  }
  function renderRefs() {
    const el = $('#refList'); if (!el) return;
    el.innerHTML = S.report.papers.map((p, i) => {
      const c = Engine.cite(p, S.refStyle);
      return `<div class="ref"><span class="n">[${i + 1}]</span>${S.refStyle === 'bibtex' ? `<pre>${esc(c)}</pre>` : `<div class="t">${c}</div>`}<button class="btn-icon" data-copy-ref="${i}" title="Copiar">${ic('copy')}</button></div>`;
    }).join('');
    $$('#refSeg button').forEach(b => b.classList.toggle('on', b.dataset.rs === S.refStyle));
  }
  const allRefsText = () => S.report.papers.map((p, i) => (S.refStyle === 'bibtex' ? '' : `[${i + 1}] `) + stripTags(Engine.cite(p, S.refStyle))).join('\n\n');
  const bibText = () => S.report.papers.map(p => Engine.cite(p, 'bibtex')).join('\n\n');

  /* ----- write ----- */
  const TPLS = [
    { k: 'review', ic: 'book', t: 'Revisão de literatura', d: 'Seção pronta com citações' },
    { k: 'abstract', ic: 'file', t: 'Abstract (EN)', d: 'Estrutura IMRaD, 250 palavras' },
    { k: 'grant', ic: 'zap', t: 'Justificativa para edital', d: 'Relevância, lacuna e impacto' },
    { k: 'email', ic: 'mail', t: 'E-mail para colaborador', d: 'Primeiro contato personalizado' },
    { k: 'pitch', ic: 'target', t: 'Pitch de 1 minuto', d: 'Para banca, congresso ou investidor' },
  ];
  function pWrite() {
    return `<div class="write-grid">
      <div class="tpl-list">${TPLS.map(t => `<button class="tpl ${S.writeTpl === t.k ? 'on' : ''}" data-tpl="${t.k}"><span class="np-ic">${ic(t.ic)}</span><div><strong>${t.t}</strong><span>${t.d}</span></div></button>`).join('')}</div>
      <div class="editor">
        <div class="ed-bar">
          <select class="select" id="edTone"><option>Acadêmico formal</option><option>Direto e conciso</option><option>Divulgação científica</option></select>
          <select class="select" id="edLen"><option>Médio</option><option>Curto</option><option>Longo</option></select>
          <span class="sp"></span>
          <button class="btn btn-text btn-sm" data-action="ed-regen">${ic('refresh')} Regenerar</button>
          <button class="btn btn-text btn-sm" data-action="ed-copy">${ic('copy')} Copiar</button>
          <button class="btn btn-ghost btn-sm" data-action="ed-overleaf">${ic('external')} Overleaf</button>
        </div>
        <div class="ed-body" id="edBody" contenteditable="false">
          <div class="ed-placeholder"><span class="np-ic">${ic('sparkle')}</span><strong style="color:var(--fg)">Escolha um modelo à esquerda</strong><span>A IA escreve usando apenas as fontes deste relatório,<br/>com citações numeradas que você pode verificar.</span></div>
        </div>
      </div>
    </div>`;
  }

  function writeBlocks(k) {
    const r = S.report, a = r.analysis, P = r.papers;
    const m0 = a.methods[0].pt, m1 = a.methods[1].pt, s1 = a.s1.pt, s2 = a.s2.pt, g = a.goal.pt;
    const rv = P.findIndex(p => p.type === 'Revisão') + 1 || 2;
    const L = r.limitations, G = r.gaps[0];
    const br = r.researchers.find(x => x.cc === 'BR') || r.researchers[0];
    const au = (i) => `${last(P[i].authors[0])} et al. (${P[i].year})`;
    if (k === 'review') return [
      ['h2', 'Revisão de literatura'],
      ['p', `Nos últimos anos, a ${g} de ${s1} tem recebido atenção crescente da comunidade científica, com aproximadamente ${fmt(r.stats.papers)} publicações desde 2014 e crescimento médio de ${r.timeline.cagr}% ao ano [${rv}]. Os primeiros trabalhos basearam-se predominantemente em ${m1}, enquanto, a partir de 2023, abordagens com ${m0} passaram a dominar a produção [1][3].`],
      ['p', `${au(0)} ${lower1(P[0].tldr)} [1] Em linha semelhante, ${au(1)} ${lower1(P[1].tldr)} [2] Já ${au(2)} ${lower1(P[2].tldr)} [3]`],
      ['p', `Apesar dos avanços, persistem limitações importantes na literatura: ${lower1(L[0].title)}, ${lower1(L[1].title)} e ${lower1(L[2].title)} [${rv}][5]. ${L[1].desc} Além disso, ${lower1(r.findings[3].v)}`],
      ['p', `Nesse contexto, o presente trabalho se diferencia ao propor ${lower1(G.title)}. ${G.why} Nossa hipótese é que ${lower1(G.hypothesis)}`],
    ];
    if (k === 'abstract') {
      const ds = r.resources.datasets[0].name;
      return [
        ['h2', 'Abstract'],
        ['p', `<b>Background.</b> The ${a.goal.en} of ${a.s1.en} remains an open challenge. Although ${a.methods[0].en} have shown promising results [1][2], most prior studies rely on small, single-site samples and lack external validation [${rv}].`],
        ['p', `<b>Methods.</b> We propose a ${a.methods[0].en}-based framework that leverages ${a.s2.en} for ${a.goal.en} of ${a.s1.en}. Models will be developed on ${ds} and validated on an independent ${a.brazil ? 'Brazilian ' : ''}cohort, with subject-level splits and subgroup analyses, and compared against ${a.methods[1].en} baselines [3].`],
        ['p', `<b>Expected results.</b> We hypothesize that our approach will outperform baselines while remaining robust under distribution shift, and we will release code, model weights and a data card.`],
        ['p', `<b>Conclusions.</b> This work addresses a gap identified in ${fmt(r.stats.papers)} related publications${a.brazil ? ', namely the near absence of Brazilian data,' : ''} and may enable scalable, real-world ${a.goal.en} of ${a.s1.en}.`],
      ];
    }
    if (k === 'grant') {
      const gr = r.resources.grants[0];
      return [
        ['h2', 'Justificativa e relevância'],
        ['p', `<b>Relevância do problema.</b> A ${g} de ${s1} é um desafio de alto impacto ${a.brazil ? 'para o Brasil' : 'científico e social'}. A área cresceu ${r.timeline.cagr}% ao ano na última década, com ${fmt(r.stats.researchers)} pesquisadores ativos em ${r.stats.countries} países [${rv}].`],
        ['p', `<b>Estado da arte.</b> Trabalhos recentes demonstram o potencial de ${m0} [1][2], mas ${lower1(L[0].title)} e ${lower1(L[1].title)} limitam sua aplicação prática [3][5].`],
        ['p', `<b>Lacuna e originalidade.</b> Uma análise de novidade sobre ${fmt(r.stats.papers)} artigos e ${r.stats.patents} patentes indicou score de ${r.novelty}/100 (${r.prior.verdict.toLowerCase()}). O diferencial deste projeto é ${lower1(G.title)}, ainda não abordado pelos trabalhos mais próximos [1][2][3].`],
        ['p', `<b>Impacto esperado.</b> Além das contribuições científicas, o projeto produzirá dados e código abertos, formará recursos humanos e poderá subsidiar políticas públicas. A proposta está alinhada aos objetivos da chamada ${gr.agency} — ${gr.name}.`],
        ['p', `<b>Viabilidade.</b> A equipe contará com colaboração de ${br.name} (${br.inst}), referência na área (h-index ${br.h}), e utilizará bases já disponíveis como ${r.resources.datasets[0].name} e ${r.resources.datasets[1].name}.`],
      ];
    }
    if (k === 'email') return [
      ['h2', `Assunto: Possível colaboração em ${g} de ${s1}`],
      ['p', `Prezado(a) Prof(a). ${br.name},`],
      ['p', `Meu nome é Guilherme Medeiros e sou doutorando na Unicamp. Li com grande interesse seu trabalho recente, “${br.recent}”, que dialoga diretamente com o projeto que estou desenvolvendo.`],
      ['p', `Minha proposta investiga ${lower1(r.idea.replace(/\.$/, ''))}. Em um levantamento da literatura, identifiquei que ${lower1(G.why)} Acredito que sua experiência em ${br.topics[0]} poderia enriquecer muito o desenho do estudo.`],
      ['p', `Teria disponibilidade para uma conversa de 20 minutos nas próximas semanas? Posso enviar um resumo de duas páginas com antecedência.`],
      ['p', `Atenciosamente,<br/>Guilherme Medeiros<br/>Unicamp — Programa de Doutorado`],
    ];
    return [
      ['h2', 'Pitch de 1 minuto'],
      ['p', `<b>O problema.</b> A ${g} de ${s1} ainda é difícil, cara e tardia. Mesmo com ${fmt(r.stats.papers)} estudos publicados, ${lower1(L[1].desc)}`],
      ['p', `<b>A ideia.</b> Usar ${m0} sobre ${s2} para ${g} de ${s1} — ${a.brazil ? 'com dados e população brasileiros, algo praticamente inexistente na literatura' : 'com validação externa desde o primeiro dia'}.`],
      ['p', `<b>Por que agora.</b> ${r.findings[0].v} Os dados e ferramentas necessários já estão disponíveis (${r.resources.datasets[0].name}).`],
      ['p', `<b>Por que nós.</b> Novidade de ${r.novelty}/100 frente ao estado da arte e parceria com ${br.name} (${br.inst}).`],
    ];
  }

  let writeTimer = null;
  function generateWrite(k) {
    S.writeTpl = k;
    $$('.tpl').forEach(t => t.classList.toggle('on', t.dataset.tpl === k));
    const body = $('#edBody'); body.setAttribute('contenteditable', 'false');
    const blocks = writeBlocks(k);
    const fmtText = (t) => t.replace(/\[(\d+)\]/g, (_, n) => `<span class="cite" data-cite="${n}">${n}</span>`);
    body.innerHTML = '';
    clearTimeout(writeTimer);
    let bi = 0, wi = 0, words = [], el = null;
    const step = () => {
      if (bi >= blocks.length) { body.querySelector('.caret-blink')?.remove(); body.setAttribute('contenteditable', 'true'); return; }
      if (!el) { el = document.createElement(blocks[bi][0]); body.appendChild(el); words = blocks[bi][1].split(/(\s+)/); wi = 0; }
      wi = Math.min(words.length, wi + 3);
      const done = words.slice(0, wi).join('');
      // avoid rendering half-open tags
      const safe = done.lastIndexOf('<') > done.lastIndexOf('>') ? done.slice(0, done.lastIndexOf('<')) : done;
      el.innerHTML = fmtText(safe) + '<span class="caret-blink"></span>';
      if (wi >= words.length) { el.innerHTML = fmtText(blocks[bi][1]); bi++; el = null; }
      const v = $('#view-report'); const rect = body.getBoundingClientRect();
      if (rect.bottom > window.innerHeight) v.scrollTop += 6;
      writeTimer = setTimeout(step, 28);
    };
    step();
  }

  /* ---------------- chat ---------------- */
  const SUGGEST = ['Isso já foi feito?', 'Quem devo contatar no Brasil?', 'Quais datasets usar?', 'Principais limitações', 'Sugira uma pergunta de pesquisa', 'Editais abertos'];
  function resetChat() {
    const r = S.report;
    $('#chatBody').innerHTML = '';
    aiMsg(`Li as ${fmt(r.stats.scanned)} fontes deste relatório. Pergunte qualquer coisa sobre <strong>${esc(r.analysis.s1.pt)}</strong> — vou responder citando os artigos.`);
    $('#chatSuggest').innerHTML = SUGGEST.map(s => `<button data-suggest="${esc(s)}">${esc(s)}</button>`).join('');
  }
  function aiMsg(html) {
    const d = document.createElement('div'); d.className = 'msg ai';
    d.innerHTML = `<span class="ai-av">${ic('sparkle')}</span><div class="ai-txt">${html}</div>`;
    $('#chatBody').appendChild(d); $('#chatBody').scrollTop = 1e6;
    return d;
  }
  function ask(q) {
    if (!q.trim() || !S.report) return;
    app.classList.add('chat-open');
    const u = document.createElement('div'); u.className = 'msg user'; u.textContent = q;
    $('#chatBody').appendChild(u);
    const t = aiMsg('<span class="typing"><i></i><i></i><i></i></span>');
    $('#chatBody').scrollTop = 1e6;
    setTimeout(() => { $('.ai-txt', t).innerHTML = Engine.answer(q, S.report); $('#chatBody').scrollTop = 1e6; }, 700 + Math.random() * 700);
  }

  /* ---------------- library ---------------- */
  function renderLibrary(q = '') {
    const ql = q.toLowerCase();
    const hist = S.history.filter(h => !ql || h.idea.toLowerCase().includes(ql));
    const saved = S.saved.filter(s => !ql || (s.title + s.idea).toLowerCase().includes(ql));
    $('#libraryWrap').innerHTML = `
      <div class="page-head"><div><h1>Biblioteca</h1><p>${S.history.length} relatórios · ${S.saved.length} artigos salvos</p></div>
        <div class="search-in" style="max-width:320px">${ic('search')}<input id="libQ" placeholder="Buscar na biblioteca…" value="${esc(q)}"/></div></div>
      <h3 class="h3">Relatórios</h3>
      <div class="lib-grid block">
        <button class="lib-card new" data-action="new"><span class="np-ic">${ic('plus')}</span>Nova pesquisa</button>
        ${hist.map(h => `<button class="lib-card" data-open-hist="${h.seed}">
          <div class="lc-top"><span>${esc((h.field || '').toUpperCase())}</span><span>${ago(h.createdAt)}</span></div>
          <h3>${esc(h.idea.length > 90 ? h.idea.slice(0, 90) + '…' : h.idea)}</h3>
          <div class="lc-foot"><span class="mini-gauge"><span class="mg"><i style="width:${h.novelty}%"></i></span>${h.novelty}/100</span><span>${fmt(h.papers || 0)} artigos ${S.monitored.includes(h.seed) ? '· 👁' : ''}</span></div>
        </button>`).join('')}
      </div>
      <h3 class="h3">Artigos salvos</h3>
      ${saved.length ? `<div class="papers">${saved.map(s => `<article class="paper" data-saved-open="${s.seed}:${s.id}" style="grid-template-columns:1fr auto">
        <div><h4 class="p-title">${esc(s.title)}</h4><div class="p-meta"><span>${esc(s.authors.map(last).join(', '))}</span><span class="sep">•</span><span>${esc(s.venue)}</span><span class="sep">•</span><span>${s.year}</span></div><p class="p-tldr"><b>DE</b><span>${esc(s.idea)}</span></p></div>
        <div class="p-actions"><button class="btn-icon" data-unsave="${s.seed}:${s.id}" title="Remover">${ic('trash')}</button></div></article>`).join('')}</div>`
        : `<div class="box empty">Nenhum artigo salvo ainda. Use ${ic('bookmark').replace('<svg', '<svg style="width:14px;height:14px;display:inline;vertical-align:-2px"')} em qualquer artigo para salvá-lo aqui.</div>`}`;
    const inp = $('#libQ');
    inp.addEventListener('input', () => { const v = inp.value; renderLibrary(v); const n = $('#libQ'); n.focus(); n.setSelectionRange(v.length, v.length); });
  }

  /* ---------------- alerts ---------------- */
  function alertFeed() {
    const items = [];
    S.history.filter(h => S.monitored.includes(h.seed)).forEach((h, hi) => {
      const r = Engine.generate(h.idea);
      r.papers.slice(4, 7).forEach((p, i) => items.push({ key: `${h.seed}:${p.id}`, seed: h.seed, pid: p.id, title: p.title, venue: p.venue, idea: h.idea, sim: Math.max(55, p.relevance - 4), when: ['hoje', 'ontem', 'há 3 dias'][i], type: i === 0 && hi === 0 ? 'Preprint' : p.type }));
    });
    return items;
  }
  function updateBadge() {
    const n = alertFeed().filter(i => !S.readAlerts.includes(i.key)).length;
    $('#alertBadge').textContent = n; $('#alertBadge').style.display = n ? '' : 'none';
  }
  function renderAlerts() {
    const feed = alertFeed();
    $('#alertsWrap').innerHTML = `
      <div class="page-head"><div><h1>Alertas</h1><p>Avisamos quando surgir algo novo e parecido com suas ideias.</p></div>
        <div style="display:flex;gap:8px"><button class="btn btn-ghost btn-sm" data-action="mark-read">${ic('check')} Marcar tudo como lido</button><button class="btn btn-primary btn-sm" data-action="new">${ic('plus')} Novo alerta</button></div></div>
      <div class="cols-main">
        <div>
          <h3 class="h3">Novidades <span class="muted">· ${feed.length}</span></h3>
          <div class="feed">${feed.length ? feed.map(f => `
            <div class="feed-item ${S.readAlerts.includes(f.key) ? '' : 'unread'}" data-feed="${f.key}" style="cursor:pointer">
              <span class="np-ic">${ic(f.type === 'Preprint' ? 'zap' : 'file')}</span>
              <div><h4>${esc(f.title)}</h4><p>${esc(f.venue)} · ${f.when} · relacionado a “${esc(f.idea.slice(0, 54))}…”</p></div>
              <div class="feed-sim">${f.sim}%<small>similar</small></div>
            </div>`).join('') : '<div class="box empty">Ative o monitoramento em algum relatório para receber alertas.</div>'}
          </div>
        </div>
        <div>
          <h3 class="h3">Tópicos monitorados</h3>
          <div class="alert-cfg">${S.history.map(h => `
            <div class="ac"><div class="ac-txt"><strong>${esc(h.idea)}</strong><span>${S.monitored.includes(h.seed) ? 'Semanal · e-mail + app' : 'Pausado'}</span></div><button class="switch ${S.monitored.includes(h.seed) ? 'on' : ''}" data-mon="${h.seed}" aria-label="Monitorar"></button></div>`).join('')}
          </div>
          <div class="box box-soft" style="margin-top:14px;font-size:13px">
            <strong>Frequência</strong>
            <div class="seg" style="margin-top:10px"><button>Diário</button><button class="on">Semanal</button><button>Mensal</button></div>
            <p class="muted" style="margin:12px 0 0">Também avisamos quando um artigo com similaridade &gt; 85% for publicado — imediatamente.</p>
          </div>
        </div>
      </div>`;
    hydrate($('#alertsWrap'));
    $$('#alertsWrap .seg button').forEach(b => b.addEventListener('click', () => { $$('#alertsWrap .seg button').forEach(x => x.classList.toggle('on', x === b)); toast(`Frequência: ${b.textContent}`, 'clock'); }));
  }
  function toggleMonitor(seed) {
    seed = Number(seed);
    S.monitored = S.monitored.includes(seed) ? S.monitored.filter(x => x !== seed) : [...S.monitored, seed];
    store.set('monitored', S.monitored);
    updateBadge();
    return S.monitored.includes(seed);
  }

  /* ---------------- notifications ---------------- */
  function renderNotifs() {
    const h = S.history;
    const items = [
      { ic: 'zap', t: `Novo preprint 91% similar a “${(h[0]?.idea || '').slice(0, 40)}…”`, w: 'há 2 h', u: true, act: h[0] ? `hist:${h[0].seed}` : '' },
      { ic: 'refresh', t: `Relatório “${(h[1]?.idea || 'Desmatamento').slice(0, 34)}…” atualizado com 12 novos artigos`, w: 'há 6 h', u: true, act: h[1] ? `hist:${h[1].seed}` : '' },
      { ic: 'users', t: 'Ana Moreira aceitou seu convite de colaboração', w: 'ontem', u: false },
      { ic: 'clock', t: 'Edital FAPESP Jovem Pesquisador fecha em 14 dias', w: 'há 2 dias', u: false },
    ];
    $('#notifPanel').innerHTML = `<div class="np-head"><strong>Notificações</strong><button class="btn btn-text btn-sm" data-action="notifs-read">Marcar como lidas</button></div>` +
      items.map(i => `<div class="np-item ${i.u ? 'unread' : ''}" data-notif="${i.act || ''}"><span class="np-ic">${ic(i.ic)}</span><div><p>${esc(i.t)}</p><small>${i.w}</small></div></div>`).join('');
  }

  /* ---------------- modals ---------------- */
  function openModal(html, wide = false) {
    $('#modal').className = 'modal' + (wide ? ' wide' : '');
    $('#modal').innerHTML = html; hydrate($('#modal'));
    $('#modalBg').classList.add('on');
  }
  const closeModal = () => $('#modalBg').classList.remove('on');
  const mHead = (t, p) => `<div class="md-head"><div><h3>${t}</h3>${p ? `<p>${p}</p>` : ''}</div><button class="btn-icon" data-action="modal-close">${ic('x')}</button></div>`;

  const MODALS = {
    share() {
      const r = S.report; const url = `https://app.thesis.ai/r/${r.slug}-${r.seed.toString(36)}`;
      openModal(`${mHead('Compartilhar relatório', 'Convide orientador(a), coautores ou sua banca.')}
        <div class="md-body">
          <div class="copy-field"><input class="input" readonly value="${url}"/><button class="btn btn-primary" data-copy-text="${url}">${ic('link')} Copiar</button></div>
          <div class="copy-field"><input class="input" id="inviteEmail" placeholder="email@universidade.br" style="font-family:var(--font);font-size:14px"/><select class="select"><option>Pode comentar</option><option>Pode editar</option><option>Somente leitura</option></select><button class="btn btn-ghost" data-action="invite">Convidar</button></div>
          <div class="h3" style="margin:6px 0 0">Com acesso</div>
          <div class="member"><span class="av">GM</span><div><strong>Guilherme M. (você)</strong><span>guilherme@unicamp.br</span></div><span class="muted">Proprietário</span></div>
          <div class="member"><span class="av" style="background:var(--bg-muted);color:var(--fg)">PL</span><div><strong>Profa. Paula Lima</strong><span>orientadora</span></div><span class="muted">Pode comentar</span></div>
          <div class="ac" style="padding:0"><div class="ac-txt"><strong>Link público</strong><span>Qualquer pessoa com o link pode ver</span></div><button class="switch" data-switch></button></div>
        </div>`);
    },
    export() {
      openModal(`${mHead('Exportar relatório', 'Escolha o formato.')}
        <div class="md-body"><div class="integ-grid">
          ${[['PDF', 'Relatório completo formatado', 'pdf'], ['BibTeX', `${S.report.papers.length} referências (.bib)`, 'bib'], ['Markdown', 'Para Obsidian, GitHub…', 'md'], ['CSV', 'Artigos e métricas', 'csv'], ['Notion', 'Página no seu workspace', 'notion'], ['Overleaf', 'Projeto LaTeX com refs', 'overleaf']]
            .map(([n, d, k]) => `<button class="integ" data-exp="${k}" style="text-align:left"><span class="integ-logo">${n[0]}</span><div><strong>${n}</strong><span>${d}</span></div>${ic('arrow')}</button>`).join('')}
        </div></div>`);
    },
    integrations() {
      const list = [['Zotero', 'Sincronize referências salvas'], ['Mendeley', 'Importe sua biblioteca'], ['Overleaf', 'Envie seções e .bib'], ['Notion', 'Exporte relatórios como páginas'], ['Google Drive', 'Salve PDFs e exports'], ['Slack', 'Receba alertas no canal do lab'], ['ORCID', 'Importe suas publicações'], ['Lattes', 'Preencha seu perfil (CNPq)']];
      openModal(`${mHead('Integrações', 'Conecte a Thesis às ferramentas que você já usa.')}
        <div class="md-body"><div class="integ-grid">${list.map(([n, d]) => `<div class="integ"><span class="integ-logo">${n[0]}</span><div><strong>${n}</strong><span>${d}</span></div><button class="switch ${S.integrations[n] ? 'on' : ''}" data-integ="${n}"></button></div>`).join('')}</div></div>`, true);
    },
    team() {
      openModal(`${mHead('Equipe · Lab de Computação Aplicada', '3 de 15 assentos usados no plano Lab (teste).')}
        <div class="md-body">
          <div class="copy-field"><input class="input" id="inviteEmail" placeholder="convide por e-mail" style="font-family:var(--font);font-size:14px"/><button class="btn btn-primary" data-action="invite">Convidar</button></div>
          ${[['GM', 'Guilherme M. (você)', 'Doutorando · Admin', 'Admin'], ['PL', 'Profa. Paula Lima', 'Orientadora', 'Editor'], ['RS', 'Rafael Souza', 'Mestrando', 'Comentador']].map(([i, n, d, r], k) => `<div class="member"><span class="av" ${k ? 'style="background:var(--bg-muted);color:var(--fg)"' : ''}>${i}</span><div><strong>${n}</strong><span>${d}</span></div><select class="select"><option>${r}</option><option>Editor</option><option>Comentador</option><option>Leitor</option></select></div>`).join('')}
          <div class="box box-soft" style="font-size:13px"><strong>Workspace compartilhado</strong><p class="muted" style="margin:4px 0 0">Relatórios, alertas e bibliotecas ficam visíveis para todo o lab. Comentários com @menção.</p></div>
        </div>`);
    },
    upgrade() {
      openModal(`${mHead('Planos', 'Você está no Researcher. Universidades públicas têm 50% de desconto no Lab.')}
        <div class="md-body"><div class="mplans">
          <div class="mplan"><strong>Explorer</strong><b>R$ 0</b><ul><li>3 relatórios/mês</li><li>50 artigos/relatório</li></ul><button class="btn btn-ghost btn-sm">Rebaixar</button></div>
          <div class="mplan cur"><strong>Researcher · atual</strong><b>R$ 49</b><ul><li>Ilimitado</li><li>Leitura de PDF</li><li>Alertas e chat</li></ul><button class="btn btn-ghost btn-sm" disabled>Plano atual</button></div>
          <div class="mplan dark"><strong>Lab</strong><b>R$ 299</b><ul><li>15 membros</li><li>Workspaces</li><li>Dimensions + Lens.org</li><li>SSO</li></ul><button class="btn btn-sm" data-action="do-upgrade">Testar 14 dias grátis</button></div>
        </div></div>`, true);
    },
    settings() {
      openModal(`${mHead('Configurações', 'Perfil e privacidade.')}
        <div class="md-body">
          <div class="grid-2"><div class="field"><label>Nome</label><input class="input" value="Guilherme Medeiros"/></div><div class="field"><label>Instituição</label><input class="input" value="Unicamp"/></div></div>
          <div class="grid-2"><div class="field"><label>Área principal</label><select class="select" style="height:42px"><option>Ciência da Computação</option><option>Ciências da Saúde</option><option>Ciências Ambientais</option></select></div><div class="field"><label>Idioma do relatório</label><select class="select" style="height:42px"><option>Português</option><option>English</option><option>Español</option></select></div></div>
          <div class="ac" style="padding:0"><div class="ac-txt"><strong>Nunca usar minhas ideias para treinar modelos</strong><span>Sempre ativo em todos os planos</span></div><button class="switch on" disabled></button></div>
          <div class="ac" style="padding:0"><div class="ac-txt"><strong>Resumo semanal por e-mail</strong><span>Novidades dos seus tópicos monitorados</span></div><button class="switch on" data-switch></button></div>
          <div class="ac" style="padding:0"><div class="ac-txt"><strong>Apagar todos os dados locais</strong><span>Histórico, salvos e preferências deste navegador</span></div><button class="btn btn-ghost btn-sm" data-action="wipe">Apagar</button></div>
        </div>
        <div class="md-foot"><a href="index.html" target="_top" class="btn btn-text btn-sm">Voltar à apresentação</a><button class="btn btn-primary btn-sm" data-action="save-settings">Salvar</button></div>`);
    },
    help() {
      const rows = [['Paleta de comandos', '⌘ K'], ['Nova pesquisa', 'N'], ['Trocar de aba no relatório', '1 – 9'], ['Filtrar artigos', '/'], ['Abrir chat', 'C'], ['Fechar janelas', 'Esc']];
      openModal(`${mHead('Atalhos de teclado')}<div class="md-body"><div class="shortcuts">${rows.map(([a, k]) => `<span>${a}</span><span>${k.split(' ').map(x => `<span class="kbd">${x}</span>`).join(' ')}</span>`).join('')}</div></div>`);
    },
  };

  /* ---------------- palette ---------------- */
  let palItems = [], palIdx = 0;
  function openPalette() {
    $('#paletteBg').classList.add('on'); $('#palInput').value = ''; renderPalette(''); setTimeout(() => $('#palInput').focus(), 30);
  }
  const closePalette = () => $('#paletteBg').classList.remove('on');
  function renderPalette(q) {
    const ql = q.toLowerCase();
    const cmds = [
      { g: 'Comandos', ic: 'plus', t: 'Nova pesquisa', k: 'N', run: () => goNew() },
      { g: 'Comandos', ic: 'book', t: 'Ir para Biblioteca', run: () => { renderLibrary(); showView('library'); } },
      { g: 'Comandos', ic: 'bell', t: 'Ir para Alertas', run: () => { renderAlerts(); showView('alerts'); } },
      { g: 'Comandos', ic: 'plug', t: 'Integrações', run: () => MODALS.integrations() },
      { g: 'Comandos', ic: 'users', t: 'Gerenciar equipe', run: () => MODALS.team() },
      { g: 'Comandos', ic: 'help', t: 'Atalhos de teclado', run: () => MODALS.help() },
    ];
    if (S.report && S.view === 'report') {
      cmds.push({ g: 'Relatório atual', ic: 'chat', t: 'Perguntar ao relatório', k: 'C', run: () => { app.classList.add('chat-open'); $('#chatText').focus(); } });
      cmds.push({ g: 'Relatório atual', ic: 'download', t: 'Exportar como PDF', run: () => window.print() });
      cmds.push({ g: 'Relatório atual', ic: 'sparkle', t: 'Escrever revisão de literatura', run: () => { setTab('write'); generateWrite('review'); } });
      TABS.forEach(([k, l], i) => cmds.push({ g: 'Relatório atual', ic: 'layers', t: `Aba: ${l}`, k: String(i + 1), run: () => setTab(k) }));
      S.report.papers.forEach(p => cmds.push({ g: 'Artigos', ic: 'file', t: p.title, sub: `${p.venue} · ${p.year}`, run: () => openPaper(p.id), hidden: !ql }));
    }
    S.history.forEach(h => cmds.push({ g: 'Relatórios', ic: 'clock', t: h.idea, sub: `${h.novelty}/100`, run: () => openHistory(h.seed) }));
    palItems = cmds.filter(c => ql ? (c.t + ' ' + (c.sub || '')).toLowerCase().includes(ql) : !c.hidden).slice(0, 40);
    if (ql && ql.length > 3 && !palItems.length) palItems.push({ g: 'Pesquisar', ic: 'sparkle', t: `Pesquisar “${q}” com IA`, run: () => runResearch(q) });
    else if (ql.length > 6) palItems.push({ g: 'Pesquisar', ic: 'sparkle', t: `Nova pesquisa: “${q}”`, run: () => runResearch(q) });
    palIdx = 0;
    let g = '';
    $('#palList').innerHTML = palItems.map((c, i) => {
      const head = c.g !== g ? `<div class="pal-group">${(g = c.g)}</div>` : '';
      return `${head}<div class="pal-item ${i === 0 ? 'on' : ''}" data-pal="${i}">${I(c.ic)}<span class="t">${esc(c.t)}</span>${c.sub ? `<small>${esc(c.sub)}</small>` : ''}${c.k ? `<span class="kbd">${c.k}</span>` : ''}</div>`;
    }).join('') || '<div class="empty">Nada encontrado.</div>';
  }
  function palMove(d) {
    if (!palItems.length) return;
    palIdx = (palIdx + d + palItems.length) % palItems.length;
    $$('.pal-item').forEach(el => el.classList.toggle('on', Number(el.dataset.pal) === palIdx));
    $(`.pal-item[data-pal="${palIdx}"]`)?.scrollIntoView({ block: 'nearest' });
  }
  function palRun(i) { const c = palItems[i]; if (!c) return; closePalette(); c.run(); }

  function goNew(shouldFocus = !isEmbed) { runToken++; S.running = false; showView('new'); if (shouldFocus) setTimeout(() => $('#idea').focus(), 50); }

  /* ---------------- global events ---------------- */
  document.addEventListener('click', (e) => {
    const t = e.target;
    const A = t.closest('[data-action]');
    if (A) {
      const act = A.dataset.action;
      if (act !== 'notifs') $('#notifPanel').classList.remove('on');
      switch (act) {
        case 'new': e.preventDefault(); goNew(); closeModal(); return;
        case 'palette': openPalette(); return;
        case 'toggle-sidebar': app.classList.toggle('sb-open'); return;
        case 'integrations': e.preventDefault(); MODALS.integrations(); return;
        case 'team': e.preventDefault(); MODALS.team(); return;
        case 'upgrade': MODALS.upgrade(); return;
        case 'settings': MODALS.settings(); return;
        case 'help': MODALS.help(); return;
        case 'notifs': renderNotifs(); $('#notifPanel').classList.toggle('on'); return;
        case 'notifs-read': $$('.np-item').forEach(x => x.classList.remove('unread')); $('.notif-dot').style.display = 'none'; return;
        case 'modal-close': closeModal(); return;
        case 'drawer-close': closeDrawer(); return;
        case 'attach': $('#fileInput').click(); return;
        case 'voice': voiceDictation(); return;
        case 'refine': refineIdea(); return;
        case 'skip': skip = true; wake && wake(); return;
        case 'share': MODALS.share(); return;
        case 'export': MODALS.export(); return;
        case 'rerun': runResearch(S.report.idea); return;
        case 'monitor': {
          const on = toggleMonitor(S.report.seed);
          A.classList.toggle('on', on); A.innerHTML = `${ic('eye')} ${on ? 'Monitorando' : 'Monitorar'}`;
          toast(on ? 'Você será avisado sobre novos artigos parecidos' : 'Monitoramento pausado', 'bell'); return;
        }
        case 'chat-close': app.classList.remove('chat-open'); notifyParent(); return;
        case 'chat-open': app.classList.add('chat-open'); notifyParent(); if (!isEmbed) setTimeout(() => $('#chatText').focus(), 300); return;
        case 'export-bib': download(`${S.report.slug}.bib`, bibText()); toast('Arquivo .bib baixado', 'download'); return;
        case 'copy-refs': copy(allRefsText(), `${S.report.papers.length} referências copiadas`); return;
        case 'zotero': toast(S.integrations.Zotero ? `${S.report.papers.length} referências enviadas à coleção “Thesis”` : 'Conecte o Zotero em Integrações', 'plug'); return;
        case 'prisma-export': toast('Fluxograma PRISMA exportado (simulado)', 'download'); return;
        case 'export-people': {
          const rows = [['nome', 'instituicao', 'pais', 'h_index', 'artigos_no_tema', 'encaixe']].concat(S.report.researchers.map(p => [p.name, p.inst, p.country, p.h, p.papers, p.fit]));
          download(`pesquisadores-${S.report.slug}.csv`, rows.map(r => r.map(x => `"${x}"`).join(',')).join('\n'), 'text/csv'); toast('CSV baixado', 'download'); return;
        }
        case 'read-pdf': toast('Abrindo leitor com anotações da IA… (simulado)', 'file'); return;
        case 'ed-regen': if (S.writeTpl) generateWrite(S.writeTpl); else toast('Escolha um modelo primeiro', 'alert'); return;
        case 'ed-copy': copy($('#edBody').innerText, 'Texto copiado'); return;
        case 'ed-overleaf': toast(S.integrations.Overleaf ? 'Enviado ao Overleaf' : 'Conecte o Overleaf em Integrações', 'external'); return;
        case 'invite': { const v = $('#inviteEmail')?.value.trim(); toast(v ? `Convite enviado para ${esc(v)}` : 'Digite um e-mail', v ? 'mail' : 'alert'); if (v) $('#inviteEmail').value = ''; return; }
        case 'do-upgrade': closeModal(); toast('Teste do plano Lab ativado por 14 dias 🎉', 'zap'); $('.usage-row span').textContent = 'Plano Lab (teste)'; return;
        case 'save-settings': closeModal(); toast('Configurações salvas', 'check'); return;
        case 'wipe':
          if (A.dataset.confirm) { store.clear(); location.reload(); }
          else { A.dataset.confirm = 1; A.textContent = 'Clique de novo para confirmar'; }
          return;
        case 'mark-read': S.readAlerts = alertFeed().map(i => i.key); store.set('readAlerts', S.readAlerts); renderAlerts(); updateBadge(); return;
      }
    }
    if (!t.closest('.notif-wrap')) $('#notifPanel').classList.remove('on');

    const nav = t.closest('[data-view]');
    if (nav) {
      e.preventDefault();
      const v = nav.dataset.view;
      if (v === 'new') { goNew(); return; }
      if (v === 'library') renderLibrary();
      if (v === 'alerts') renderAlerts();
      showView(v); return;
    }
    const hist = t.closest('[data-open-hist]'); if (hist) { openHistory(hist.dataset.openHist); return; }
    const notif = t.closest('[data-notif]');
    if (notif) { $('#notifPanel').classList.remove('on'); const a = notif.dataset.notif; if (a.startsWith('hist:')) openHistory(a.slice(5)); else toast('Notificação aberta', 'bell'); return; }
    const tab = t.closest('[data-tab]'); if (tab) { setTab(tab.dataset.tab); return; }
    const go = t.closest('[data-goto]'); if (go) { setTab(go.dataset.goto); return; }

    // papers
    const sv = t.closest('[data-save]'); if (sv) { e.stopPropagation(); toggleSave(sv.dataset.save); return; }
    const cp = t.closest('[data-cite-paper]'); if (cp) { const p = S.report.papers.find(x => x.id === cp.dataset.citePaper); copy(stripTags(Engine.cite(p, 'abnt')), 'Citação ABNT copiada'); return; }
    const ex = t.closest('[data-ext]'); if (ex) { const p = S.report.papers.find(x => x.id === ex.dataset.ext); toast(`DOI ${p.doi} (link simulado)`, 'external'); return; }
    const ap = t.closest('[data-ask-paper]'); if (ap) { const p = S.report.papers.find(x => x.id === ap.dataset.askPaper); closeDrawer(); ask(`Quais as principais contribuições e limitações de "${p.title}"?`); return; }
    const op = t.closest('[data-open-paper]'); if (op) { e.preventDefault(); openPaper(op.dataset.openPaper); return; }
    const ci = t.closest('[data-cite]'); if (ci && S.report) { const p = S.report.papers[Number(ci.dataset.cite) - 1]; if (p) openPaper(p.id); return; }
    const pr = t.closest('.paper[data-paper]'); if (pr) { openPaper(pr.dataset.paper); return; }
    const pf = t.closest('[data-pf]'); if (pf) { S.pf[pf.dataset.pf] = !S.pf[pf.dataset.pf]; renderPaperList(); return; }

    // people
    const pfil = t.closest('[data-pfil]'); if (pfil) { S.peopleFilter = pfil.dataset.pfil; renderPeople(); return; }
    const fol = t.closest('[data-follow]');
    if (fol) {
      const key = S.report.seed + ':' + fol.dataset.follow;
      S.following = S.following.includes(key) ? S.following.filter(x => x !== key) : [...S.following, key];
      store.set('following', S.following);
      fol.textContent = S.following.includes(key) ? 'Seguindo' : 'Seguir';
      if (S.following.includes(key)) toast('Você receberá as novas publicações deste pesquisador', 'bell');
      return;
    }
    const con = t.closest('[data-connect]');
    if (con) {
      const p = S.report.researchers.find(x => x.id === con.dataset.connect);
      con.textContent = 'Convite enviado'; con.disabled = true;
      toast(`Convite de colaboração enviado para ${esc(p.name)} (simulado)`, 'mail'); return;
    }
    const node = t.closest('[data-node]'); if (node) { netSelect(Number(node.dataset.node), true); return; }
    if (t.closest('#netBox') && !t.closest('.net-info')) { netSelect(-1); }

    // limits / gaps / resources
    const lim = t.closest('[data-lim]');
    if (lim) {
      const k = 'lim:' + S.report.seed; const arr = store.get(k, []); const i = Number(lim.dataset.lim);
      arr[i] = !arr[i]; store.set(k, arr); lim.classList.toggle('on', arr[i]);
      $('#robScore').textContent = `${arr.filter(Boolean).length}/${S.report.limitations.length}`; return;
    }
    const gn = t.closest('[data-gap-new]');
    if (gn) { const g = S.report.gaps[Number(gn.dataset.gapNew)]; goNew(); $('#idea').value = `${g.title}. ${g.hypothesis}`; $('#idea').dispatchEvent(new Event('input')); toast('Lacuna carregada como nova pesquisa', 'search'); return; }
    const gw = t.closest('[data-gap-write]'); if (gw) { setTab('write'); generateWrite('grant'); return; }
    const rem = t.closest('[data-remind]'); if (rem) { const g = S.report.resources.grants[Number(rem.dataset.remind)]; rem.innerHTML = `${ic('check')} Lembrete criado`; toast(`Lembraremos 14 dias antes do prazo de ${g.agency}`, 'bell'); return; }

    // refs / write
    const rs = t.closest('[data-rs]'); if (rs) { S.refStyle = rs.dataset.rs; renderRefs(); return; }
    const cr = t.closest('[data-copy-ref]'); if (cr) { const p = S.report.papers[Number(cr.dataset.copyRef)]; copy(stripTags(Engine.cite(p, S.refStyle)), 'Referência copiada'); return; }
    const tp = t.closest('[data-tpl]'); if (tp) { generateWrite(tp.dataset.tpl); return; }

    // chat
    const sg = t.closest('[data-suggest]'); if (sg) { ask(sg.dataset.suggest); return; }

    // modals
    const rf = t.closest('[data-refine]'); if (rf) { $('#idea').value = rf.dataset.refine; $('#idea').dispatchEvent(new Event('input')); closeModal(); toast('Ideia refinada', 'sparkle'); return; }
    const ct = t.closest('[data-copy-text]'); if (ct) { copy(ct.dataset.copyText, 'Link copiado'); return; }
    const sw = t.closest('[data-switch]'); if (sw) { sw.classList.toggle('on'); return; }
    const ig = t.closest('[data-integ]');
    if (ig) { const n = ig.dataset.integ; S.integrations[n] = !S.integrations[n]; store.set('integrations', S.integrations); ig.classList.toggle('on', S.integrations[n]); toast(S.integrations[n] ? `${n} conectado` : `${n} desconectado`, 'plug'); return; }
    const xp = t.closest('[data-exp]');
    if (xp) {
      const k = xp.dataset.exp; const r = S.report; closeModal();
      if (k === 'pdf') setTimeout(() => window.print(), 200);
      else if (k === 'bib') { download(`${r.slug}.bib`, bibText()); toast('Arquivo .bib baixado', 'download'); }
      else if (k === 'md') { download(`${r.slug}.md`, toMarkdown(r), 'text/markdown'); toast('Markdown baixado', 'download'); }
      else if (k === 'csv') { download(`artigos-${r.slug}.csv`, [['titulo', 'autores', 'venue', 'ano', 'citacoes', 'relevancia', 'doi']].concat(r.papers.map(p => [p.title, p.authors.join('; '), p.venue, p.year, p.citations, p.relevance, p.doi])).map(x => x.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n'), 'text/csv'); toast('CSV baixado', 'download'); }
      else toast(`Exportado para ${k === 'notion' ? 'Notion' : 'Overleaf'} (simulado)`, 'external');
      return;
    }
    const mon = t.closest('[data-mon]'); if (mon) { const on = toggleMonitor(mon.dataset.mon); mon.classList.toggle('on', on); mon.previousElementSibling.querySelector('span').textContent = on ? 'Semanal · e-mail + app' : 'Pausado'; return; }
    const fd = t.closest('[data-feed]');
    if (fd) { const k = fd.dataset.feed; if (!S.readAlerts.includes(k)) { S.readAlerts.push(k); store.set('readAlerts', S.readAlerts); } updateBadge(); const [seed, pid] = k.split(':'); openHistory(seed); setTimeout(() => openPaper(pid), 120); return; }
    const so = t.closest('[data-saved-open]'); if (so && !t.closest('[data-unsave]')) { const [seed, pid] = so.dataset.savedOpen.split(':'); openHistory(seed); setTimeout(() => openPaper(pid), 120); return; }
    const us = t.closest('[data-unsave]'); if (us) { const [seed, pid] = us.dataset.unsave.split(':'); S.saved = S.saved.filter(x => !(x.seed === Number(seed) && x.id === pid)); store.set('saved', S.saved); renderLibrary($('#libQ')?.value || ''); toast('Removido', 'trash'); return; }
    const pi = t.closest('[data-pal]'); if (pi) { palRun(Number(pi.dataset.pal)); return; }
    const rmA = t.closest('[data-rm-att]'); if (rmA) { $(`[data-att="${rmA.dataset.rmAtt}"]`)?.remove(); S.attachments = S.attachments.filter(a => a.id !== rmA.dataset.rmAtt); return; }
    if (t === $('#modalBg')) closeModal();
    if (t === $('#paletteBg')) closePalette();
  });

  // network hover / select
  function netSelect(i, show = false) {
    const box = $('#netBox'); if (!box) return;
    $$('.edge', box).forEach(e => { const [a, b] = e.dataset.e.split(',').map(Number); e.classList.toggle('hl', i >= 0 && (a === i || b === i)); });
    $$('.node[data-node]', box).forEach(n => n.classList.toggle('hl', Number(n.dataset.node) === i));
    const info = $('#netInfo');
    if (i < 0 || !show) { if (!show) info.classList.remove('on'); return; }
    const p = S.report.researchers[i];
    info.innerHTML = `<strong>${esc(p.name)}</strong><span class="muted">${p.flag} ${esc(p.inst)}</span><div style="margin:8px 0;display:flex;gap:12px" class="mono"><span>h ${p.h}</span><span>${p.papers} artigos</span><span>${p.fit}% fit</span></div><button class="btn btn-primary btn-sm" style="width:100%" data-connect="${p.id}">Conectar</button>`;
    info.classList.add('on');
  }
  document.addEventListener('mouseover', (e) => {
    const n = e.target.closest?.('#netBox [data-node]');
    if (n && !$('#netInfo').classList.contains('on')) netSelect(Number(n.dataset.node));
    const bar = e.target.closest?.('#pubChart .bar');
    const tip = $('#pubChart .chart-tip');
    if (tip) {
      if (bar) {
        const box = $('#pubChart').getBoundingClientRect(), b = bar.getBoundingClientRect();
        tip.textContent = bar.dataset.tip; tip.style.left = (b.left - box.left + b.width / 2) + 'px'; tip.style.top = (b.top - box.top) + 'px'; tip.style.opacity = 1;
      } else tip.style.opacity = 0;
    }
  });
  document.addEventListener('mouseout', (e) => {
    if (e.target.closest?.('#netBox [data-node]') && !$('#netInfo')?.classList.contains('on')) netSelect(-1);
  });

  // inputs (paper filters, checklist, chat, palette)
  document.addEventListener('input', (e) => {
    if (e.target.id === 'pfQ') { S.pf.q = e.target.value; renderPaperList(); }
    if (e.target.id === 'palInput') renderPalette(e.target.value);
  });
  document.addEventListener('change', (e) => {
    const id = e.target.id;
    if (id === 'pfType') { S.pf.type = e.target.value; renderPaperList(); }
    if (id === 'pfSort') { S.pf.sort = e.target.value; renderPaperList(); }
    if (id === 'pfSince') { S.pf.since = e.target.value; renderPaperList(); }
    if (id === 'edTone' || id === 'edLen') { if (S.writeTpl) generateWrite(S.writeTpl); }
    const ck = e.target.closest('[data-step-ck]');
    if (ck) { const k = 'steps:' + S.report.seed; const arr = store.get(k, []); arr[Number(ck.dataset.stepCk)] = ck.checked; store.set(k, arr); if (ck.checked) toast('Passo concluído', 'check'); }
  });
  $('#chatForm').addEventListener('submit', (e) => { e.preventDefault(); const v = $('#chatText').value; $('#chatText').value = ''; ask(v); });

  document.addEventListener('keydown', (e) => {
    const palOpen = $('#paletteBg').classList.contains('on');
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); palOpen ? closePalette() : openPalette(); return; }
    if (palOpen) {
      if (e.key === 'ArrowDown') { e.preventDefault(); palMove(1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); palMove(-1); }
      else if (e.key === 'Enter') { e.preventDefault(); palRun(palIdx); }
      else if (e.key === 'Escape') closePalette();
      return;
    }
    if (e.key === 'Escape') { closeModal(); closeDrawer(); $('#notifPanel').classList.remove('on'); app.classList.remove('sb-open'); return; }
    if (isTyping() || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'n' || e.key === 'N') { e.preventDefault(); goNew(); }
    if (S.view === 'report') {
      const n = Number(e.key); if (n >= 1 && n <= TABS.length) setTab(TABS[n - 1][0]);
      if (e.key === '/') { e.preventDefault(); setTab('papers'); $('#pfQ').focus(); }
      if (e.key === 'c' || e.key === 'C') { app.classList.add('chat-open'); setTimeout(() => $('#chatText').focus(), 300); e.preventDefault(); }
    }
  });

  function toMarkdown(r) {
    const L = [];
    L.push(`# ${r.idea}`, '', `> Relatório Thesis · ${r.field} · novidade ${r.novelty}/100 (${r.prior.verdict})`, '');
    L.push('## Síntese', ...r.summary.map(s => stripTags(s) + '\n'));
    L.push('## Achados-chave', ...r.findings.map(f => `- **${f.k}:** ${f.v}`), '');
    L.push('## Já foi feito?', r.prior.verdictText, '', ...r.prior.closest.map((c, i) => `- **${c.title}** (${c.year}) — ${c.sim}% similar. Falta: ${r.prior.diffs[i].gap}`), '');
    L.push('## Pesquisadores', ...r.researchers.map(p => `- ${p.name} — ${p.inst} (${p.country}), h-index ${p.h}`), '');
    L.push('## Limitações', ...r.limitations.map(l => `- **${l.title}** (${l.freq}% dos artigos): ${l.desc} _Mitigação:_ ${l.fix}`), '');
    L.push('## Lacunas e oportunidades', ...r.gaps.map(g => `- **${g.title}** — ${g.why} _Hipótese:_ ${g.hypothesis}`), '');
    L.push('## Datasets', ...r.resources.datasets.map(d => `- ${d.name}: ${d.desc}`), '');
    L.push('## Referências', ...r.papers.map((p, i) => `${i + 1}. ${stripTags(Engine.cite(p, 'apa'))}`));
    return L.join('\n');
  }

  /* ---------------- boot ---------------- */
  // chat FAB
  const fab = document.createElement('button');
  fab.className = 'chat-fab'; fab.id = 'chatFab'; fab.dataset.action = 'chat-open';
  fab.innerHTML = `${ic('sparkle')} Pergunte ao relatório`;
  $$('svg', fab).forEach(s => { s.style.width = '16px'; s.style.height = '16px'; });
  document.body.appendChild(fab);

  hydrate();
  initComposer();
  renderHistory();
  updateBadge();

  function applyDemoCmd(cmd) {
    if (!cmd) return;
    closeModal(); closeDrawer(); closePalette();
    if (cmd.action === 'new') {
      goNew(false);
      if (cmd.idea) { $('#idea').value = cmd.idea; $('#idea').dispatchEvent(new Event('input')); }
      return;
    }
    if (cmd.action === 'run' && cmd.idea) {
      $('#idea').value = cmd.idea;
      $('#idea').dispatchEvent(new Event('input'));
      runResearch(cmd.idea);
      return;
    }
    if (cmd.action === 'view') {
      if (cmd.view === 'library') { renderLibrary(); showView('library'); }
      else if (cmd.view === 'alerts') { renderAlerts(); showView('alerts'); }
      else goNew(false);
      return;
    }
    if (cmd.action === 'report' || cmd.action === 'tab' || cmd.action === 'chat') {
      if (!S.report || cmd.index !== undefined) {
        const idx = Number(cmd.index ?? 0);
        const h = S.history[idx] || S.history[0];
        if (h) openHistory(h.seed);
      } else if (S.view !== 'report') {
        openReport(S.report);
      }
      if (cmd.tab && TABS.some(([k]) => k === cmd.tab)) {
        setTab(cmd.tab);
        if (cmd.tab === 'write') generateWrite('review');
      }
      if (cmd.action === 'chat' || cmd.chat) {
        app.classList.add('chat-open');
        notifyParent();
      } else if (cmd.chat === false) {
        app.classList.remove('chat-open');
        notifyParent();
      }
    }
  }

  window.addEventListener('message', (e) => {
    if (e.data && e.data.type === 'thesis:demo') applyDemoCmd(e.data);
  });

  const q = URLP.get('q');
  const openIdx = URLP.get('open');
  const openSeed = URLP.get('seed');
  const initTab = URLP.get('tab');
  const initChat = URLP.get('chat') === '1';
  const initView = URLP.get('view');

  if (q) {
    $('#idea').value = q; $('#idea').dispatchEvent(new Event('input'));
    if (!isEmbed) history.replaceState(null, '', 'demo.html' + location.hash);
    runResearch(q);
  } else if (openSeed) {
    const h = S.history.find(x => String(x.seed) === String(openSeed)) || S.history[0];
    if (h) openHistory(h.seed);
    applyDemoCmd({ action: 'tab', tab: initTab || 'overview', chat: initChat });
  } else if (openIdx !== null) {
    applyDemoCmd({ action: 'report', index: Number(openIdx) || 0, tab: initTab || 'overview', chat: initChat });
  } else if (initView) {
    applyDemoCmd({ action: 'view', view: initView });
  } else if (!isEmbed) {
    setTimeout(() => $('#idea').focus(), 100);
  }
  notifyParent();
})();
