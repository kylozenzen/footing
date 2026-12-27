/* Footing app: routing, sheets, food and water logging, targets, settings, about.
   Workouts, plans and the week view arrive in later stages. */
(function () {
  const $ = (s) => document.querySelector(s);
  const S = () => Store.get();
  const CFG = window.FOOTING_CONFIG;
  const FOODS = window.FOOTING_FOODS || { common: [], fast: [] };
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const clampNum = (v, max) => { const n = Math.round(parseFloat(v)); return Number.isFinite(n) && n > 0 ? Math.min(n, max) : 0; };

  const ICON = {
    food: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3v8a2 2 0 0 0 2 2v8M11 3v8M3 3v8a2 2 0 0 0 2 2M17 3c-2 2-2 6 0 9v9"/></svg>',
    move: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 7v10M3 9v6M18 7v10M21 9v6M6 12h12"/></svg>',
    water: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>'
  };

  /* ---------- theme ---------- */
  const THEME_COLORS = { light: '#FFF6EA', dark: '#0F0E17' };
  const darkQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : { matches: false, addEventListener() {} };
  function applyTheme() {
    const pick = S().settings.theme || 'auto';
    document.documentElement.dataset.theme = pick;
    // Two theme-color tags: one for light, one for dark. Auto keeps each on its own color;
    // a fixed pick paints both with the picked look so the phone's status bar matches.
    document.querySelectorAll('meta[name="theme-color"]').forEach((m) => {
      const own = (m.getAttribute('media') || '').includes('dark') ? 'dark' : 'light';
      m.setAttribute('content', THEME_COLORS[pick === 'auto' ? own : pick]);
    });
  }
  if (darkQuery.addEventListener) darkQuery.addEventListener('change', applyTheme);

  /* ---------- helpers ---------- */
  let toastAction = null;
  function toast(msg, action) {
    const t = $('#toast');
    toastAction = action || null;
    t.innerHTML = esc(msg) + (action ? ` <button class="toast-act" data-act="toast-act">${esc(action.label)}</button>` : '');
    t.classList.toggle('has-act', !!action);
    t.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(() => { t.classList.remove('show', 'has-act'); toastAction = null; }, action ? 5000 : 2200);
  }
  function todayLabel() {
    return new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });
  }
  function greeting() {
    const h = new Date().getHours();
    const part = h < 12 ? 'Morning' : h < 17 ? 'Afternoon' : 'Evening';
    const name = S().profile.name.trim();
    return name ? `${part}, ${esc(name)}.` : `${part}.`;
  }
  const dayKey = (ts) => { const d = new Date(ts); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const clock = (ts) => new Date(ts).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

  /* ---------- units ---------- */
  const OZ_ML = 29.5735;
  const volUnit = () => S().profile.units.volume;
  const showVol = (oz) => volUnit() === 'ml' ? `${Math.round(oz * OZ_ML / 10) * 10} ml` : `${Math.round(oz)} oz`;
  const sipOz = () => volUnit() === 'ml' ? 250 / OZ_ML : 8;   // one tap of water: 8 oz or 250 ml
  const sipLabel = () => volUnit() === 'ml' ? '+250 ml' : '+8 oz';

  /* ---------- day totals ---------- */
  function todayEntries() {
    const k = dayKey(Date.now());
    return S().entries.filter((e) => dayKey(e.ts) === k).sort((a, b) => a.ts - b.ts);
  }
  function totals(list) {
    return list.reduce((t, e) => {
      if (e.kind === 'food') { t.protein += e.protein || 0; t.calories += e.calories || 0; }
      if (e.kind === 'water') t.water += e.oz || 0;
      return t;
    }, { protein: 0, calories: 0, water: 0 });
  }
  const pct = (v, of) => (of > 0 ? Math.min(100, Math.round((v / of) * 100)) : 0);

  /* ---------- logging ---------- */
  function logFood(item, src) {
    const entry = { id: uid(), ts: Date.now(), kind: 'food', name: String(item.name).slice(0, 80), protein: clampNum(item.protein, 500), calories: clampNum(item.calories, 5000), src };
    Store.update((st) => {
      st.entries.push(entry);
      const r = { name: entry.name, protein: entry.protein, calories: entry.calories };
      st.foods.recent = [r, ...st.foods.recent.filter((f) => f.name.toLowerCase() !== r.name.toLowerCase())].slice(0, 12);
    });
    return entry;
  }
  // Removes an entry and hands back a function that puts it back where it was.
  function removeEntry(id) {
    let removed = null, at = -1;
    Store.update((st) => { at = st.entries.findIndex((e) => e.id === id); if (at > -1) removed = st.entries.splice(at, 1)[0]; });
    return removed ? () => { Store.update((st) => { st.entries.splice(Math.min(at, st.entries.length), 0, removed); }); refresh(); } : null;
  }
  function addWater() {
    const entry = { id: uid(), ts: Date.now(), kind: 'water', oz: Math.round(sipOz() * 10) / 10 };
    Store.update((st) => { st.entries.push(entry); });
    refresh();
    const left = Math.max(0, S().profile.targets.water - totals(todayEntries()).water);
    toast(left > 0 ? `Water logged. ${showVol(left)} to go` : 'Water logged. Target hit', { label: 'Undo', fn: () => { removeEntry(entry.id); refresh(); } });
  }

  /* ---------- views ---------- */
  function entryRow(e) {
    const isFood = e.kind === 'food';
    const label = isFood ? esc(e.name) : 'Water';
    const nums = isFood ? `${e.protein} g · ${e.calories} cal` : showVol(e.oz);
    return `<li class="erow">
      <span class="chip ${isFood ? 'food' : 'water'}">${isFood ? ICON.food : ICON.water}</span>
      <span class="ebody"><b>${label}</b><small>${clock(e.ts)}</small></span>
      <span class="nums mono">${nums}</span>
      <button class="x-btn" data-act="del-entry" data-id="${esc(e.id)}" aria-label="Remove ${label}">${ICON.x}</button>
    </li>`;
  }

  const views = {
    today() {
      const p = S().profile, t = p.targets;
      const list = todayEntries();
      const sum = totals(list);
      const left = Math.max(0, t.protein - sum.protein);
      const hit = sum.protein >= t.protein;
      const setup = p.targetsSource === 'default'
        ? `<button class="note note-btn" data-act="targets">Your targets are starter numbers. <u>Set them from your stats</u> so they fit you.</button>` : '';
      const timeline = list.length
        ? `<h2 class="label" style="margin:22px 4px 8px">Today</h2><ul class="elist">${list.map(entryRow).join('')}</ul>`
        : `<div class="empty"><b>A blank day.</b>Tap the plus to log what you ate or how you moved. That's the whole job.</div>`;
      return `
        <h1 class="screen">${greeting()}</h1>
        <section class="rails" aria-label="Today at a glance" style="margin-top:12px">
          <div class="rail food">
            <div class="rail-h">Food${ICON.food}</div>
            <div class="big">${sum.protein}<small> g</small></div>
            <div class="sub">${hit ? 'protein target hit' : `of ${t.protein} g protein`}</div>
            <div class="bar" role="img" aria-label="${pct(sum.protein, t.protein)}% of protein target"><span style="width:${pct(sum.protein, t.protein)}%"></span></div>
            <div class="line">${sum.calories} / ${t.calories} cal</div>
            <div class="line">${hit ? 'Nice work' : `${left} g protein to go`}</div>
          </div>
          <div class="rail move">
            <div class="rail-h">Moved${ICON.move}</div>
            <div class="big">0<small> min</small></div>
            <div class="sub">nothing yet</div>
            <div class="bar"><span style="width:0%"></span></div>
            <div class="line">No plan for today</div>
          </div>
        </section>
        <div class="water-strip card">
          <span class="chip water">${ICON.water}</span>
          <span class="ebody"><b>Water</b><small>${showVol(sum.water)} of ${showVol(t.water)}</small></span>
          <button class="btn sip" data-act="water">${sipLabel()}</button>
        </div>
        ${setup}
        ${timeline}`;
    },
    plan() {
      return `<h1 class="screen">Plan</h1>
        <p class="subline" style="margin:0 4px">Set your week once. Swap anything.</p>
        <div class="empty"><b>Plans arrive in stage 5.</b>Pick workouts and go-to meals for the week, then tick them off on Today.</div>`;
    },
    week() {
      return `<h1 class="screen">This week</h1>
        <p class="subline" style="margin:0 4px">Your average matters more than any one day.</p>
        <div class="empty"><b>Nothing to sum up yet.</b>Log a few days and the week fills in here.</div>`;
    },
    library() {
      const mine = S().foods.mine;
      const mineHtml = mine.length
        ? `<ul class="elist">${mine.map((f) => `<li class="erow">
            <span class="chip food">${ICON.food}</span>
            <span class="ebody"><b>${esc(f.name)}</b><small>${f.protein} g · ${f.calories} cal</small></span>
            <button class="btn" data-act="log-mine" data-id="${esc(f.id)}">Log</button>
            <button class="x-btn" data-act="del-mine" data-id="${esc(f.id)}" aria-label="Delete ${esc(f.name)} from My Foods">${ICON.x}</button>
          </li>`).join('')}</ul>`
        : `<p class="hint">Foods you save show up here. When you type in a food, tick "Save to My Foods".</p>`;
      return `<h1 class="screen">Library</h1>
        <p class="subline" style="margin:0 4px">Exercises, templates, foods and guides.</p>
        <h2 class="label" style="margin:20px 4px 8px">My Foods</h2>
        ${mineHtml}
        <div class="minor" style="margin-top:14px">
          <button class="btn" data-act="browse" data-tab="common">Common foods</button>
          <button class="btn" data-act="browse" data-tab="fast">Fast food guide</button>
        </div>
        <div class="empty"><b>Exercises come in stage 3.</b>Templates and guides follow after that.</div>`;
    }
  };

  let route = 'today';
  function go(r) {
    if (!views[r]) r = 'today';
    route = r;
    document.querySelectorAll('.tab').forEach((b) => { if (b.dataset.route === r) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    $('#view').innerHTML = views[r]();
    $('#subline').textContent = todayLabel();
    if (location.hash.slice(1) !== r) history.replaceState(null, '', '#' + r);
  }
  const refresh = () => go(route);

  /* ---------- sheet ---------- */
  let lastFocus = null, sheetKind = null;
  function openSheet(title, html, kind) {
    if (!$('#sheet').classList.contains('open')) lastFocus = document.activeElement;
    sheetKind = kind || null;
    $('#sheet-title').textContent = title;
    $('#sheet-body').innerHTML = html;
    $('#scrim').classList.add('open'); $('#sheet').classList.add('open');
    setTimeout(() => $('#close-sheet').focus(), 50);
  }
  function closeSheet() {
    sheetKind = null;
    $('#scrim').classList.remove('open'); $('#sheet').classList.remove('open');
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
  }

  function openLog() {
    openSheet('What happened?', `
      <p style="margin:0;color:var(--muted);font-size:14px">Log it and get back to your day.</p>
      <div class="choices">
        <button class="choice ate" data-act="ate">
          ${ICON.food}
          <span><b>Ate</b>Meal, snack, drink</span>
        </button>
        <button class="choice moved" data-act="soon" data-what="Workouts">
          ${ICON.move}
          <span><b>Moved</b>Lift, cardio, both</span>
        </button>
      </div>
      <div class="minor">
        <button class="btn" data-act="water" data-close="1"><span class="dot bg-water"></span>Water ${sipLabel()}</button>
        <button class="btn" data-act="soon" data-what="Weigh-ins">Weigh-in</button>
      </div>`, 'log');
  }

  /* ---------- food picker ---------- */
  const BADGE = { best: 'Good pick', solid: 'Solid', aware: 'Plan around it' };
  const ate = { tab: 'recent', q: '', chain: null, added: [], shown: [] };

  function foodRow(f, i) {
    const sub = f.badge
      ? `<span class="badge ${esc(f.badge)}">${BADGE[f.badge] || ''}</span>${f.chain ? esc(f.chain) + ' · ' : ''}${esc(f.note || '')}`
      : esc(f.portion || f.chain || (f.src === 'mine' ? 'My Foods' : ''));
    return `<li><button class="frow" data-act="log-food" data-i="${i}">
      <span class="ebody"><b>${esc(f.name)}</b><small>${sub}</small></span>
      <span class="nums mono">${f.protein} g<br>${f.calories} cal</span>
      <span class="add" aria-hidden="true">${ICON.plus}</span>
    </button></li>`;
  }

  function foodListHtml() {
    const s = S();
    const q = ate.q.trim().toLowerCase();
    const fastFlat = () => FOODS.fast.flatMap((c) => c.items.map((it) => ({ ...it, chain: c.name, src: 'fast' })));
    let items = [], head = '', emptyMsg = '';
    if (q) {
      const pool = [
        ...s.foods.mine.map((f) => ({ ...f, src: 'mine' })),
        ...s.foods.recent.map((f) => ({ ...f, src: 'recent' })),
        ...FOODS.common.map((f) => ({ ...f, src: 'common' })),
        ...fastFlat()
      ];
      const seen = new Set();
      items = pool.filter((f) => {
        const hay = `${f.name} ${f.chain || ''}`.toLowerCase();
        const key = `${f.chain || ''}|${f.name}`.toLowerCase();
        if (!hay.includes(q) || seen.has(key)) return false;
        seen.add(key); return true;
      }).slice(0, 40);
      emptyMsg = `Nothing matches "${esc(ate.q.trim())}". Tap "Type it in" below to add it yourself.`;
    } else if (ate.tab === 'recent') {
      items = s.foods.recent.map((f) => ({ ...f, src: 'recent' }));
      emptyMsg = 'Foods you log show up here, so repeats are one tap.';
    } else if (ate.tab === 'mine') {
      items = s.foods.mine.map((f) => ({ ...f, src: 'mine' }));
      emptyMsg = 'Save foods you eat often. Tap "Type it in" and tick "Save to My Foods".';
    } else if (ate.tab === 'common') {
      items = FOODS.common.map((f) => ({ ...f, src: 'common' }));
    } else if (ate.tab === 'fast') {
      const chain = FOODS.fast.find((c) => c.key === ate.chain);
      if (!chain) {
        ate.shown = [];
        return `<p class="hint">Better picks at the places you already go.</p>
          <ul class="flist">${FOODS.fast.map((c) => `<li><button class="frow" data-act="chain" data-key="${esc(c.key)}">
            <span class="ebody"><b>${esc(c.name)}</b><small>${c.items.length} picks</small></span><span class="add flip" aria-hidden="true">${ICON.back}</span>
          </button></li>`).join('')}</ul>`;
      }
      head = `<button class="link-btn" data-act="chain" data-key="">${ICON.back}All places</button><h3 class="chain-h">${esc(chain.name)}</h3>`;
      items = chain.items.map((it) => ({ ...it, chain: chain.name, src: 'fast' }));
    }
    ate.shown = items;
    if (!items.length) return `${head}<p class="hint">${emptyMsg}</p>`;
    return `${head}<ul class="flist">${items.map(foodRow).join('')}</ul>`;
  }

  function addedBarHtml() {
    if (!ate.added.length) return '';
    const sum = ate.added.reduce((t, e) => ({ p: t.p + e.protein, c: t.c + e.calories }), { p: 0, c: 0 });
    return `<div class="added-bar"><span><b>${ate.added.length} logged</b> · ${sum.p} g · ${sum.c} cal</span><button class="btn primary" data-act="ate-done">Done</button></div>`;
  }

  function drawAte() {
    const tabs = [['recent', 'Recent'], ['mine', 'Mine'], ['common', 'Common'], ['fast', 'Fast food']];
    openSheet('What did you eat?', `
      <input type="search" class="search" id="food-q" placeholder="Search foods and restaurants" aria-label="Search foods" value="${esc(ate.q)}" autocomplete="off">
      <div class="toggle seg" role="group" aria-label="Food lists">${tabs.map(([k, l]) =>
        `<button data-act="ate-tab" data-tab="${k}" aria-pressed="${!ate.q && ate.tab === k}">${l}</button>`).join('')}</div>
      <div id="food-list">${foodListHtml()}</div>
      <button class="btn wide" data-act="custom-food">${ICON.plus}Type it in</button>
      <div id="added-bar">${addedBarHtml()}</div>`, 'ate');
    $('#food-q').addEventListener('input', (e) => {
      ate.q = e.target.value;
      $('#food-list').innerHTML = foodListHtml();
      document.querySelectorAll('[data-act="ate-tab"]').forEach((b) => b.setAttribute('aria-pressed', String(!ate.q && ate.tab === b.dataset.tab)));
    });
  }
  function openAte(tab) {
    ate.q = ''; ate.chain = null; ate.added = [];
    ate.tab = tab || (S().foods.recent.length ? 'recent' : 'common');
    drawAte();
  }

  function openCustom() {
    openSheet('Type it in', `
      <button class="link-btn" data-act="ate-back">${ICON.back}Back to foods</button>
      <label class="field"><span>What was it?</span><input class="txtin wide" id="cf-name" maxlength="80" placeholder="Chicken burrito bowl" value="${esc(ate.q.trim())}"></label>
      <div class="pair">
        <label class="field"><span>Protein (g)</span><input class="txtin wide" id="cf-protein" inputmode="numeric" pattern="[0-9]*" placeholder="0"></label>
        <label class="field"><span>Calories</span><input class="txtin wide" id="cf-cal" inputmode="numeric" pattern="[0-9]*" placeholder="0"></label>
      </div>
      <label class="check"><input type="checkbox" id="cf-save"> Save to My Foods</label>
      <button class="btn primary wide" data-act="custom-log">Log it</button>
      <p class="hint" style="margin-top:10px">Close enough is fine. If a number's off, remove it from Today and log it again.</p>`, 'custom');
    setTimeout(() => { const n = $('#cf-name'); if (n) n.focus(); }, 60);
  }
  function logCustom() {
    const name = $('#cf-name').value.trim() || 'Quick add';
    const protein = clampNum($('#cf-protein').value, 500), calories = clampNum($('#cf-cal').value, 5000);
    if (!protein && !calories) { toast('Add protein or calories first'); $('#cf-protein').focus(); return; }
    if ($('#cf-save').checked) {
      Store.update((st) => {
        st.foods.mine = [{ id: uid(), name: name.slice(0, 80), protein, calories }, ...st.foods.mine.filter((f) => f.name.toLowerCase() !== name.toLowerCase())];
      });
    }
    const entry = logFood({ name, protein, calories }, 'custom');
    ate.added.push(entry); ate.q = '';
    refresh(); drawAte();
    toast(`Logged ${entry.name}`, { label: 'Undo', fn: () => undoAdded(entry.id) });
  }
  function undoAdded(id) {
    removeEntry(id);
    ate.added = ate.added.filter((e) => e.id !== id);
    refresh();
    if (sheetKind === 'ate') $('#added-bar').innerHTML = addedBarHtml();
  }

  /* ---------- targets ---------- */
  const ACT = [['sedentary', 'Mostly sitting'], ['light', 'On my feet some'], ['moderate', 'On my feet most of the day'], ['active', 'Physical job or very active']];
  const LIFT = [['not_yet', 'Not really'], ['sometimes', 'Sometimes'], ['regular', '2+ days a week']];

  function openTargets() {
    const p = S().profile, st = p.stats || {}, kg = p.units.weight === 'kg';
    const w = (lb) => (lb ? (kg ? Math.round(lb / 2.20462) : Math.round(lb)) : '');
    const ft = st.heightIn ? Math.floor(st.heightIn / 12) : '', inch = st.heightIn ? Math.round(st.heightIn % 12) : '';
    const cm = st.heightIn ? Math.round(st.heightIn * 2.54) : '';
    const ml = p.units.volume === 'ml';
    const opt = (list, v) => list.map(([k, l]) => `<option value="${k}"${v === k ? ' selected' : ''}>${l}</option>`).join('');
    openSheet('Daily targets', `
      <p class="hint" style="margin-top:0">Answer a few questions and Footing works out protein, calories and water for you, with the same math Steady used. Your answers stay on this device.</p>
      <div class="pair">
        <label class="field"><span>Age</span><input class="txtin wide" id="ts-age" inputmode="numeric" value="${esc(st.age || '')}"></label>
        <label class="field"><span>Formula uses</span><select class="txtin wide" id="ts-sex"><option value="male"${st.sex === 'male' ? ' selected' : ''}>Male</option><option value="female"${st.sex === 'female' ? ' selected' : ''}>Female</option></select></label>
      </div>
      ${kg ? `<label class="field"><span>Height (cm)</span><input class="txtin wide" id="ts-cm" inputmode="numeric" value="${cm}"></label>`
        : `<div class="pair"><label class="field"><span>Height (ft)</span><input class="txtin wide" id="ts-ft" inputmode="numeric" value="${ft}"></label>
           <label class="field"><span>Height (in)</span><input class="txtin wide" id="ts-in" inputmode="numeric" value="${inch}"></label></div>`}
      <div class="pair">
        <label class="field"><span>Weight (${kg ? 'kg' : 'lb'})</span><input class="txtin wide" id="ts-w" inputmode="decimal" value="${w(st.weightLb)}"></label>
        <label class="field"><span>Goal weight <em>optional</em></span><input class="txtin wide" id="ts-goal" inputmode="decimal" value="${w(st.goalLb)}"></label>
      </div>
      <label class="field"><span>Day-to-day, not counting workouts</span><select class="txtin wide" id="ts-act">${opt(ACT, st.activity || 'sedentary')}</select></label>
      <label class="field"><span>Do you lift weights?</span><select class="txtin wide" id="ts-lift">${opt(LIFT, st.lifting || 'not_yet')}</select></label>
      <button class="btn wide" data-act="calc-targets">Work out my targets</button>
      <h3 class="label" style="margin:22px 0 4px">Your targets</h3>
      <p class="hint" style="margin:0 0 6px">Change any number by hand if you like yours better.</p>
      <div class="pair three">
        <label class="field"><span>Protein (g)</span><input class="txtin wide" id="tg-p" inputmode="numeric" value="${p.targets.protein}"></label>
        <label class="field"><span>Calories</span><input class="txtin wide" id="tg-c" inputmode="numeric" value="${p.targets.calories}"></label>
        <label class="field"><span>Water (${ml ? 'ml' : 'oz'})</span><input class="txtin wide" id="tg-w" inputmode="numeric" value="${ml ? Math.round(p.targets.water * OZ_ML / 10) * 10 : p.targets.water}"></label>
      </div>
      <button class="btn primary wide" data-act="save-targets">Save targets</button>
      <p class="hint" style="margin-top:10px">These are estimates for everyday use, not medical advice. If you have a health condition, check with your doctor.</p>`, 'targets');
  }
  function readStats() {
    const kg = S().profile.units.weight === 'kg';
    const n = (id) => { const el = $(id); const v = el ? parseFloat(el.value) : NaN; return Number.isFinite(v) && v > 0 ? v : 0; };
    const toLb = (v) => (kg ? v * 2.20462 : v);
    const heightIn = kg ? n('#ts-cm') / 2.54 : n('#ts-ft') * 12 + n('#ts-in');
    return { age: Math.round(n('#ts-age')), sex: $('#ts-sex').value, heightIn: Math.round(heightIn * 10) / 10, weightLb: Math.round(toLb(n('#ts-w')) * 10) / 10, goalLb: Math.round(toLb(n('#ts-goal')) * 10) / 10, activity: $('#ts-act').value, lifting: $('#ts-lift').value };
  }
  let statsUsed = null;
  function calcTargets() {
    const stats = readStats();
    const t = Targets.fromStats(stats);
    if (!t) { toast('Fill in age, height and weight first'); return; }
    statsUsed = stats;
    const ml = volUnit() === 'ml';
    $('#tg-p').value = t.protein; $('#tg-c').value = t.calories; $('#tg-w').value = ml ? Math.round(t.water * OZ_ML / 10) * 10 : t.water;
    toast(`${t.protein} g protein · ${t.calories} cal · ${showVol(t.water)} water`);
  }
  function saveTargets() {
    const ml = volUnit() === 'ml';
    const p = clampNum($('#tg-p').value, 500), c = clampNum($('#tg-c').value, 10000);
    const w = ml ? clampNum(clampNum($('#tg-w').value, 12000) / OZ_ML, 400) : clampNum($('#tg-w').value, 400);
    if (!p || !c || !w) { toast('Each target needs a number'); return; }
    const t = statsUsed ? Targets.fromStats(statsUsed) : null;
    const fromCalc = !!t && t.protein === p && t.calories === c && Math.abs(t.water - w) <= 1;
    Store.update((st) => {
      if (statsUsed) st.profile.stats = statsUsed;
      st.profile.targets = { protein: p, calories: c, water: w };
      st.profile.targetsSource = fromCalc ? 'stats' : 'manual';
    });
    statsUsed = null;
    closeSheet(); refresh(); toast('Targets saved');
  }

  /* ---------- settings ---------- */
  let installEvent = null;
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvent = e; });
  const isInstalled = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

  function toggle(key, value, options) {
    return `<div class="toggle" role="group">${options.map(([v, label]) =>
      `<button data-act="set" data-key="${key}" data-val="${v}" aria-pressed="${String(value) === String(v)}">${label}</button>`).join('')}</div>`;
  }

  function openSettings() {
    const s = S();
    const installRow = isInstalled() ? '' : `
      <div class="srow"><div class="lab">Install Footing<small>${installEvent ? 'Add it to your home screen or desktop' : 'iPhone: Share, then Add to Home Screen'}</small></div>
      ${installEvent ? '<button class="btn" data-act="install">Install</button>' : ''}</div>`;
    openSheet('Settings', `
      <div class="srow"><div class="lab">Your name<small>Shown in the greeting</small></div>
        <input class="txtin" id="set-name" value="${esc(s.profile.name)}" placeholder="optional" aria-label="Your name"></div>
      <div class="srow"><div class="lab">Look<small>Auto uses Sunrise by day and After Hours when your phone is in dark mode</small></div>${toggle('theme', s.settings.theme || 'auto', [['auto', 'Auto'], ['light', 'Day'], ['dark', 'Night']])}</div>
      <div class="srow"><div class="lab">Daily targets<small>${s.profile.targets.protein} g protein · ${s.profile.targets.calories} cal · ${showVol(s.profile.targets.water)} water</small></div>
        <button class="btn" data-act="targets">Edit</button></div>
      <div class="srow"><div class="lab">Weight</div>${toggle('weight', s.profile.units.weight, [['lb', 'lb'], ['kg', 'kg']])}</div>
      <div class="srow"><div class="lab">Distance</div>${toggle('distance', s.profile.units.distance, [['mi', 'mi'], ['km', 'km']])}</div>
      <div class="srow"><div class="lab">Water</div>${toggle('volume', s.profile.units.volume, [['oz', 'oz'], ['ml', 'ml']])}</div>
      ${installRow}
      <div class="srow"><div class="lab">Back up your data<small>Everything in one file</small></div><button class="btn" data-act="export">Export</button></div>
      <div class="srow"><div class="lab">Restore a backup</div><button class="btn" data-act="import">Import</button>
        <input type="file" id="import-file" accept="application/json" class="hide"></div>
      <div class="srow"><div class="lab">Bring over Moved or Steady<small>Coming in stage 7</small></div></div>
      <div class="srow" style="border:0"><div class="lab" style="color:var(--danger)">Clear everything<small>Deletes all Footing data on this device</small></div><button class="btn danger" data-act="wipe">Clear</button></div>
      <div class="about">
        <h3>About Footing</h3>
        Log what you ate, log what you moved, see your day, close the app. No account, no streaks, and your data stays on this device.
        <div style="margin-top:10px">Version ${esc(CFG.version)} · made by <a href="${esc(CFG.nobodyCreativeUrl)}" target="_blank" rel="noopener">${esc(CFG.nobodyCreativeLabel)}</a> · <a href="/privacy">Privacy</a></div>
      </div>`, 'settings');
    $('#set-name').addEventListener('change', (e) => { Store.update((st) => { st.profile.name = e.target.value.slice(0, 40); }); refresh(); });
    $('#import-file').addEventListener('change', importFile);
  }

  function exportData() {
    const blob = new Blob([Store.exportJSON()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `footing-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast('Backup saved');
  }
  function importFile(e) {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try { Store.importJSON(r.result); applyTheme(); closeSheet(); refresh(); toast('Backup restored'); }
      catch (_) { toast("That file isn't a Footing backup"); }
    };
    r.readAsText(f);
  }

  /* ---------- events ---------- */
  document.addEventListener('click', async (e) => {
    const tab = e.target.closest('.tab'); if (tab) return go(tab.dataset.route);
    const el = e.target.closest('[data-act]'); if (!el) return;
    const act = el.dataset.act;
    if (act === 'toast-act' && toastAction) { const a = toastAction; toastAction = null; $('#toast').classList.remove('show', 'has-act'); a.fn(); return; }
    if (act === 'soon') toast(`Coming in a later stage: ${el.dataset.what.toLowerCase()}`);
    if (act === 'ate') openAte();
    if (act === 'browse') openAte(el.dataset.tab);
    if (act === 'ate-tab') { ate.tab = el.dataset.tab; ate.chain = null; ate.q = ''; drawAte(); }
    if (act === 'chain') { ate.chain = el.dataset.key || null; $('#food-list').innerHTML = foodListHtml(); }
    if (act === 'log-food') {
      const f = ate.shown[Number(el.dataset.i)]; if (!f) return;
      const name = f.chain && !f.name.toLowerCase().includes(f.chain.toLowerCase()) ? `${f.chain} ${f.name}` : f.name;
      const entry = logFood({ name, protein: f.protein, calories: f.calories }, f.src);
      ate.added.push(entry);
      refresh();
      $('#added-bar').innerHTML = addedBarHtml();
      toast(`Logged ${entry.name}`, { label: 'Undo', fn: () => undoAdded(entry.id) });
    }
    if (act === 'ate-done') closeSheet();
    if (act === 'ate-back') drawAte();
    if (act === 'custom-food') openCustom();
    if (act === 'custom-log') logCustom();
    if (act === 'water') { if (el.dataset.close) closeSheet(); addWater(); }
    if (act === 'del-entry') {
      const undo = removeEntry(el.dataset.id);
      refresh();
      if (undo) toast('Removed', { label: 'Undo', fn: undo });
    }
    if (act === 'log-mine') {
      const f = S().foods.mine.find((m) => m.id === el.dataset.id); if (!f) return;
      const entry = logFood(f, 'mine'); refresh();
      toast(`Logged ${entry.name}`, { label: 'Undo', fn: () => { removeEntry(entry.id); refresh(); } });
    }
    if (act === 'del-mine') {
      let gone = null, at = -1;
      Store.update((st) => { at = st.foods.mine.findIndex((m) => m.id === el.dataset.id); if (at > -1) gone = st.foods.mine.splice(at, 1)[0]; });
      refresh();
      if (gone) toast(`Deleted ${gone.name}`, { label: 'Undo', fn: () => { Store.update((st) => { st.foods.mine.splice(at, 0, gone); }); refresh(); } });
    }
    if (act === 'targets') { statsUsed = null; openTargets(); }
    if (act === 'calc-targets') calcTargets();
    if (act === 'save-targets') saveTargets();
    if (act === 'set') {
      Store.update((st) => {
        if (el.dataset.key === 'theme') st.settings.theme = el.dataset.val;
        else st.profile.units[el.dataset.key] = el.dataset.val;
      });
      applyTheme(); refresh();
      openSettings();
    }
    if (act === 'export') exportData();
    if (act === 'import') $('#import-file').click();
    if (act === 'install' && installEvent) { installEvent.prompt(); await installEvent.userChoice; installEvent = null; openSettings(); }
    if (act === 'wipe' && confirm('Delete all Footing data on this device? Export a backup first if you want one.')) { Store.reset(); applyTheme(); closeSheet(); go('today'); toast('Cleared'); }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && $('#sheet').classList.contains('open')) closeSheet();
    if (e.key === 'Enter' && sheetKind === 'custom' && e.target.matches('input:not([type=checkbox])')) { e.preventDefault(); logCustom(); }
  });
  $('#open-log').addEventListener('click', openLog);
  $('#open-settings').addEventListener('click', openSettings);
  $('#close-sheet').addEventListener('click', closeSheet);
  $('#scrim').addEventListener('click', closeSheet);
  window.addEventListener('hashchange', () => go(location.hash.slice(1)));
  // A new day starts fresh: redraw when the app comes back to the front.
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !$('#sheet').classList.contains('open')) refresh(); });

  applyTheme();
  go(location.hash.slice(1) || 'today');
})();
