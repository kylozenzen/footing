/* Footing app shell: routing, sheets, settings, about.
   Stage 1 draws the frame; logging, workouts and plans arrive in later stages. */
(function () {
  const $ = (s) => document.querySelector(s);
  const S = () => Store.get();
  const CFG = window.FOOTING_CONFIG;
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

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
  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2200);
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

  /* ---------- views ---------- */
  const views = {
    today() {
      const t = S().profile.targets;
      const food = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3v8a2 2 0 0 0 2 2v8M11 3v8M3 3v8a2 2 0 0 0 2 2M17 3c-2 2-2 6 0 9v9"/></svg>';
      const move = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 7v10M3 9v6M18 7v10M21 9v6M6 12h12"/></svg>';
      return `
        <h1 class="screen">${greeting()}</h1>
        <section class="rails" aria-label="Today at a glance" style="margin-top:12px">
          <div class="rail food">
            <div class="rail-h">Food${food}</div>
            <div class="big">0<small> g</small></div>
            <div class="sub">of ${t.protein} g protein</div>
            <div class="bar"><span style="width:0%"></span></div>
            <div class="line">0 / ${t.calories} cal</div>
            <div class="line">0 / ${t.water} oz water</div>
          </div>
          <div class="rail move">
            <div class="rail-h">Moved${move}</div>
            <div class="big">0<small> min</small></div>
            <div class="sub">nothing yet</div>
            <div class="bar"><span style="width:0%"></span></div>
            <div class="line">No plan for today</div>
          </div>
        </section>
        <div class="empty"><b>A blank day.</b>Tap the plus to log what you ate or how you moved. That's the whole job.</div>`;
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
      return `<h1 class="screen">Library</h1>
        <p class="subline" style="margin:0 4px">Exercises, templates, foods and guides.</p>
        <div class="empty"><b>Shelves going up.</b>Foods come in stage 2, exercises in stage 3.</div>`;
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

  /* ---------- sheet ---------- */
  let lastFocus = null;
  function openSheet(title, html) {
    lastFocus = document.activeElement;
    $('#sheet-title').textContent = title;
    $('#sheet-body').innerHTML = html;
    $('#scrim').classList.add('open'); $('#sheet').classList.add('open');
    setTimeout(() => $('#close-sheet').focus(), 50);
  }
  function closeSheet() {
    $('#scrim').classList.remove('open'); $('#sheet').classList.remove('open');
    if (lastFocus) lastFocus.focus();
  }

  function openLog() {
    openSheet('What happened?', `
      <p style="margin:0;color:var(--muted);font-size:14px">Log it and get back to your day.</p>
      <div class="choices">
        <button class="choice ate" data-act="soon" data-what="Food logging">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3v8a2 2 0 0 0 2 2v8M11 3v8M3 3v8a2 2 0 0 0 2 2M17 3c-2 2-2 6 0 9v9"/></svg>
          <span><b>Ate</b>Meal, snack, drink</span>
        </button>
        <button class="choice moved" data-act="soon" data-what="Workouts">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 7v10M3 9v6M18 7v10M21 9v6M6 12h12"/></svg>
          <span><b>Moved</b>Lift, cardio, both</span>
        </button>
      </div>
      <div class="minor">
        <button class="btn" data-act="soon" data-what="Water"><span class="dot bg-water"></span>Water</button>
        <button class="btn" data-act="soon" data-what="Weigh-ins">Weigh-in</button>
      </div>`);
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
      <div class="srow"><div class="lab">Weight</div>${toggle('weight', s.profile.units.weight, [['lb', 'lb'], ['kg', 'kg']])}</div>
      <div class="srow"><div class="lab">Distance</div>${toggle('distance', s.profile.units.distance, [['mi', 'mi'], ['km', 'km']])}</div>
      <div class="srow"><div class="lab">Water</div>${toggle('volume', s.profile.units.volume, [['oz', 'oz'], ['ml', 'ml']])}</div>
      <div class="srow"><div class="lab">Daily targets<small>Worked out from your stats in stage 2</small></div>
        <span class="mono" style="font-size:13px;color:var(--muted)">${s.profile.targets.protein} g · ${s.profile.targets.calories} cal</span></div>
      ${installRow}
      <div class="srow"><div class="lab">Back up your data<small>Everything in one file</small></div><button class="btn" data-act="export">Export</button></div>
      <div class="srow"><div class="lab">Restore a backup</div><button class="btn" data-act="import">Import</button>
        <input type="file" id="import-file" accept="application/json" class="hide"></div>
      <div class="srow"><div class="lab">Bring over Moved or Steady<small>Coming in stage 7</small></div></div>
      <div class="srow" style="border:0"><div class="lab" style="color:#FF9B8A">Clear everything<small>Deletes all Footing data on this device</small></div><button class="btn danger" data-act="wipe">Clear</button></div>
      <div class="about">
        <h3>About Footing</h3>
        Log what you ate, log what you moved, see your day, close the app. No account, no streaks, and your data stays on this device.
        <div style="margin-top:10px">Version ${esc(CFG.version)} · made by <a href="${esc(CFG.nobodyCreativeUrl)}" target="_blank" rel="noopener">${esc(CFG.nobodyCreativeLabel)}</a> · <a href="/privacy">Privacy</a></div>
      </div>`);
    $('#set-name').addEventListener('change', (e) => { Store.update((st) => { st.profile.name = e.target.value.slice(0, 40); }); go(route); });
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
      try { Store.importJSON(r.result); applyTheme(); closeSheet(); go(route); toast('Backup restored'); }
      catch (_) { toast("That file isn't a Footing backup"); }
    };
    r.readAsText(f);
  }

  /* ---------- events ---------- */
  document.addEventListener('click', async (e) => {
    const tab = e.target.closest('.tab'); if (tab) return go(tab.dataset.route);
    const el = e.target.closest('[data-act]'); if (!el) return;
    const act = el.dataset.act;
    if (act === 'soon') toast(`Coming in a later stage: ${el.dataset.what.toLowerCase()}`);
    if (act === 'set') {
      Store.update((st) => {
        if (el.dataset.key === 'theme') st.settings.theme = el.dataset.val;
        else st.profile.units[el.dataset.key] = el.dataset.val;
      });
      applyTheme();
      openSettings();
    }
    if (act === 'export') exportData();
    if (act === 'import') $('#import-file').click();
    if (act === 'install' && installEvent) { installEvent.prompt(); await installEvent.userChoice; installEvent = null; openSettings(); }
    if (act === 'wipe' && confirm('Delete all Footing data on this device? Export a backup first if you want one.')) { Store.reset(); applyTheme(); closeSheet(); go('today'); toast('Cleared'); }
  });
  $('#open-log').addEventListener('click', openLog);
  $('#open-settings').addEventListener('click', openSettings);
  $('#close-sheet').addEventListener('click', closeSheet);
  $('#scrim').addEventListener('click', closeSheet);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('#sheet').classList.contains('open')) closeSheet(); });
  window.addEventListener('hashchange', () => go(location.hash.slice(1)));

  applyTheme();
  go(location.hash.slice(1) || 'today');
})();
