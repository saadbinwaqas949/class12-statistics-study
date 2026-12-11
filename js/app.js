/* app.js: pages, progress and revision tools. State lives in this browser only (localStorage). */
(() => {
  const KEY = 'stats12-guide-v1', CHS = [10, 11, 14];
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const blank = () => ({ L: {}, B: {}, Q: {}, C: {}, D: {}, X: {}, H: [], M: null, date: '', theme: '', last: {} });
  let S = blank();
  try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* start fresh */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private window: progress is not kept */ } };

  const ALLQ = CHS.flatMap(c => QS[c]), QID = Object.fromEntries(ALLQ.map(q => [q.id, q]));
  const ALLL = Object.entries(LESSONS).flatMap(([c, a]) => a.map(l => ({ ...l, ch: +c }))), LID = Object.fromEntries(ALLL.map(l => [l.id, l]));
  const CARDS = CHS.flatMap(c => MAPS[c].nodes.filter(n => n.card).map(n => ({ ...n, ch: c, key: c + ':' + n.id })));
  const EXAM = { types: 'Which method?', recipes: 'Long question playbook', mock: 'Timed long question set' };
  const main = $('#main'), day = () => Math.floor(Date.now() / 864e5), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const lessonHref = id => (LID[id].ch ? `#/c/${LID[id].ch}/learn/${id}` : `#/basics/${id}`), qHref = id => `#/c/${QID[id].ch}/solve/${id}`, labHref = id => `#/lab/${id}`;
  const qName = q => `Ex ${q.ex}, Q${q.no}`, plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  const clip = (t, n) => { if (t.length <= n || t.includes('$')) return t; return t.slice(0, t.lastIndexOf(' ', n)) + ' …'; };
  const RATE = { got: ['Got it', 'ok'], shaky: ['Needs practice', 'mid'], redo: ['Do it again', 'bad'] };

  /* ---------- progress ---------- */
  const items = p => [...(p.L || []).map(id => ({ k: 'Learn', t: LID[id].t, href: lessonHref(id), done: !!S.L[id] })), ...(p.lab || []).map(id => ({ k: 'Try', t: LABS[id].t, href: labHref(id), done: !!S.B[id] })), ...(p.Q || []).map(id => ({ k: 'Solve', t: qName(QID[id]), href: qHref(id), done: !!S.Q[id] })), ...(p.exam || []).map(id => ({ k: 'Exam', t: EXAM[id], href: '#/exam/' + id, done: !!S.X[id] }))];
  const SIT = () => PROGRAM.map((p, i) => { const it = items(p), d = it.filter(x => x.done).length; return { ...p, i, it, d, full: d === it.length }; });
  const daysLeft = () => { if (!S.date) return null; const d = Math.ceil((new Date(S.date + 'T00:00') - Date.now()) / 864e5); return Number.isFinite(d) ? d : null; };
  const weakQ = () => ALLQ.filter(q => S.Q[q.id] && S.Q[q.id].r !== 'got'), weakC = () => CARDS.filter(c => S.C[c.key] && S.C[c.key].b === 0);
  const weakD = () => CHS.flatMap(c => OBJ[c].map((o, i) => ({ c, i, o })).filter(x => S.D[x.c + ':' + x.i] === 0));
  function chrome() {
    const n = daysLeft(), w = weakQ().length + weakC().length + weakD().length;
    $('#days').textContent = n == null ? 'not set' : n > 0 ? plural(n, 'day') + ' left' : n === 0 ? 'today' : 'finished';
    $('#weakn').textContent = w || ''; $('#weakn').hidden = !w;
  }

  /* ---------- colour and pictures: each chapter has its own colour (k-c10, k-c11, k-c14) and its own drawing ---------- */
  const pdfPath = (a, b) => { let d = ''; for (let z = a; z <= b + 1e-9; z += (b - a) / 40) d += (d ? 'L' : 'M') + (100 + z * 29).toFixed(1) + ' ' + (98 - 82 * Math.exp(-z * z / 2)).toFixed(1); return d; };
  const art = g => `<svg class="art" viewBox="0 0 200 106" aria-hidden="true">${g}</svg>`, pick5 = [4, 10, 15, 21, 25];
  const ART = {
    c10: art(`<path class="f" d="${pdfPath(-3.2, 3.2)}Z"/><path class="p" d="${pdfPath(-1, 1)}L129 98L71 98Z"/><path class="wl" d="${pdfPath(-3.2, 3.2)}"/>`),
    c11: art(Array.from({ length: 28 }, (_, i) => `<circle class="${pick5.includes(i) ? 'p' : 'f'}" cx="${16 + (i % 7) * 28}" cy="${14 + Math.floor(i / 7) * 26}" r="${pick5.includes(i) ? 11 : 8}"/>`).join('')),
    c14: art(`${[[18, 84], [42, 66], [56, 86], [78, 52], [98, 66], [118, 36], [136, 52], [158, 22], [180, 34]].map(([x, y]) => `<circle class="w" cx="${x}" cy="${y}" r="7"/>`).join('')}<path class="pl" d="M8 92L192 14"/>`),
    basics: art('<path class="wl" style="stroke-width:11" d="M96 14H34l34 39-34 39h62"/><path class="pl" style="stroke-width:9" d="M128 42h44M128 66h44"/>'),
    lab: art('<path class="wl" d="M14 22H186M14 54H186M14 86H186"/><circle class="w" cx="62" cy="22" r="12"/><circle class="p" cx="132" cy="54" r="15"/><circle class="w" cx="88" cy="86" r="12"/>'),
    exam: art('<path class="f" d="M52 6h96a8 8 0 0 1 8 8v92H44V14a8 8 0 0 1 8-8z"/><path class="wl" d="M66 30H134M66 52H110"/><path class="pl" style="stroke-width:10" d="M92 76l16 16 36-44"/>'),
    formulas: art('<path class="wl" d="M100 30V52M34 76V52H166V76M100 52V76"/><rect class="p" x="70" y="4" width="60" height="28" rx="8"/><rect class="w" x="8" y="74" width="52" height="28" rx="8"/><rect class="w" x="74" y="74" width="52" height="28" rx="8"/><rect class="w" x="140" y="74" width="52" height="28" rx="8"/>')
  };
  const band = (sec, h1, p = '', nav = '') => `<div class="band">${ART[sec] || ''}<header class="top"><h1>${h1}</h1>${p}</header>${nav}</div>`;
  const chH = c => `<h2 class="chh"><i>${c}</i>${CH[c].t}</h2>`, perCh = f => CHS.map(c => `<div class="kg k-c${c}">${chH(c)}${f(c)}</div>`).join('');
  const ico = id => `<svg class="ico" aria-hidden="true"><use href="#i-${id}"/></svg>`;

  /* ---------- shared pieces ---------- */
  const quizBox = (q, id) => `<div class="quiz" data-quiz="${id}"><p class="qq">${md(q.q)}</p><div class="opts">${q.o.map((o, i) => `<button type="button" data-act="quiz" data-i="${i}">${md(o)}</button>`).join('')}</div><p class="fb" role="status"></p></div>`;
  function answerQuiz(btn, q, then) {
    const box = btn.closest('.quiz'), i = +btn.dataset.i, ok = i === q.a;
    $$('button', box).forEach((b, k) => { b.disabled = true; if (k === q.a) b.classList.add('right'); if (k === i && !ok) b.classList.add('wrong'); });
    $('.fb', box).innerHTML = `<b>${ok ? 'Correct.' : 'Not this one.'}</b> ${md(q.e)}`; then && then(ok);
  }
  const stepHTML = (s, i, o = {}) => `<li class="st${o.open ? ' open' : ''}" data-act="why"><span class="mg" aria-hidden="true">${i + 1}</span><div class="bd"><h3><button type="button" class="stt" aria-expanded="${!!o.open}">${md(s.t)}</button></h3>${s.h0 || ''}${s.l.map(l => `<p class="ln">${md(l)}</p>`).join('')}${s.a ? `<p class="ln an"><mark>${md(s.a)}</mark></p>` : ''}${s.h || ''}${s.v ? `<div class="dr">${s.v}</div>` : ''}${s.w ? `<div class="why"><p>${md(s.w)}</p></div>` : ''}</div></li>`;
  const toggleWhy = li => { const o = li.classList.toggle('open'); $('.stt', li).setAttribute('aria-expanded', o); };
  const goTo = el => el.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'nearest' });
  const tabs = c => [['learn', 'Learn'], ['map', 'Formula map'], ['lab', 'Live pictures'], ['solve', 'Solved exercises'], ['cheat', 'Cheat sheet'], ['drill', 'Objective drill']].map(([k, t]) => [k, t, `#/c/${c}/${k}`]);
  const chHead = (c, on) => band('c' + c, CH[c].t, `<p class="chn">Chapter ${c}</p>`, `<nav class="tabs" aria-label="Chapter ${c} sections">${tabs(c).map(([k, t, h]) => `<a href="${h}"${k === on ? ' aria-current="page"' : ''}>${t}</a>`).join('')}<a href="quest.html#${c}">Quest</a></nav>`);
  function mountLab(host, id) {
    const L = LABS[id]; host.innerHTML = `<div class="lab"><div class="guess"><p class="gt">Guess first</p>${quizBox(L.guess, 'lab')}</div><div class="body"></div></div>`;
    L.run($('.body', host)); host.addEventListener('click', e => { const b = e.target.closest('[data-act="quiz"]'); if (!b) return; e.stopPropagation(); answerQuiz(b, L.guess, () => { S.B[id] = 1; save(); }); });
  }

  /* ---------- pages ---------- */
  const P = {}, secOf = c => (c === 0 ? 'basics' : c === 99 ? 'exam' : 'c' + c);
  P.home = () => {
    const sit = SIT(), nx = sit.find(s => !s.full), doneN = sit.filter(s => s.full).length, n = daysLeft(), left = sit.length - doneN, begun = sit.some(s => s.d);
    const pace = n == null ? 'Set your exam date and this page will tell you how many sittings to do each day.' : n < 0 ? 'That date has passed. Set a new one if you have another exam.' : !left ? 'The program is complete. Use the Exam room until the paper.' : n <= 2 ? `${n === 0 ? 'The exam is today' : `Only ${plural(n, 'day')} left`}. Skip the program and open the <a href="#/exam">Exam room</a>: cheat sheets first, then your weak list.` : `${left} sittings in ${n} days. ${Math.ceil(left / Math.max(1, n - 2)) === 1 ? `One every ${Math.max(1, Math.floor((n - 2) / left)) === 1 ? 'day' : Math.floor((n - 2) / left) + ' days'}` : Math.ceil(left / (n - 2)) + ' a day'} finishes the program at least two days early.`;
    main.innerHTML = `<header class="hello"><h1>Normal curve, sampling and regression, from zero to exam ready</h1><p class="lead">Three chapters, ${sit.length} short sittings, all ${ALLQ.length} exercise parts solved step by step. Follow the order below and you never have to decide what to study next.</p></header>
    ${nx ? `<section class="next k-${secOf(nx.ch)}" aria-labelledby="nxt"><div class="shh"><h2 id="nxt">${begun ? 'Next' : 'Start here'}: ${nx.t}</h2><p>Sitting ${nx.i + 1} of ${sit.length}, about ${nx.m} minutes</p></div><ol class="todo">${nx.it.map(x => `<li class="${x.done ? 'done' : ''}"><a href="${x.href}"><span class="mg" aria-hidden="true"></span><span class="tk">${x.k}</span><span class="tt">${md(x.t)}</span>${x.done ? '<span class="sr">done</span>' : ''}</a></li>`).join('')}</ol><div class="shf"><a class="btn pop" href="${nx.it.find(x => !x.done).href}">${begun ? 'Continue' : 'Start the first lesson'}</a></div></section>` : `<section class="next"><div class="shh"><h2>Program complete</h2><p>Every sitting is ticked. Keep it warm with the weak list and timed sets.</p></div><div class="shf"><a class="btn pop" href="#/exam">Open the Exam room</a></div></section>`}
    <nav class="tiles" aria-label="Chapters">${[0, ...CHS].map(c => { const a = sit.filter(s => s.ch === c), f = a.filter(s => s.full).length, t = sum(a.map(s => s.it.length)), d = sum(a.map(s => s.d)); return `<a class="tile k-${secOf(c)}" href="${c ? `#/c/${c}/learn` : '#/basics'}">${ART[secOf(c)]}<b>${c ? `${c} ${CH[c].n}` : 'Basics'}</b><span class="sub">${f} of ${plural(a.length, 'sitting')} done</span><span class="pb-t" aria-hidden="true"><i style="width:${Math.round(100 * d / t)}%"></i></span></a>`; }).join('')}</nav>
    <section class="two"><div><h2>Exam date</h2><label class="inp"><span>Statistics paper</span><input type="date" id="date" value="${S.date}"></label><p>${pace}</p></div><div><h2>In a hurry?</h2><p>Go straight to what brings marks in long questions.</p><ul class="quick">${[['exam', 'exam', '#/exam/recipes', 'How to solve each type of long question'], ['formulas', 'tree', '#/formulas', 'See all formulas of a chapter as a tree'], ['lab', 'live', '#/lab', 'Move the formulas with your own hands'], ['basics', 'quest', 'quest.html', 'Play a chapter as a quest']].map(([k, i, h, t]) => `<li><a href="${h}"><i class="ni k-${k}">${ico(i)}</i>${t}</a></li>`).join('')}</ul></div></section>
    <section><h2>The full program</h2><p>${doneN} of ${sit.length} sittings finished.</p>${[[0, 'Basics'], [10, 'Normal distribution'], [11, 'Sampling'], [14, 'Regression and correlation'], [99, 'Exam practice']].map(([c, t]) => { const g = sit.filter(s => s.ch === c); return `<details class="prog k-${secOf(c)}"${nx && nx.ch === c ? ' open' : ''}><summary><span class="chip">${c === 0 ? ico('basics') : c === 99 ? ico('exam') : c}</span><h3>${t}</h3><span class="pm">${g.filter(s => s.full).length} of ${g.length}</span></summary>${g.map(s => `<details class="${s.full ? 'done' : ''}"><summary><span class="no">${s.i + 1}</span><span class="pt">${s.t}</span><span class="pm">${s.full ? 'done' : s.d ? `${s.d} of ${s.it.length}` : s.m + ' min'}</span></summary><ul>${s.it.map(x => `<li class="${x.done ? 'done' : ''}"><a href="${x.href}"><span class="tk">${x.k}</span> ${md(x.t)}</a></li>`).join('')}</ul></details>`).join('')}</details>`; }).join('')}</section>
    <footer class="foot"><p>Questions follow the exercises of A Text Book of Statistics, Part II (Punjab Curriculum and Textbook Board), reworded in short form. Your progress is saved in this browser only.</p><button type="button" class="link" data-act="wipe">Erase my progress</button></footer>`;
    $('#date').addEventListener('change', e => { S.date = e.target.value; save(); chrome(); P.home(); $('#date').focus(); });
  };

  function lessonPage(c, id) {
    const a = LESSONS[c], l = a.find(x => x.id === id) || a.find(x => !S.L[x.id]) || a[0], i = a.indexOf(l), nx = a[i + 1], href = x => lessonHref(x.id);
    const after = nx ? `<a class="btn" href="${href(nx)}">Next: ${md(nx.t)}</a>` : c ? `<a class="btn" href="#/c/${c}/solve">Go to the solved exercises</a>` : '<a class="btn" href="#/c/10/learn">Go to chapter 10</a>';
    main.innerHTML = `${c ? chHead(c, 'learn') : band('basics', 'Basics you need first', '<p class="lead">Six small ideas. If these are clear, all three chapters are easy.</p>')}
    <ol class="strip" aria-label="Lessons">${a.map((x, k) => `<li><a href="${href(x)}" class="${S.L[x.id] ? 'done' : ''}"${x === l ? ' aria-current="step"' : ''} title="${xesc(x.t.replace(/\$[^$]*\$/g, ''))}"><span class="sr">Lesson </span>${k + 1}</a></li>`).join('')}</ol>
    <article class="lesson"><h2>${md(l.t)}</h2><div class="idea">${l.idea.map(p => `<p>${md(p)}</p>`).join('')}</div>
    <div class="fbox">${l.f.map(f => `<div>${M(f, true)}</div>`).join('')}</div>${l.eg ? `<p class="eg"><b>Example.</b> ${md(l.eg)}</p>` : ''}${l.exam ? `<p class="tip exam"><b>In the exam.</b> ${md(l.exam)}</p>` : ''}
    ${l.lab ? `<div class="inlab"><button type="button" class="btn ghost" data-act="openlab" data-lab="${l.lab}">See it move: ${LABS[l.lab].t}</button></div>` : ''}
    <section class="check"><h3>Check yourself</h3>${quizBox(l.q, 'lesson')}</section><div class="after" ${S.L[l.id] ? '' : 'hidden'}>${after}</div></article>`;
    main._quiz = { q: l.q, then: () => { S.L[l.id] = 1; save(); chrome(); $('.after').hidden = false; const s = $('.strip [aria-current]'); s && s.classList.add('done'); goTo($('.after')); } };
  }

  /* ---------- formula map ---------- */
  function mapPage(c, sel) {
    const m = MAPS[c], N = Object.fromEntries(m.nodes.map(n => [n.id, n])), kids = id => m.nodes.filter(n => (n.from || []).some(f => f[0] === id));
    const up = (id, s = new Set()) => { (N[id].from || []).forEach(([p]) => { if (!s.has(p)) { s.add(p); up(p, s); } }); return s; };
    main.innerHTML = `${chHead(c, 'map')}<div class="maphead"><p>Read from top to bottom. Every formula is made from the ones above it. Tap one to see where it comes from.</p><button type="button" class="btn ghost sm" data-act="blankmap" aria-pressed="false">Hide the formulas and test me</button></div>
    <div class="mapw"><div class="map"><svg class="edges" aria-hidden="true"></svg>${m.rows.map((r, i) => `<div class="mrow"><h2>${r}</h2><div class="mn">${m.nodes.filter(n => n.lv === i).map(n => `<button type="button" class="node" data-act="node" data-id="${n.id}"><span class="nn">${n.n}</span><span class="nf">${M(n.f)}</span></button>`).join('')}</div></div>`).join('')}</div><aside class="mapd" aria-live="polite"></aside></div>`;
    const map = $('.map'), svg = $('.edges'), box = $('.mapd');
    const draw = () => {
      const r = map.getBoundingClientRect(), E = []; if (!r.width) return; svg.setAttribute('viewBox', `0 0 ${r.width} ${r.height}`);
      const pos = {}; $$('.node', map).forEach(b => { const q = b.getBoundingClientRect(); pos[b.dataset.id] = { x: q.left - r.left + q.width / 2, t: q.top - r.top, b: q.bottom - r.top }; });
      const A = sel ? new Set([sel, ...up(sel)]) : new Set();
      m.nodes.forEach(n => (n.from || []).forEach(([p]) => { const a = pos[p], b = pos[n.id], on = sel && ((A.has(p) && A.has(n.id)) || p === sel), same = N[p].lv === n.lv, d = same && Math.abs(a.t - b.t) < 8 ? `M${a.x} ${a.b}C${a.x} ${a.b + 22} ${b.x} ${b.b + 22} ${b.x} ${b.b}` : `M${a.x} ${a.b}C${a.x} ${(a.b + b.t) / 2} ${b.x} ${(a.b + b.t) / 2} ${b.x} ${b.t}`; E.push([on, `<path class="${on ? 'on' : sel ? 'off' : ''}" d="${d}"/>`]); }));
      svg.innerHTML = E.sort((x, y) => x[0] - y[0]).map(e => e[1]).join('');
    };
    const pick = (id, scroll) => {
      sel = id; const n = N[id], A = up(id), K = new Set(kids(id).map(k => k.id));
      $$('.node', map).forEach(b => { const k = b.dataset.id; b.classList.toggle('sel', k === id); b.classList.toggle('par', A.has(k)); b.classList.toggle('kid', K.has(k)); b.classList.toggle('dim', k !== id && !A.has(k) && !K.has(k)); if (k === id) b.classList.add('seen'); });
      box.innerHTML = `<button type="button" class="close" data-act="closemap" aria-label="Close">×</button><h2>${n.n}</h2><div class="bigf">${M(n.f, true)}</div><h3>Where it comes from</h3><ol class="how">${n.why.map(w => `<li>${md(w)}</li>`).join('')}</ol>${n.from ? `<h3>Built from</h3><ul class="lnk">${n.from.map(([p, h]) => `<li><button type="button" class="link" data-act="node" data-id="${p}">${N[p].n}</button> ${md(h)}</li>`).join('')}</ul>` : ''}${K.size ? `<h3>Leads to</h3><ul class="lnk">${kids(id).map(k => `<li><button type="button" class="link" data-act="node" data-id="${k.id}">${k.n}</button> ${md(k.from.find(f => f[0] === id)[1])}</li>`).join('')}</ul>` : ''}<p><b>Use it for:</b> ${md(n.use)}</p><p class="tip warn"><b>Careful.</b> ${md(n.trap)}</p>`;
      box.classList.add('on'); box.scrollTop = 0; draw(); const nb = $(`.node[data-id="${id}"]`, map); if (getComputedStyle(box).position === 'fixed') nb.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' }); else if (scroll) goTo(nb);
    };
    main._node = pick; main._close = () => { sel = null; box.classList.remove('on'); $$('.node', map).forEach(b => b.classList.remove('sel', 'par', 'kid', 'dim')); box.innerHTML = '<p class="mut">Pick a formula to see its story.</p>'; draw(); };
    new ResizeObserver(draw).observe(map); if (sel && N[sel]) pick(sel); else if (innerWidth > 900) pick(m.nodes[1].id); else main._close();
    document.fonts && document.fonts.ready.then(draw);
  }

  /* ---------- live pictures ---------- */
  function labPage(id, c) {
    const L = LABS[id], list = Object.entries(LABS).filter(([, l]) => !c || l.ch === c);
    if (!L) {
      main.innerHTML = `${c ? chHead(c, 'lab') : band('lab', 'Live formulas', '<p class="lead">Move a slider or drag a point and watch the formula fill itself with new numbers.</p>')}${(c ? [c] : CHS).map(k => `<div class="kg k-c${k}">${c ? '' : chH(k)}<ul class="labs">${list.filter(([, l]) => l.ch === k).map(([i, l]) => `<li class="${S.B[i] ? 'done' : ''}"><a href="${labHref(i)}"><b>${l.t}</b><span>${l.d}</span></a></li>`).join('')}</ul></div>`).join('')}`; return;
    }
    const ks = Object.keys(LABS).filter(k => LABS[k].ch === L.ch), i = ks.indexOf(id), nx = ks[i + 1];
    main.innerHTML = `${chHead(L.ch, 'lab')}<nav class="pills" aria-label="Live pictures">${ks.map(k => `<a href="${labHref(k)}"${k === id ? ' aria-current="page"' : ''}>${LABS[k].t}</a>`).join('')}</nav><h2>${L.t}</h2><p class="lead">${L.d}</p><div id="labhost"></div><div class="after">${nx ? `<a class="btn" href="${labHref(nx)}">Next: ${LABS[nx].t}</a>` : `<a class="btn" href="#/c/${L.ch}/solve">Use it in a question</a>`}</div>`;
    mountLab($('#labhost'), id);
  }

  /* ---------- solved exercises ---------- */
  const mark = id => { const r = S.Q[id]; return r ? `<span class="rt ${RATE[r.r][1]}">${RATE[r.r][0]}</span>` : ''; };
  function listPage(c, f = S.last['f' + c] || 'all') {
    S.last['f' + c] = f; save(); const t = { all: () => true, long: q => q.lq, todo: q => !S.Q[q.id], weak: q => S.Q[q.id] && S.Q[q.id].r !== 'got' }, Q = QS[c].filter(t[f]), dn = QS[c].filter(q => S.Q[q.id]).length;
    main.innerHTML = `${chHead(c, 'solve')}<p class="lead">${QS[c].length} parts, all solved. ${dn ? `You have done ${dn}.` : 'Try each one on paper first, then uncover the steps one by one.'}</p><div class="seg" role="group" aria-label="Show">${[['all', 'All'], ['long', 'Long question type'], ['todo', 'Not done'], ['weak', 'Weak']].map(([k, n]) => `<button type="button" data-act="filter" data-c="${c}" data-f="${k}" aria-pressed="${k === f}">${n}</button>`).join('')}</div>
    ${Q.length ? [...new Set(Q.map(q => q.ex))].map(ex => `<h2>Exercise ${ex}</h2><ul class="ql">${Q.filter(q => q.ex === ex).map(q => `<li><a href="${qHref(q.id)}"><span class="qn">${q.no}</span><span class="qt">${md(clip(q.q, 150))}</span>${mark(q.id)}</a></li>`).join('')}</ul>`).join('') : `<p class="empty">${f === 'weak' ? 'Nothing here yet. When you rate a question "Needs practice" or "Do it again", it waits for you in this list.' : 'All done in this filter. Choose another one.'}</p>`}`;
  }
  function solvePage(c, id) {
    const q = QID[id], a = QS[c], i = a.indexOf(q), n = q.steps.length; let k = 0, seen = S.Q[id];
    main.innerHTML = `${chHead(c, 'solve')}<div class="qnav"><a href="#/c/${c}/solve">All questions</a><span>${i ? `<a href="${qHref(a[i - 1].id)}">Previous</a>` : ''}${a[i + 1] ? `<a href="${qHref(a[i + 1].id)}">Next</a>` : ''}</span></div>
    <article class="sheet work-sheet"><div class="shh"><h2>Exercise ${q.ex}, question ${q.no}</h2>${q.lq ? '<p>Good long question type</p>' : ''}</div><div class="ask"><p>${md(q.q)}</p>${q.hint ? `<details class="hint"><summary>Give me a hint</summary><p>${md(q.hint)}</p></details>` : ''}</div><ol class="steps" aria-live="polite"></ol><div class="end" hidden></div></article>
    <div class="bar"><p class="bt">Try it on paper first.</p><button type="button" class="btn" data-act="step">Show step 1</button><button type="button" class="btn ghost" data-act="allsteps">Show all ${n}</button></div>`;
    const ol = $('.steps'), end = $('.end'), bar = $('.bar');
    const upd = () => { $('.bt').textContent = k ? (k < n ? 'Tap any step to see why.' : '') : 'Try it on paper first.'; const b = $('[data-act="step"]'); if (b) b.textContent = `Show step ${k + 1} of ${n}`; if (k >= n) fin(); };
    const fin = () => { bar.hidden = true; end.hidden = false; end.innerHTML = `${q.book ? `<p class="book"><b>Book answer:</b> ${md(q.book)}</p>` : ''}${q.note ? `<p class="tip"><b>Note.</b> ${md(q.note)}</p>` : ''}<p class="mut">Tap any step to see why it is done.</p><div class="rate" role="group" aria-label="How did it go?"><p>How did it go?</p>${Object.entries({ got: 'I got it myself', shaky: 'I needed the steps', redo: 'Bring it back later' }).map(([r, t]) => `<button type="button" data-act="rate" data-r="${r}" aria-pressed="${!!seen && seen.r === r}">${t}</button>`).join('')}</div><div class="after" ${seen ? '' : 'hidden'}>${a[i + 1] ? `<a class="btn" href="${qHref(a[i + 1].id)}">Next question</a>` : `<a class="btn" href="#/c/${c}/drill">Go to the objective drill</a>`}<a class="btn ghost" href="#/">Back to the program</a></div>`; };
    main._step = () => { ol.insertAdjacentHTML('beforeend', stepHTML(q.steps[k], k)); k++; upd(); goTo(k >= n ? end : ol.lastElementChild); };
    main._all = () => { ol.innerHTML = q.steps.map((s, j) => stepHTML(s, j)).join(''); k = n; upd(); };
    main._rate = r => { seen = S.Q[id] = { r, t: day() }; save(); chrome(); $$('.rate button').forEach(b => b.setAttribute('aria-pressed', b.dataset.r === r)); $('.end .after').hidden = false; goTo($('.end .after')); };
  }

  /* ---------- cheat sheet ---------- */
  const cheatHTML = c => { const k = CHEAT[c]; return `<div class="cheat k-c${c}"><div class="cb">${k.blocks.map(b => `<section><h3>${b.t}</h3><dl>${b.rows.map(([n, f]) => `<div><dt>${md(n)}</dt><dd>${M(f)}</dd></div>`).join('')}</dl></section>`).join('')}</div><section class="wide"><h3>${k.num.t}</h3>${table(k.num.head, [k.num.row], null, 'num side')}<p>${md(k.num.note)}</p></section><div class="cb two2"><section><h3>See this, do this</h3><dl class="spot">${k.spot.map(([a, b]) => `<div><dt>${md(a)}</dt><dd>${md(b)}</dd></div>`).join('')}</dl></section><section class="s-trap"><h3>Marks are lost here</h3><ul class="traps">${k.trap.map(t => `<li>${md(t)}</li>`).join('')}</ul></section></div></div>`; };
  const cheatTools = '<div class="tools"><button type="button" class="btn ghost sm" data-act="cover" aria-pressed="false">Cover the formulas and test me</button><button type="button" class="btn ghost sm" data-act="print">Print or save as PDF</button></div>';
  const cheatPage = c => { main.innerHTML = `${chHead(c, 'cheat')}${cheatTools}${cheatHTML(c)}`; };

  /* ---------- objective drill ---------- */
  function drillPage(c) {
    let R = [], i = 0, ok = 0, miss = [];
    const start = () => { const a = OBJ[c].map((o, k) => ({ o, k, s: S.D[c + ':' + k] })), g = v => shuffle(a.filter(x => x.s === v)); R = [...g(0), ...g(undefined), ...g(1)].slice(0, 12); R = shuffle(R); i = 0; ok = 0; miss = []; show(); };
    const known = () => OBJ[c].filter((o, k) => S.D[c + ':' + k] === 1).length;
    const show = () => {
      if (i >= R.length) { main.innerHTML = `${chHead(c, 'drill')}<section class="sheet done-sheet"><div class="shh"><h2>${ok} of ${R.length} right</h2><p>You know ${known()} of the ${OBJ[c].length} statements in this chapter.</p></div>${miss.length ? `<div class="ask"><p>Look at these once more. They will come back first in the next round.</p></div><ul class="ml">${miss.map(x => `<li><p>${md(fill(x.o))}</p><p class="mut">${md(x.o[2])}</p></li>`).join('')}</ul>` : '<div class="ask"><p>Clean round.</p></div>'}<div class="shf"><button type="button" class="btn" data-act="dstart">Another 12</button></div></section>`; main._d = { start }; return; }
      const { o } = R[i], tf = /^True or false: /.test(o[0]), q = o[0].replace(/^True or false: /, '');
      main.innerHTML = `${chHead(c, 'drill')}<p class="lead">Fill in the blank or judge the statement. These match the objective part of the exercises.</p><section class="sheet card"><div class="shh"><h2>${i + 1} of ${R.length}</h2></div><p class="big">${md(q.charAt(0).toUpperCase() + q.slice(1)).replace('___', '<span class="blank">?</span>')}</p><div class="shf">${tf ? '<button type="button" class="btn ghost" data-act="dtf" data-v="true">True</button><button type="button" class="btn ghost" data-act="dtf" data-v="false">False</button>' : '<button type="button" class="btn" data-act="dshow">Show the answer</button>'}</div></section>`;
      const reveal = v => { const b = $('.blank'); if (b) { b.innerHTML = md(o[1]); b.classList.add('on'); } $('.big').insertAdjacentHTML('afterend', `<p class="fb2" role="status">${v == null ? '' : `<b>${v ? 'Correct.' : `It is ${o[1]}.`}</b> `}${md(o[2])}</p>`); const f = $('.shf'); f.innerHTML = v == null ? '<button type="button" class="btn" data-act="dmark" data-v="1">I knew it</button><button type="button" class="btn ghost" data-act="dmark" data-v="0">I missed it</button>' : '<button type="button" class="btn" data-act="dnext">Next</button>'; $('button', f).focus(); };
      const rec = v => { S.D[c + ':' + R[i].k] = v ? 1 : 0; v ? ok++ : miss.push(R[i]); save(); chrome(); };
      main._d = { start, tf: v => { const y = v === o[1].toLowerCase(); rec(y); reveal(y); }, show: () => reveal(null), mark: v => { rec(v); i++; show(); }, next: () => { i++; show(); } };
    };
    start();
  }
  const fill = o => (/^True or false: /.test(o[0]) ? `${o[0].replace(/^True or false: /, '').replace(/^./, m => m.toUpperCase())} **${o[1][0].toUpperCase() + o[1].slice(1)}.**` : o[0].replace('___', `**${o[1]}**`));

  /* ---------- exam room ---------- */
  const XN = [['', 'Overview'], ['recipes', 'Playbook'], ['types', 'Which method?'], ['cards', 'Formula recall'], ['mock', 'Timed set'], ['weak', 'Weak list'], ['slips', 'Lost marks'], ['sheets', 'Cheat sheets']];
  const xHead = on => band('exam', 'Exam room', '', `<nav class="tabs" aria-label="Exam room sections">${XN.map(([k, t]) => `<a href="#/exam${k ? '/' + k : ''}"${k === on ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>`);
  const X = {};
  X[''] = () => {
    const cov = c => { const l = LESSONS[c], q = QS[c].filter(x => x.lq), k = CARDS.filter(x => x.ch === c), o = OBJ[c]; return [`${c}, ${CH[c].n.toLowerCase()}`, `${l.filter(x => S.L[x.id]).length} of ${l.length}`, `${q.filter(x => S.Q[x.id] && S.Q[x.id].r === 'got').length} of ${q.length}`, `${k.filter(x => (S.C[x.key] || {}).b > 0).length} of ${k.length}`, `${o.filter((x, i) => S.D[c + ':' + i] === 1).length} of ${o.length}`]; };
    const li = a => `<ol class="how">${a.map(x => `<li>${x}</li>`).join('')}</ol>`;
    main.innerHTML = `${xHead('')}<section><h2>What the paper looks like</h2>${table(['Part', 'What you do', 'Marks', 'Time that fits'], [['Question 1', '17 MCQs', '17', '20 minutes, fixed'], ['Questions 2, 3, 4', 'Short questions: 8 of 12, 8 of 12, 6 of 9', '44', 'about 100 minutes, 4 to 5 each'], ['**Questions 5 to 9**', '**Long questions: any 3 of 5, parts (a) and (b)**', '**24**', '**about 55 minutes, 9 for each part**'], ['Total', '3 hours', '85', '']], null, 'pat')}<p class="mut">Pattern as listed on paperbanao.app (checked October 2026). Boards can change it, so confirm with your teacher or your board’s latest model paper. No official list says which chapter each long question comes from, so prepare all three.</p></section>
    <section><h2>Where you stand</h2>${table(['Chapter', 'Lessons', 'Long types solved alone', 'Formulas recalled', 'Objective known'], CHS.map(cov), null, 'num')}</section>
    <section class="routes"><h2>How much time do you have?</h2><div class="three"><div><h3>30 minutes</h3>${li(['<a href="#/exam/sheets">Cheat sheets</a>, with the formulas covered', '<a href="#/exam/cards">Formula recall</a>, one round', '<a href="#/exam/slips">Lost marks</a>, read once'])}</div><div><h3>2 hours</h3>${li(['<a href="#/exam/types">Which method?</a>, all 20', '<a href="#/exam/recipes">Playbook</a>, do one question from each recipe you find hard', '<a href="#/exam/weak">Weak list</a>, clear it'])}</div><div><h3>One full day</h3>${li(['Morning: the <a href="#/c/10/map">three</a> <a href="#/c/11/map">formula</a> <a href="#/c/14/map">maps</a> from memory', 'Midday: <a href="#/exam/mock">timed set</a>, then mark it', 'Evening: weak list and <a href="#/c/14/drill">objective drills</a>'])}</div></div></section>
    <section><h2>How to write a long question</h2>${li(['Copy the given values with their symbols. Say whether it is σ or σ².', 'Write the formula in letters before you put in numbers.', 'One operation on each line. Keep 4 decimals until the last line.', 'For areas, draw and shade the small curve.', 'End with one sentence that answers the question asked.', 'Stuck on (a)? Do (b) first. The parts are marked separately.'])}</section>`;
  };
  X.recipes = () => { main.innerHTML = `${xHead('recipes')}<p class="lead">There are only ${RECIPES.length} kinds of long question in these chapters. Learn the moves and the numbers do not matter.</p>${perCh(c => RECIPES.filter(r => r.ch === c).map(r => `<details class="rec"><summary><b>${md(r.t)}</b><span>${md(r.cue)}</span></summary><ol class="how">${r.do.map(d => `<li>${md(d)}</li>`).join('')}</ol><p class="tip warn"><b>Careful.</b> ${md(r.trap)}</p><p class="pr">Practise: ${r.qs.map(q => `<a href="${qHref(q)}">${qName(QID[q])}</a>`).join(' ')}</p></details>`).join(''))}`; S.X.recipes = 1; save(); };
  X.types = () => {
    const R = shuffle(CUES.map((_, i) => i)); let i = 0, ok = 0; const bad = [];
    const show = () => {
      if (i >= R.length) { S.X.types = 1; save(); main.innerHTML = `${xHead('types')}<section class="sheet done-sheet"><div class="shh"><h2>${ok} of ${R.length} methods chosen correctly</h2><p>${ok >= 18 ? 'You can recognise the questions. Now spend your time on speed.' : 'Read the ones you missed, then go again.'}</p></div>${bad.length ? `<ul class="ml">${bad.map(q => `<li><p>${md(q.q)}</p><p><b>${md(q.o[q.a])}.</b> ${md(q.e)}</p></li>`).join('')}</ul>` : ''}<div class="shf"><a class="btn" href="#/exam/recipes">Open the playbook</a><button type="button" class="btn ghost" data-act="again">Go again</button></div></section>`; return; }
      const q = CUES[R[i]], od = shuffle(q.o.map((_, k) => k)), v = { ...q, o: od.map(k => q.o[k]), a: od.indexOf(q.a) };
      main.innerHTML = `${xHead('types')}<p class="lead">No calculating. Only decide how you would start. This is the skill that saves the most time in the hall.</p><section class="sheet card"><div class="shh"><h2>${i + 1} of ${R.length}</h2><p>${CH[q.c].t}</p></div>${quizBox(v, 'cue')}<div class="shf" hidden><button type="button" class="btn" data-act="cue">Next</button></div></section>`;
      main._quiz = { q: v, then: y => { y ? ok++ : bad.push(q); $('.card .shf').hidden = false; $('.card .shf button').focus(); } }; main._cue = () => { i++; show(); };
    };
    main._again = X.types; show();
  };
  X.cards = () => {
    const gap = [0, 1, 3, 7, 14], due = CARDS.filter(c => { const s = S.C[c.key]; return !s || s.b === 0 || s.d <= day(); }), order = [...due.filter(c => S.C[c.key] && S.C[c.key].b === 0), ...due.filter(c => S.C[c.key] && S.C[c.key].b > 0), ...due.filter(c => !S.C[c.key])].slice(0, 12); let R = shuffle(order), i = 0, ok = 0;
    const cnt = CARDS.filter(c => (S.C[c.key] || {}).b > 0).length;
    const show = () => {
      if (i >= R.length) { const more = CARDS.some(c => !S.C[c.key] || S.C[c.key].b === 0); main.innerHTML = `${xHead('cards')}<section class="sheet done-sheet"><div class="shh"><h2>${R.length ? `${ok} of ${R.length} recalled` : 'Nothing is due today'}</h2><p>${R.length ? 'Formulas you recalled come back after 1, 3, 7 and then 14 days. Missed ones come back at once.' : 'Come back tomorrow, or use the time for a long question.'}</p></div><div class="shf">${more ? '<button type="button" class="btn" data-act="again">Another round</button>' : '<a class="btn" href="#/exam/mock">Do a timed set</a>'}</div></section>`; return; }
      const c = R[i]; main.innerHTML = `${xHead('cards')}<p class="lead">Write the formula on paper, then turn the card. ${cnt} of ${CARDS.length} are in memory so far.</p><section class="sheet card k-c${c.ch}"><div class="shh"><h2>${c.n}</h2><p>${CH[c.ch].t}, card ${i + 1} of ${R.length}</p></div><p class="big sm">${md(c.use)}</p><div class="back" hidden><div class="bigf">${M(c.f, true)}</div><p class="tip warn"><b>Careful.</b> ${md(c.trap)}</p><p><a href="#/c/${c.ch}/map/${c.id}">See where it comes from</a></p></div><div class="shf"><button type="button" class="btn" data-act="flip">Turn the card</button></div></section>`;
    };
    main._again = X.cards; main._flip = () => { $('.back').hidden = false; $('.card .shf').innerHTML = '<button type="button" class="btn" data-act="cardr" data-v="1">I wrote it correctly</button><button type="button" class="btn ghost" data-act="cardr" data-v="0">Not yet</button>'; $('.card .shf button').focus(); };
    main._card = v => { const k = R[i].key, o = S.C[k] || { b: 0 }; S.C[k] = v ? { b: Math.min(4, o.b + 1), d: day() + gap[Math.min(4, o.b + 1)] } : { b: 0, d: day() }; v && ok++; save(); chrome(); i++; show(); }; show();
  };
  let tick = 0;
  X.mock = () => {
    clearInterval(tick); const m = S.M;
    const pickSet = cs => cs.map(c => { const L = RECIPES.filter(r => r.ch === c), two = shuffle(L).slice(0, 2), out = []; two.forEach(r => { const p = shuffle(r.qs.filter(q => !out.includes(q))); out.push(p.find(q => !S.Q[q]) || p[0]); }); return out; });
    main._mock = k => { const cs = k === 'all' ? CHS : [+k], min = cs.length * 18 + (cs.length > 1 ? 1 : 0); S.M = { set: pickSet(cs), end: Date.now() + min * 6e4, min, st: 'run', mk: {} }; save(); X.mock(); scrollTo(0, 0); };
    main._mstop = () => { S.M.st = 'mark'; S.M.used = Math.min(S.M.min, Math.max(1, Math.round(S.M.min - (S.M.end - Date.now()) / 6e4))); save(); X.mock(); scrollTo(0, 0); };
    main._mquit = () => { S.M = null; save(); X.mock(); };
    const name = (i, j) => `${'ABC'[i]}${j ? 'b' : 'a'}`;
    if (!m) {
      main.innerHTML = `${xHead('mock')}<p class="lead">Real pressure, small dose. Solve on paper with the book closed. Solutions stay hidden until you stop the clock.</p><section class="sheet"><div class="shh"><h2>Full long section</h2><p>Three questions, one from each chapter, (a) and (b). 24 marks, 55 minutes.</p></div><div class="shf"><button type="button" class="btn" data-act="mock" data-k="all">Start the clock</button></div></section><h2>Or one question only</h2><div class="tools">${CHS.map(c => `<button type="button" class="btn ghost" data-act="mock" data-k="${c}">${CH[c].n}: 8 marks, 18 minutes</button>`).join('')}</div>${S.H.length ? `<h2>Your timed sets</h2>${table(['Date', 'Marks', 'Minutes'], S.H.slice(-8).reverse().map(h => [new Date(h.t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }), `${h.s} of ${h.o}`, `${h.u} of ${h.m}`]), null, 'num')}` : ''}`; return;
    }
    const qs = m.set.flatMap((s, i) => s.map((id, j) => ({ id, i, j, q: QID[id] })));
    if (m.st === 'run') {
      main.innerHTML = `${xHead('mock')}<div class="clock" role="timer"><b></b><span></span><button type="button" class="btn" data-act="mstop">Stop and mark</button></div>${m.set.map((s, i) => `<section class="sheet k-c${QID[s[0]].ch}"><div class="shh"><h2>Question ${'ABC'[i]}</h2><p>4 + 4 marks</p></div>${s.map((id, j) => `<div class="ask part"><b>(${'ab'[j]})</b><p>${md(QID[id].q)}</p></div>`).join('')}</section>`).join('')}<button type="button" class="link" data-act="mquit">Leave this set without marking</button>`;
      const t = () => { if (!$('.clock')) return clearInterval(tick); const l = Math.round((m.end - Date.now()) / 1000), a = Math.max(0, l); $('.clock b').textContent = `${Math.floor(a / 60)}:${String(a % 60).padStart(2, '0')}`; $('.clock span').textContent = l <= 0 ? 'Time is up. Finish your line, then mark.' : l < 300 ? 'Last five minutes' : 'left'; $('.clock').classList.toggle('low', l < 300); }; t(); tick = setInterval(t, 1000); return;
    }
    const tot = () => sum(Object.values(m.mk)), n = Object.keys(m.mk).length;
    main.innerHTML = `${xHead('mock')}<p class="lead">Compare your paper with each solution and give yourself marks. Be as strict as an examiner who does not know you.</p>${table(['Give', 'When'], [['4', 'All steps and the right answer'], ['3', 'Right method, small calculation slip'], ['2', 'Right method, stopped in the middle'], ['1', 'Only the correct formula or the given values'], ['0', 'Wrong start or blank']], null, '')}${qs.map(({ id, i, j, q }) => `<details class="sheet mk k-c${q.ch}"><summary><b>${'ABC'[i]} (${'ab'[j]})</b> <span>${md(clip(q.q, 110))}</span></summary><div class="ask"><p>${md(q.q)}</p></div><ol class="steps">${q.steps.map((s, k) => stepHTML(s, k)).join('')}</ol>${q.book ? `<p class="book"><b>Book answer:</b> ${md(q.book)}</p>` : ''}</details><div class="marks" role="group" aria-label="Marks for ${'ABC'[i]} ${'ab'[j]}"><span>Marks for ${'ABC'[i]} (${'ab'[j]})</span>${[0, 1, 2, 3, 4].map(v => `<button type="button" data-act="mk" data-k="${name(i, j)}" data-v="${v}" aria-pressed="${m.mk[name(i, j)] === v}">${v}</button>`).join('')}</div>`).join('')}<div class="total"><p><b id="mt">${tot()}</b> of ${qs.length * 4}</p><button type="button" class="btn" data-act="mdone" ${n < qs.length ? 'disabled' : ''}>Save my result</button></div>`;
    main._mk = (k, v) => { m.mk[k] = v; save(); $$(`[data-k="${k}"]`).forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === v)); $('#mt').textContent = tot(); $('[data-act="mdone"]').disabled = Object.keys(m.mk).length < qs.length; };
    main._mdone = () => { const s = tot(), o = qs.length * 4; qs.forEach(({ id, i, j }) => { const v = m.mk[name(i, j)]; S.Q[id] = { r: v === 4 ? 'got' : v >= 2 ? 'shaky' : 'redo', t: day() }; }); S.H.push({ t: Date.now(), s, o, u: m.used, m: m.min }); S.M = null; S.X.mock = 1; save(); chrome(); const w = qs.filter(x => m.mk[name(x.i, x.j)] < 4); main.innerHTML = `${xHead('mock')}<section class="sheet done-sheet"><div class="shh"><h2>${s} of ${o}</h2><p>${plural(m.used, 'minute')} used out of ${m.min}.</p></div><div class="ask"><p>${w.length ? `${plural(w.length, 'part')} went to your weak list. Redo ${w.length === 1 ? 'it' : 'them'} tomorrow, not today. Waiting a day makes it stick.` : 'Full marks. Try another set in a few days.'}</p></div><div class="shf">${w.length ? '<a class="btn" href="#/exam/weak">Open the weak list</a>' : ''}<a class="btn ghost" href="#/">Back to the program</a></div></section>`; scrollTo(0, 0); };
  };
  X.weak = () => {
    const q = weakQ(), c = weakC(), d = weakD();
    main.innerHTML = `${xHead('weak')}${q.length + c.length + d.length ? `<p class="lead">This is the fastest place to gain marks. Solve one again without looking and rate it "I got it myself" to remove it.</p>${q.length ? `<h2>Questions</h2><ul class="ql">${q.map(x => `<li class="k-c${x.ch}"><a href="${qHref(x.id)}"><span class="qn">${x.id.replace('-', ' ')}</span><span class="qt">${md(clip(x.q, 120))}</span>${mark(x.id)}</a></li>`).join('')}</ul>` : ''}${c.length ? `<h2>Formulas</h2><ul class="plain">${c.map(x => `<li><a href="#/c/${x.ch}/map/${x.id}">${x.n}</a> ${M(x.f)}</li>`).join('')}</ul><p><a class="btn ghost" href="#/exam/cards">Practise them as cards</a></p>` : ''}${d.length ? `<h2>Objective statements</h2><ul class="ml">${d.map(x => `<li><p>${md(fill(x.o))}</p><p class="mut">${md(x.o[2])}</p></li>`).join('')}</ul>` : ''}` : '<p class="empty">Nothing is weak yet. Questions you rate "I needed the steps", formulas you miss and objective statements you get wrong will collect here.</p><p><a class="btn" href="#/exam/types">Test yourself to find weak spots</a></p>'}`;
  };
  X.slips = () => { main.innerHTML = `${xHead('slips')}<p class="lead">Small slips take more marks than hard questions do. Read this list the night before.</p>${perCh(c => `<dl class="slips">${SLIPS.filter(s => s[0] === c).map(s => `<div><dt>${md(s[1])}</dt><dd>${md(s[2])}</dd></div>`).join('')}</dl>`)}`; };
  X.sheets = () => { main.innerHTML = `${xHead('sheets')}${cheatTools}${perCh(cheatHTML)}`; };

  /* ---------- all formulas: one family tree for each chapter ---------- */
  function treePage(c) {
    if (!CHS.includes(c)) c = CHS.includes(S.last.fm) ? S.last.fm : 10; S.last.fm = c; save();
    const N = Object.fromEntries(MAPS[c].nodes.map(n => [n.id, n]));
    const li = (t, d) => {
      const n = t.m ? N[t.m] : t, more = t.m ? `<ol class="how">${n.why.map(w => `<li>${md(w)}</li>`).join('')}</ol><p><b>Use it for:</b> ${md(n.use)}</p><p class="tip warn"><b>Careful.</b> ${md(n.trap)}</p><p><a href="#/c/${c}/map/${n.id}">See it on the formula map</a></p>` : `<p><b>Use it for:</b> ${md(n.u)}</p>`;
      return `<li class="d${Math.min(d, 3)}"><details class="tn"><summary><span class="tl"><b>${n.n}</b><small>${md(t.by)}</small></span><span class="tf">${M(n.f)}</span></summary><div class="tx">${more}</div></details>${t.k ? `<ul>${t.k.map(x => li(x, d + 1)).join('')}</ul>` : ''}</li>`;
    };
    const count = a => a.reduce((k, t) => k + 1 + count(t.k || []), 0);
    main.innerHTML = `${band('formulas', 'All formulas', `<p class="chn">Chapter ${c}, ${CH[c].t.toLowerCase()}</p>`, `<nav class="tabs" aria-label="Choose a chapter">${CHS.map(k => `<a href="#/formulas/${k}"${k === c ? ' aria-current="page"' : ''}>${k} ${CH[k].n}</a>`).join('')}</nav>`)}
    <p class="lead">All ${count(TREE[c])} formulas of this chapter. Each one grows out of the one it hangs from, and the small line says how. Tap any formula to see why it works.</p>
    <div class="key"><span><i class="a"></i>Start here</span><span><i class="b"></i>Main formulas</span><span><i class="c"></i>Built from them</span></div>${cheatTools}<ul class="tree">${TREE[c].map(t => li(t, 0)).join('')}</ul>`;
  }

  /* ---------- router ---------- */
  function route(keep) {
    clearInterval(tick); const [a, b, c, d] = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent); let title = 'Study plan', nav = 'home', sec = '';
    if (a === 'basics') { lessonPage(0, b); title = 'Basics'; nav = 'basics'; }
    else if (a === 'c' && CHS.includes(+b)) { const n = +b; nav = 'c' + n; title = CH[n].t; ({ map: () => mapPage(n, d), lab: () => labPage(null, n), solve: () => (QID[d] && QID[d].ch === n ? (solvePage(n, d), title = qName(QID[d])) : listPage(n)), cheat: () => cheatPage(n), drill: () => drillPage(n) }[c] || (() => lessonPage(n, d)))(); }
    else if (a === 'lab') { labPage(b); nav = 'lab'; title = LABS[b] ? LABS[b].t : 'Live formulas'; if (LABS[b]) sec = 'c' + LABS[b].ch; }
    else if (a === 'formulas') { treePage(+b); nav = 'formulas'; title = 'All formulas'; sec = 'c' + S.last.fm; }
    else if (a === 'exam') { (X[b || ''] || X[''])(); nav = 'exam'; title = 'Exam room'; }
    else P.home();
    document.title = `${title} | Statistics 12 study guide`; document.documentElement.dataset.sec = sec || nav; $$('[data-nav]').forEach(x => { const on = x.dataset.nav === nav; on ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current'); x.className = 'k-' + (on && sec ? sec : x.dataset.nav); });
    const t = $('.tabs [aria-current]'); if (t) t.parentElement.scrollLeft = t.getBoundingClientRect().left - t.parentElement.getBoundingClientRect().left - 60; chrome(); if (!keep && !(c === 'map' && d && innerWidth <= 1080)) scrollTo(0, 0);
  }
  addEventListener('hashchange', () => { route(); main.focus({ preventScroll: true }); });

  /* ---------- one click handler for the whole page ---------- */
  let wipe = 0;
  main.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b) return; const d = b.dataset;
    ({
      quiz: () => main._quiz && answerQuiz(b, main._quiz.q, main._quiz.then), why: () => { if (String(getSelection())) return; toggleWhy(b); },
      openlab: () => { const h = b.parentElement; mountLab(h, d.lab); h.classList.add('on'); }, node: () => main._node(d.id, !b.classList.contains('node')), closemap: () => main._close(),
      blankmap: () => { const on = $('.map').classList.toggle('blankm'); b.setAttribute('aria-pressed', on); b.textContent = on ? 'Show the formulas' : 'Hide the formulas and test me'; $$('.node').forEach(n => n.classList.remove('seen')); main._close(); },
      step: () => main._step(), allsteps: () => main._all(), rate: () => main._rate(d.r), filter: () => listPage(+d.c, d.f),
      cover: () => { const on = !document.body.classList.contains('cov'); document.body.classList.toggle('cov', on); b.setAttribute('aria-pressed', on); b.textContent = on ? 'Show everything' : 'Cover the formulas and test me'; $$('.cheat dd.seen, .tn.seen').forEach(x => x.classList.remove('seen')); }, print: () => print(),
      dstart: () => main._d.start(), dtf: () => main._d.tf(d.v), dshow: () => main._d.show(), dmark: () => main._d.mark(+d.v), dnext: () => main._d.next(),
      cue: () => main._cue(), again: () => main._again(), flip: () => main._flip(), cardr: () => main._card(+d.v),
      mock: () => main._mock(d.k), mstop: () => main._mstop(), mquit: () => main._mquit(), mk: () => main._mk(d.k, +d.v), mdone: () => main._mdone(),
      wipe: () => { if (wipe) { const t = S.theme; S = blank(); S.theme = t; save(); wipe = 0; P.home(); chrome(); } else { wipe = 1; b.textContent = 'Tap again to erase everything'; setTimeout(() => { wipe = 0; if (b.isConnected) b.textContent = 'Erase my progress'; }, 4000); } }
    }[d.act] || (() => {}))();
  });
  main.addEventListener('click', e => { if (document.body.classList.contains('cov')) { const x = e.target.closest('.cheat dd'), t = e.target.closest('.tn'); x && x.classList.toggle('seen'); if (t && !t.classList.contains('seen')) { e.preventDefault(); t.classList.add('seen'); } } });
  addEventListener('hashchange', () => document.body.classList.remove('cov'));

  /* ---------- theme ---------- */
  const dark = matchMedia('(prefers-color-scheme: dark)'), paint = () => { const t = S.theme || (dark.matches ? 'dark' : 'light'); document.documentElement.dataset.theme = t; $$('[data-theme-btn]').forEach(b => b.textContent = t === 'dark' ? 'Light mode' : 'Dark mode'); };
  $$('[data-theme-btn]').forEach(b => b.addEventListener('click', () => { S.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; save(); paint(); })); dark.addEventListener('change', paint);
  paint(); route(true);
})();
