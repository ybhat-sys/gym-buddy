/* Gym Buddy — Meals tab: log, 30-day reset, weekly prep, recipes. Private: localStorage "gymbuddy.meals.v1" only,
   never part of the workout state, so nothing here is synced to Firebase or the squad. */
(() => {
  'use strict';
  const DATA = window.GBMealsData;
  const KEY = 'gymbuddy.meals.v1';
  const RESET_DAYS = 30, VEG_TARGET = 5, GRAIN_CAP = 1;
  const SLOTS = [['breakfast', 'Breakfast', '🌤️'], ['lunch', 'Lunch', '🍱'], ['dinner', 'Dinner', '🌙'], ['snack', 'Snack', '🍎']];
  const CHECKS = [['dairy', 'No dairy'], ['sugar', 'No added sugar'], ['processed', 'No processed food']];
  const WEEKDAYS = [['mon', 'Mon'], ['tue', 'Tue'], ['wed', 'Wed'], ['thu', 'Thu'], ['fri', 'Fri'], ['sat', 'Sat'], ['sun', 'Sun']];
  const CHIPS = [['p', 'Protein', [0, 1, 2]], ['v', 'Veg', [0, 1, 2, 3]], ['g', 'Grain (cups)', [0, 0.5, 1, 1.5, 2]], ['f', 'Healthy fat', [0, 1, 2]]];
  const byId = id => DATA.RECIPES.find(r => r.id === id);

  /* ------------------------------------------------------------ state */
  const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
  const isDate = k => /^\d{4}-\d{2}-\d{2}$/.test(k);
  const num = x => { const n = +x; return n > 0 && n < 50 ? n : 0; };
  function cleanDay(d) {
    d = isObj(d) ? d : {};
    const meals = (Array.isArray(d.meals) ? d.meals : []).filter(isObj).map(m => ({
      id: String(m.id || newId()), slot: SLOTS.some(s => s[0] === m.slot) ? m.slot : 'snack', name: String(m.name || '').slice(0, 80),
      recipeId: byId(m.recipeId) ? m.recipeId : '', p: num(m.p), v: num(m.v), g: num(m.g), f: num(m.f) }));
    const check = {}; CHECKS.forEach(c => { check[c[0]] = !!(d.check && d.check[c[0]]); });
    return { meals, check, slip: !!d.slip };
  }
  function normalize(d) {
    d = isObj(d) ? d : {};
    const out = { days: {}, reset: { start: null }, plan: {}, grocery: {}, prep: {}, indian: d.indian !== false };
    Object.keys(isObj(d.days) ? d.days : {}).filter(isDate).forEach(k => { out.days[k] = cleanDay(d.days[k]); });
    if (d.reset && isDate(d.reset.start || '')) out.reset.start = d.reset.start;
    ['plan', 'grocery', 'prep'].forEach(n => Object.keys(isObj(d[n]) ? d[n] : {}).filter(isDate).forEach(k => { if (isObj(d[n][k])) out[n][k] = Object.assign({}, d[n][k]); }));
    return out;
  }
  function newId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function load() { try { return normalize(JSON.parse(localStorage.getItem(KEY))); } catch (e) { return normalize(null); } }
  let M = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(M)); } catch (e) { G().toast('Could not save (storage full?)'); } }

  /* ------------------------------------------------------------ helpers */
  const G = () => window.__gb;
  const esc = s => G().esc(s);
  const pad = n => String(n).padStart(2, '0');
  const dkey = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const parse = k => { const a = k.split('-'); return new Date(+a[0], a[1] - 1, +a[2]); };
  const addDays = (k, n) => { const d = parse(k); d.setDate(d.getDate() + n); return dkey(d); };
  const diff = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
  const today = () => dkey(new Date());
  const monday = k => addDays(k, -((parse(k).getDay() + 6) % 7));
  const fmt = (k, o) => parse(k).toLocaleDateString(undefined, o || { weekday: 'short', month: 'short', day: 'numeric' });
  const FRAC = { 0.25: '¼', 0.5: '½', 0.75: '¾' };
  function qty(n) { const w = Math.floor(n), r = Math.round((n - w) * 100) / 100; return FRAC[r] ? (w || '') + FRAC[r] : String(Math.round(n * 100) / 100); }
  const PLURAL = { cup: 'cups', can: 'cans', block: 'blocks', bunch: 'bunches' };
  const amount = (n, u) => qty(n) + (u ? ' ' + (n > 1 && PLURAL[u] ? PLURAL[u] : u) : '');
  const day = k => M.days[k] || cleanDay(null);
  const touch = k => M.days[k] || (M.days[k] = cleanDay(null));
  const isClean = k => { const d = M.days[k]; return !!d && !d.slip && CHECKS.every(c => d.check[c[0]]); };
  const tally = d => d.meals.reduce((t, m) => ({ p: t.p + m.p, v: t.v + m.v, g: t.g + m.g, f: t.f + m.f }), { p: 0, v: 0, g: 0, f: 0 });
  /* Consecutive clean days ending today (or yesterday while today is still open); never counts before a reset start. */
  function streak() {
    const t = today(), start = M.reset.start && M.reset.start <= t ? M.reset.start : '';
    let k = isClean(t) ? t : (M.days[t] && M.days[t].slip ? null : addDays(t, -1)), n = 0;
    while (k && k >= start && isClean(k)) { n++; k = addDays(k, -1); }
    return n;
  }

  /* ------------------------------------------------------------ view state */
  let root = null, sub = 'today', planSub = 'week', viewDate = null, weekSel = null, filter = 'all';
  const DIETS = [['w30', 'Whole30'], ['vegan', 'Vegan'], ['df', 'Dairy-Free'], ['gf', 'Gluten-Free']];
  const diet = new Set();
  const curDate = () => viewDate || today();
  /* On the weekend you are prepping for the week ahead. */
  const weekKey = () => { const w = weekSel || ([0, 6].indexOf(new Date().getDay()) >= 0 ? 'next' : 'this'); return addDays(monday(today()), w === 'next' ? 7 : 0); };
  const planFor = wk => M.plan[wk] || {};
  const seg = (attr, opts, val, cls) => '<div class="seg mseg ' + (cls || '') + '">' + opts.map(o => '<button type="button" data-m="' + attr + '" data-v="' + o[0] + '" class="' + (val === o[0] ? 'sel' : '') + '" aria-pressed="' + (val === o[0]) + '">' + o[1] + '</button>').join('') + '</div>';
  const tags = r => [r.p ? 'Protein ' + qty(r.p) : '', r.v ? 'Veg ' + qty(r.v) : '', r.g ? 'Grain ' + qty(r.g) + ' cup' : '', r.f ? 'Fat ' + qty(r.f) : ''].filter(Boolean).map(x => '<span class="mtag">' + x + '</span>').join('');
  const mins = r => r.tlabel || r.time + ' min' + (r.act < r.time ? ' (' + r.act + ' hands-on)' : '');
  const labels = r => '<span class="mlabels">' + (r.w30 ? '' : '<span class="mlabel not">Not Whole30</span>') + DIETS.filter(x => r[x[0]]).map(x => '<span class="mlabel ' + x[0] + '">' + x[1] + '</span>').join('') + '</span>';
  const easyTag = r => r.easy ? '<span class="badge">Easy</span> ' : '';
  const icon = r => '<span class="micon ' + r.tint + '" aria-hidden="true">' + r.icon + '</span>';

  /* ------------------------------------------------------------ today */
  function todayView() {
    const k = curDate(), d = day(k), t = tally(d), isToday = k === today(), clean = isClean(k);
    let h = '<div class="mdate"><button type="button" class="btn small" data-m="date" data-v="-1" aria-label="Previous day">‹</button><div class="grow"><b>' + (isToday ? 'Today' : fmt(k, { weekday: 'long' })) + '</b><div class="small muted">' + fmt(k, { month: 'long', day: 'numeric' }) + '</div></div>' +
      '<button type="button" class="btn small" data-m="date" data-v="1" aria-label="Next day"' + (isToday ? ' disabled' : '') + '>›</button></div>';
    if (clean) h += '<div class="streak">Clean day ✦<small>' + (streak() > 1 ? streak() + ' clean days in a row' : 'Lovely. That one counts.') + '</small></div>';
    h += '<div class="stats mstats"><div class="stat"><b>' + qty(t.p) + '</b><span>protein servings</span></div><div class="stat"><b>' + qty(t.v) + '<em>/' + VEG_TARGET + '</em></b><span>veg servings</span></div><div class="stat"><b>' + qty(t.g) + '<em>/~' + GRAIN_CAP + '</em></b><span>cups of grain</span></div></div>' +
      '<div class="bar" role="img" aria-label="' + qty(t.v) + ' of ' + VEG_TARGET + ' veg servings"><i style="width:' + Math.min(100, t.v / VEG_TARGET * 100) + '%"></i></div>' +
      '<div class="small muted mnote">Healthy fat: ' + qty(t.f) + (t.v >= VEG_TARGET ? ' · Veg goal reached ✓' : '') + '</div>';
    if (t.g > GRAIN_CAP) h += '<div class="banner info">A little more grain than usual today, and that’s fine. Let veg lead the next plate.</div>';
    h += '<div class="card' + (clean ? ' done' : '') + '"><h3>Daily check</h3>' + CHECKS.map(c => '<label class="checkrow mcheck"><input type="checkbox" data-mchk="' + c[0] + '"' + (d.check[c[0]] ? ' checked' : '') + '><span>' + c[1] + '</span></label>').join('') +
      '<button type="button" class="mlink" data-m="slip">' + (d.slip ? 'Undo slip day' : 'Mark as a slip day') + '</button></div>';
    if (d.slip) h += '<div class="banner flare">A slip is just a gap, not a restart. Your other clean days still count, and the next meal is a fresh plate.</div>';
    const plan = planFor(monday(k)), wd = WEEKDAYS[(parse(k).getDay() + 6) % 7][0];
    SLOTS.forEach(s => {
      const list = d.meals.filter(m => m.slot === s[0]);
      h += '<div class="card mslot"><div class="row"><h3 class="grow">' + s[2] + ' ' + s[1] + '</h3><button type="button" class="btn small" data-m="add" data-v="' + s[0] + '">+ Add</button></div>';
      list.forEach(m => {
        const bits = [m.p ? 'Protein ' + qty(m.p) : '', m.v ? 'Veg ' + qty(m.v) : '', m.g ? 'Grain ' + qty(m.g) : '', m.f ? 'Fat ' + qty(m.f) : ''].filter(Boolean).join(' · ');
        h += '<div class="mentry"><button type="button" class="grow" data-m="edit" data-v="' + esc(m.id) + '"><b>' + esc(m.name) + '</b><span class="small muted">' + (bits || 'Tap to add protein, veg…') + '</span></button><button type="button" class="mx" data-m="del" data-v="' + esc(m.id) + '" aria-label="Remove ' + esc(m.name) + '">×</button></div>';
      });
      const r = byId(plan[wd + '-' + s[0]]);
      if (r && !list.some(m => m.recipeId === r.id)) h += '<button type="button" class="mplanned" data-m="planned" data-v="' + s[0] + '" data-r="' + r.id + '">✓ Log planned: ' + r.icon + ' ' + esc(r.name) + '</button>';
      h += '</div>';
    });
    return h + '<p class="footer-note">Meals stay on this phone. They are never shared with your squad.</p>';
  }

  function logDialog(k, slot, entry) {
    const m = Object.assign({ name: '', recipeId: '', p: 0, v: 0, g: 0, f: 0 }, entry || {});
    const label = SLOTS.find(s => s[0] === slot)[1];
    const chipText = c => c[1] + (m[c[0]] ? '<b>' + (c[0] === 'g' ? qty(m[c[0]]) : '×' + qty(m[c[0]])) + '</b>' : '<b>＋</b>');
    G().openDlg('<h2 style="margin-top:0">' + label + '</h2><label class="f" for="m-rec">Pick a recipe (optional)</label><select id="m-rec"><option value="">Something else</option>' +
      DATA.RECIPES.map(r => '<option value="' + r.id + '"' + (m.recipeId === r.id ? ' selected' : '') + '>' + r.icon + ' ' + esc(r.name) + '</option>').join('') + '</select>' +
      '<label class="f" for="m-name">What did you eat?</label><input type="text" id="m-name" maxlength="80" autocomplete="off" placeholder="e.g. dal and sabzi" value="' + esc(m.name) + '">' +
      '<label class="f">Tap to count servings (tap again for more)</label><div class="mchips">' + CHIPS.map(c => '<button type="button" class="mchip' + (m[c[0]] ? ' sel' : '') + '" data-chip="' + c[0] + '">' + chipText(c) + '</button>').join('') + '</div>' +
      '<button type="button" class="btn primary block" id="m-save" style="margin-top:12px">Save</button><button type="button" class="btn block" data-close style="margin-top:8px">Cancel</button>', el => {
      const paintChips = () => CHIPS.forEach(c => { const b = el.querySelector('[data-chip="' + c[0] + '"]'); b.classList.toggle('sel', !!m[c[0]]); b.innerHTML = chipText(c); });
      const name = el.querySelector('#m-name');
      el.querySelectorAll('[data-chip]').forEach(b => b.addEventListener('click', () => { const c = CHIPS.find(x => x[0] === b.dataset.chip); const i = c[2].indexOf(m[c[0]]); m[c[0]] = c[2][(i + 1) % c[2].length]; paintChips(); }));
      el.querySelector('#m-rec').addEventListener('change', e => {
        const old = byId(m.recipeId), r = byId(e.target.value); m.recipeId = r ? r.id : '';
        if (old && name.value === old.name) name.value = '';
        if (r) { name.value = r.name; CHIPS.forEach(c => { m[c[0]] = r[c[0]]; }); paintChips(); }
      });
      el.querySelector('#m-save').addEventListener('click', () => {
        const text = name.value.trim();
        if (!text && !CHIPS.some(c => m[c[0]])) { G().toast('Add a name or tap a chip'); return; }
        const rec = { id: m.id || newId(), slot, name: text || label, recipeId: m.recipeId, p: m.p, v: m.v, g: m.g, f: m.f };
        const d = touch(k), i = d.meals.findIndex(x => x.id === rec.id);
        if (i >= 0) d.meals[i] = rec; else d.meals.push(rec);
        save(); G().closeDlg(); paint(); G().toast('Logged ✓');
      });
    });
  }
  function logRecipe(k, slot, r) { touch(k).meals.push({ id: newId(), slot, name: r.name, recipeId: r.id, p: r.p, v: r.v, g: r.g, f: r.f }); save(); }

  /* ------------------------------------------------------------ 30 days */
  function resetView() {
    const start = M.reset.start, t = today();
    if (!start) return '<div class="card"><h3>Your 30-day reset</h3><p>Thirty days of protein and veg, without dairy, added sugar or processed food. A little grain is welcome.</p>' +
      '<p class="small muted">A day is clean when you tick all three daily checks. A slip shows as a gap; you keep going.</p><label class="f" for="m-start">Start date</label><input type="date" id="m-start" value="' + t + '">' +
      '<button type="button" class="btn primary block" data-m="start" style="margin-top:10px">Start my reset</button></div>' +
      (streak() ? '<div class="streak">' + streak() + '-day clean streak<small>Already rolling.</small></div>' : '');
    const n = diff(start, t) + 1, shown = Math.max(0, Math.min(RESET_DAYS, n));
    let clean = 0, gaps = 0, cells = '';
    for (let i = 0; i < RESET_DAYS; i++) {
      const k = addDays(start, i), c = isClean(k), past = k < t, gap = !c && (past || (k === t && day(k).slip));
      if (c && k <= t) clean++; if (gap) gaps++;
      const cls = k > t ? 'future' : c ? 'clean' : gap ? 'gap' : 'open';
      cells += '<button type="button" class="' + cls + (k === t ? ' today' : '') + '" data-m="open" data-v="' + k + '"' + (k > t ? ' disabled' : '') + ' aria-label="Day ' + (i + 1) + ', ' + fmt(k) + (c ? ', clean' : gap ? ', gap' : '') + '">' + (c && k <= t ? '✓' : i + 1) + '</button>';
    }
    const C = 2 * Math.PI * 52, done = n > RESET_DAYS;
    let h = '<div class="card mring"><svg viewBox="0 0 120 120" role="img" aria-label="' + (n < 1 ? 'Reset not started yet' : 'Day ' + shown + ' of ' + RESET_DAYS) + '"><circle cx="60" cy="60" r="52" class="trk"/><circle cx="60" cy="60" r="52" class="val" stroke-dasharray="' + (C * shown / RESET_DAYS) + ' ' + C + '" transform="rotate(-90 60 60)"/>' +
      '<text x="60" y="58" class="big">' + shown + '</text><text x="60" y="78" class="sm">of ' + RESET_DAYS + ' days</text></svg></div>';
    const msg = n < 1 ? 'Starts ' + fmt(start) + '. A good time to plan your prep.' :
      done ? 'Reset complete ✦ ' + clean + ' clean days out of ' + RESET_DAYS + '. That is a lot of good plates.' :
        gaps && !isClean(t) && n > 1 && !isClean(addDays(t, -1)) ? 'Yesterday was a gap, not a restart. Today is a fresh plate.' :
          gaps ? 'Gaps are just gaps. Your ' + clean + ' clean ' + (clean === 1 ? 'day is' : 'days are') + ' still yours.' : 'One day at a time. You’re doing it.';
    h += '<div class="stats"><div class="stat"><b>' + clean + '</b><span>clean days</span></div><div class="stat"><b>' + streak() + '</b><span>day streak</span></div><div class="stat"><b>' + gaps + '</b><span>' + (gaps === 1 ? 'gap' : 'gaps') + '</span></div></div>' +
      '<div class="banner info">' + msg + '</div><div class="card"><div class="mgrid">' + cells + '</div><p class="small muted" style="margin-bottom:0">Tap any day to fill in or fix its log.</p></div>' +
      '<div class="card"><label class="f" for="m-start" style="margin-top:0">Start date</label><input type="date" id="m-start" value="' + start + '"><div class="row wrap" style="margin-top:8px"><button type="button" class="btn small grow" data-m="start">Change date</button><button type="button" class="btn small grow" data-m="end">End reset</button></div><p class="small muted" style="margin-bottom:0">Your meal log is kept either way.</p></div>';
    return h;
  }

  /* ------------------------------------------------------------ plan / groceries / prep */
  /* Recipes in the week's plan with how many portions each, and whole batches of 4 to cook. */
  function planned(wk) {
    const n = {}, p = planFor(wk);
    WEEKDAYS.forEach(w => ['lunch', 'dinner'].forEach(s => { const id = p[w[0] + '-' + s]; if (byId(id)) n[id] = (n[id] || 0) + 1; }));
    return Object.keys(n).map(id => ({ r: byId(id), n: n[id], batches: Math.ceil(n[id] / 4) }));
  }
  /* Batch plan: two lunches and two dinners on alternate days, so four cooks cover the week. Only dishes that freeze,
     because the later portions go in the freezer. Easy ones, plus at most one Indian-inspired. */
  function fillWeek(wk) {
    const mix = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
    const mains = DATA.RECIPES.filter(r => (!diet.has('w30') || r.w30) && r.box && r.p >= 1 && r.kind !== 'bf' && r.freeze && !r.soon);
    const indian = M.indian ? mix(mains.filter(r => r.kind === 'in')).slice(0, 1) : [];
    const picks = mix(mains.filter(r => r.easy && r.kind !== 'in')).slice(0, 4 - indian.length).concat(indian);
    const [a, b, c, d] = picks, plan = {};
    WEEKDAYS.forEach((w, i) => { plan[w[0] + '-lunch'] = (i % 2 ? b : a).id; plan[w[0] + '-dinner'] = (i % 2 ? d : c).id; });
    M.plan[wk] = plan; save();
  }
  function weekView(wk) {
    const p = planFor(wk);
    const opts = sel => '<option value="">—</option>' + [['Easy', r => r.easy], ['Indian-inspired', r => !r.easy && r.kind === 'in'], ['More', r => !r.easy && r.kind !== 'in']].map(g => '<optgroup label="' + g[0] + '">' + DATA.RECIPES.filter(g[1]).map(r => '<option value="' + r.id + '"' + (r.id === sel ? ' selected' : '') + '>' + r.icon + ' ' + esc(r.name) + '</option>').join('') + '</optgroup>').join('');
    let h = '<div class="row wrap" style="margin:8px 0"><button type="button" class="btn primary grow" data-m="fill">✦ Fill my week</button><button type="button" class="btn" data-m="clearweek">Clear</button></div>' +
      '<div class="switch"><label for="m-indian">Include Indian dishes</label><input type="checkbox" id="m-indian" data-mopt="indian"' + (M.indian ? ' checked' : '') + '></div>' +
      '<p class="small muted" style="margin-top:0">Fill my week picks ' + (M.indian ? '3 easy recipes and 1 Indian-inspired' : '4 easy recipes') + ' that freeze well. Each makes 4 portions. Tap again for a different mix.' + (diet.has('w30') ? ' <b>Whole30 only</b>, from your Recipes filter.' : '') + '</p>';
    WEEKDAYS.forEach((w, i) => {
      h += '<div class="card mday"><h3>' + w[1] + '<span class="small muted">' + fmt(addDays(wk, i), { month: 'short', day: 'numeric' }) + '</span></h3><div class="grow">' + ['lunch', 'dinner'].map(s => '<label><span>' + (s === 'lunch' ? 'Lunch' : 'Dinner') + '</span><select data-mslot="' + w[0] + '-' + s + '">' + opts(p[w[0] + '-' + s]) + '</select></label>').join('') + '</div></div>';
    });
    return h;
  }
  function groceryList(wk) {
    const items = {};
    planned(wk).forEach(x => x.r.ing.forEach(([q, u, name, aisle]) => {
      const it = items[name] || (items[name] = { name, aisle, amt: {} });
      it.amt[u] = (it.amt[u] || 0) + q * x.batches;
    }));
    return Object.keys(items).sort().map(k => Object.assign(items[k], { text: Object.keys(items[k].amt).map(u => amount(items[k].amt[u], u)).join(' + ') }));
  }
  const emptyPlan = '<div class="card"><p style="margin-top:0">Nothing planned for this week yet.</p><button type="button" class="btn primary block" data-m="plansub" data-v="week">Plan the week</button></div>';
  function groceryView(wk) {
    const list = groceryList(wk); if (!list.length) return emptyPlan;
    const got = M.grocery[wk] || {}, left = list.filter(i => got[i.name] !== i.text).length;
    let h = '<p class="small muted">' + (left ? left + ' of ' + list.length + ' to get' : 'All ticked off ✓') + ', for full batches of: ' + planned(wk).map(x => esc(x.r.name) + (x.batches > 1 ? ' ×' + x.batches : '')).join(', ') + '.</p>';
    DATA.AISLES.forEach(a => {
      const rows = list.filter(i => i.aisle === a[0]); if (!rows.length) return;
      h += '<div class="card"><h3>' + a[1] + '</h3>' + rows.map(i => '<label class="checkrow mitem"><input type="checkbox" data-mgro="' + esc(i.name) + '" data-q="' + esc(i.text) + '"' + (got[i.name] === i.text ? ' checked' : '') + '><span class="grow">' + esc(i.name) + '</span><em>' + i.text + '</em></label>').join('') + '</div>';
    });
    return h + '<button type="button" class="btn small block" data-m="copylist">Copy list</button>';
  }
  function prepSteps(wk) {
    const list = planned(wk), portions = list.reduce((n, x) => n + x.n, 0), times = x => x.batches > 1 ? ' (×' + x.batches + ' batch)' : '';
    const steps = [['setup', 'Set out ' + portions + ' containers, a sheet pan or two and your biggest pots.', '5 min']];
    if (list.some(x => x.r.heat === 'oven')) steps.push(['oven', 'Heat the oven to 400°F / 200°C.', '']);
    list.filter(x => x.r.marinate).forEach(x => steps.push(['mar-' + x.r.id, x.r.marinate + ' Let it sit while you chop.', '5 min']));
    const rice = list.reduce((n, x) => n + (x.r.rice || 0) * x.batches, 0);
    if (rice) steps.push(['rice', 'Start ' + qty(rice) + ' cup' + (rice > 1 ? 's' : '') + ' of dry rice.', '5 min']);
    const veg = groceryList(wk).filter(i => i.aisle === 'pr').map(i => i.name.toLowerCase());
    if (veg.length) steps.push(['chop', 'Wash and chop once for everything: ' + veg.join(', ') + '.', '20 min']);
    ['slow', 'pot', 'oven', 'stove', 'none'].forEach(h => list.filter(x => x.r.heat === h).forEach(x => steps.push(['cook-' + x.r.id, x.r.cook + times(x), x.r.heat === 'slow' ? x.r.act + ' min hands-on' : x.r.time + ' min recipe'])));
    steps.push(['pack', 'Cool, portion and label. Refrigerate what you’ll eat in 3–4 days (fish and shrimp within 2) and freeze the rest.', '10 min']);
    return steps;
  }
  function prepView(wk) {
    const list = planned(wk); if (!list.length) return emptyPlan;
    const done = M.prep[wk] || {}, steps = prepSteps(wk);
    return '<p class="small muted">' + (list.length > 4 ? list.length + ' recipes is a big prep, likely over 90 minutes. Four is a comfy number.' : 'About 90 minutes, with pots and oven going side by side.' + (list.some(x => x.r.heat === 'slow') ? ' The slow cooker runs on by itself after that.' : '')) + ' ' + steps.filter(s => done[s[0]]).length + '/' + steps.length + ' done.</p>' +
      steps.map((s, i) => '<label class="card checkrow mstep' + (done[s[0]] ? ' done' : '') + '"><input type="checkbox" data-mprep="' + s[0] + '"' + (done[s[0]] ? ' checked' : '') + '><span class="grow"><b>' + (i + 1) + '.</b> ' + esc(s[1]) + (s[2] ? '<span class="small muted"> · ' + s[2] + '</span>' : '') + '</span></label>').join('') +
      '<h2>Recipes to open</h2>' + list.map(x => recipeCard(x.r, x.n + ' portion' + (x.n > 1 ? 's' : '') + ' planned')).join('');
  }
  function planView() {
    const wk = weekKey(), w = wk === monday(today()) ? 'this' : 'next';
    return seg('week', [['this', 'This week'], ['next', 'Next week']], w) + seg('plansub', [['week', 'Meals'], ['grocery', 'Groceries'], ['prep', 'Prep day']], planSub, 'soft') +
      '<div class="small muted mnote">Week of ' + fmt(wk) + '</div>' + (planSub === 'week' ? weekView(wk) : planSub === 'grocery' ? groceryView(wk) : prepView(wk));
  }

  /* ------------------------------------------------------------ recipes */
  function recipeCard(r, extra) {
    return '<button type="button" class="card mrec" data-m="recipe" data-v="' + r.id + '">' + icon(r) + '<span class="grow"><b>' + esc(r.name) + '</b><span class="small muted">' + mins(r) + (extra ? ' · ' + extra : '') + '</span><span>' + tags(r) + '</span>' + labels(r) +
      '<span class="mbadges">' + easyTag(r) + (r.box ? '<span class="badge up">🍱 Lunchbox' + (r.heat === 'none' || r.id === 'tikkasalad' ? ' · good cold' : ' · reheats well') + '</span>' : '') + '</span></span></button>';
  }
  function recipesView() {
    const F = { all: () => true, easy: r => r.easy, in: r => r.kind === 'in' };
    const list = DATA.RECIPES.filter(r => F[filter](r) && [...diet].every(d => r[d])).sort((a, b) => b.easy - a.easy || (a.easy ? a.ing.length - b.ing.length : 0));
    return '<details class="card tips mswap"><summary>🔁 Swap cheat-sheet</summary>' + DATA.SWAPS.map(s => '<div class="mswaprow"><span>' + s[0] + '</span><span><b>' + s[1] + '</b> → ' + s[2] + '</span></div>').join('') + '</details>' +
      seg('filter', [['all', 'All'], ['easy', 'Easy'], ['in', 'Indian-inspired']], filter, 'soft') +
      '<div class="mdiets" role="group" aria-label="Diet filters">' + DIETS.map(x => '<button type="button" data-m="diet" data-v="' + x[0] + '" class="' + (diet.has(x[0]) ? 'sel' : '') + '" aria-pressed="' + diet.has(x[0]) + '">' + x[1] + '</button>').join('') + '</div>' +
      '<p class="small muted mlegend">Dairy-free when cooked with oil instead of ghee. Same goes for vegan.</p>' +
      (filter === 'easy' ? '<p class="small muted">25 min hands-on or less, up to 8 ingredients (plus salt, pepper, oil), 6 steps at most.</p>' : '') + (list.length ? list.map(r => recipeCard(r)).join('') : '<div class="card"><p style="margin:0">Nothing matches that mix yet. Try one chip fewer.</p></div>') +
      '<p class="footer-note">Labels go by the ingredient list. Check cans, broth, sauces and spice mixes for sugar, wheat, dairy or additives.</p>';
  }
  function recipeDialog(r) {
    const h = new Date().getHours(), slot = r.kind === 'bf' || h < 11 ? 'breakfast' : h < 16 ? 'lunch' : 'dinner';
    G().openDlg('<div class="row" tabindex="-1" autofocus>' + icon(r) + '<h3 class="grow">' + esc(r.name) + '</h3></div><p class="small muted">' + easyTag(r) + mins(r) + ' · makes 4 portions' + (r.freeze ? ' · freezes well' : '') + (r.soon ? ' · best within 2 days' : '') + '</p>' + labels(r) + '<div>' + tags(r) + '<div class="small muted">per portion</div></div>' +
      (r.ing.some(i => i[2] === 'Ghee or oil') ? '<p class="small muted mlegend">Dairy-free' + (r.vegan ? ' and vegan' : '') + ' when cooked with oil instead of ghee.</p>' : '') +
      (r.w30swap ? '<div class="banner info"><b>Make it Whole30:</b> ' + esc(r.w30swap) + '</div>' : '') +
      (r.tip ? '<div class="banner info"><b>Shortcut:</b> ' + esc(r.tip) + '</div>' : '') + '<h2>Ingredients</h2><ul class="ming">' + r.ing.map(i => '<li><span>' + esc(i[2]) + '</span><em>' + amount(i[0], i[1]) + '</em></li>').join('') + '</ul><h2>Steps</h2><ol class="cues">' + r.steps.map(s => '<li>' + esc(s) + '</li>').join('') + '</ol>' +
      '<label class="f" for="m-logslot">Ate this today?</label><div class="row"><select id="m-logslot" class="grow">' + SLOTS.map(s => '<option value="' + s[0] + '"' + (s[0] === slot ? ' selected' : '') + '>' + s[1] + '</option>').join('') + '</select><button type="button" class="btn" id="m-log">Log it</button></div>' +
      '<button type="button" class="btn block" data-close style="margin-top:10px">Close</button>', el => {
      el.querySelector('#m-log').addEventListener('click', () => { logRecipe(today(), el.querySelector('#m-logslot').value, r); G().closeDlg(); paint(); G().toast('Logged ✓'); });
    });
    document.getElementById('dlg').scrollTop = 0;
  }

  /* ------------------------------------------------------------ paint + events */
  const onTab = () => root && G().tab === 'meals';
  function paint() {
    if (!onTab()) return;
    root.innerHTML = '<div id="meals">' + seg('sub', [['today', 'Today'], ['reset', '30 days'], ['plan', 'Prep'], ['recipes', 'Recipes']], sub, 'top') +
      (sub === 'today' ? todayView() : sub === 'reset' ? resetView() : sub === 'plan' ? planView() : recipesView()) + '</div>';
  }
  function copyList() {
    const wk = weekKey(), list = groceryList(wk), got = M.grocery[wk] || {};
    const txt = DATA.AISLES.map(a => { const rows = list.filter(i => i.aisle === a[0] && got[i.name] !== i.text); return rows.length ? a[1] + '\n' + rows.map(i => '- ' + i.name + ': ' + i.text).join('\n') : ''; }).filter(Boolean).join('\n\n');
    (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => G().toast('List copied'), () => G().toast('Copy not available'));
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-m]'); if (!b) return;
    const a = b.dataset.m, v = b.dataset.v, k = curDate(), wk = weekKey();
    const top = () => { paint(); window.scrollTo(0, 0); };
    if (a === 'sub') { sub = v; if (v === 'today') viewDate = null; return top(); }
    if (a === 'plansub') { planSub = v; return top(); }
    if (a === 'week') { weekSel = v; }
    else if (a === 'filter') { filter = v; }
    else if (a === 'diet') { if (!diet.delete(v)) diet.add(v); }
    else if (a === 'date') { const n = addDays(k, +v); viewDate = n >= today() ? null : n; }
    else if (a === 'open') { viewDate = v === today() ? null : v; sub = 'today'; return top(); }
    else if (a === 'add') return logDialog(k, v);
    else if (a === 'edit') { const m = day(k).meals.find(x => x.id === v); return m && logDialog(k, m.slot, m); }
    else if (a === 'del') { const d = touch(k); d.meals = d.meals.filter(x => x.id !== v); save(); }
    else if (a === 'planned') { const r = byId(b.dataset.r); logRecipe(k, v, r); G().toast('Logged ✓'); }
    else if (a === 'slip') { const d = touch(k); d.slip = !d.slip; save(); }
    else if (a === 'start') { const val = root.querySelector('#m-start').value; if (!isDate(val)) return G().toast('Pick a start date'); M.reset.start = val; save(); G().toast('Reset set ✦'); }
    else if (a === 'end') { if (!confirm('End this 30-day reset? Your meal log stays.')) return; M.reset.start = null; save(); }
    else if (a === 'fill') { if (Object.values(planFor(wk)).some(Boolean) && !confirm('Replace this week’s plan with a new mix?')) return; fillWeek(wk); }
    else if (a === 'clearweek') { if (!Object.values(planFor(wk)).some(Boolean) || !confirm('Clear this week’s plan?')) return; delete M.plan[wk]; delete M.grocery[wk]; delete M.prep[wk]; save(); }
    else if (a === 'copylist') return copyList();
    else if (a === 'recipe') return recipeDialog(byId(v));
    paint();
  });
  document.addEventListener('change', e => {
    const t = e.target; if (!t.dataset) return;
    const set = (bag, key, val) => { const wk = weekKey(); const o = M[bag][wk] || (M[bag][wk] = {}); if (val) o[key] = val; else delete o[key]; save(); };
    if (t.dataset.mchk) { const d = touch(curDate()); d.check[t.dataset.mchk] = t.checked; if (CHECKS.every(c => d.check[c[0]])) d.slip = false; save(); paint(); }
    else if (t.dataset.mopt === 'indian') { M.indian = t.checked; save(); paint(); }
    else if (t.dataset.mslot) set('plan', t.dataset.mslot, t.value);
    else if (t.dataset.mgro) { set('grocery', t.dataset.mgro, t.checked ? t.dataset.q : ''); paint(); }
    else if (t.dataset.mprep) { set('prep', t.dataset.mprep, t.checked); paint(); }
  });

  /* ------------------------------------------------------------ backup hooks (used by app.js settings) */
  function importData(data, replace) {
    if (!isObj(data)) return;
    const inc = normalize(data);
    if (replace) M = inc;
    else {
      Object.keys(inc.days).forEach(k => {
        const a = M.days[k], b = inc.days[k]; if (!a) { M.days[k] = b; return; }
        const have = new Set(a.meals.map(m => m.id)); b.meals.forEach(m => { if (!have.has(m.id)) a.meals.push(m); });
        CHECKS.forEach(c => { a.check[c[0]] = a.check[c[0]] || b.check[c[0]]; }); a.slip = a.slip || b.slip;
      });
      M.reset.start = M.reset.start || inc.reset.start;
      ['plan', 'grocery', 'prep'].forEach(n => Object.keys(inc[n]).forEach(k => { if (!M[n][k]) M[n][k] = inc[n][k]; }));
    }
    save();
  }
  window.GBMeals = {
    render(v) { root = v; viewDate = null; paint(); },
    exportData: () => M,
    dayCount: data => (isObj(data) && isObj(data.days) ? Object.keys(data.days).length : 0),
    importData,
    clear() { try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ } M = normalize(null); viewDate = weekSel = null; sub = 'today'; diet.clear(); }
  };
})();
