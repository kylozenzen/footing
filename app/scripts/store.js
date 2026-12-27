/* Footing store: one versioned record in localStorage.
   Everything the app knows lives here, so one export is a full backup. */
(function () {
  const KEY = 'footing_v1';
  const SCHEMA = 1;

  const DEFAULTS = () => ({
    schema: SCHEMA,
    createdAt: new Date().toISOString(),
    profile: { name: '', units: { weight: 'lb', distance: 'mi', volume: 'oz' }, stats: null, targets: { protein: 150, calories: 2200, water: 100 } },
    entries: [],     // { id, ts, kind: 'food'|'move'|'water'|'weight', ... }  (stage 2+)
    sessions: [],    // workout sessions in Moved's shape                    (stage 3)
    foods: { mine: [], recent: [] },                                         // (stage 2)
    plans: {},       // { 'YYYY-MM-DD' (week start, Monday): { days: [...] } } (stage 5)
    settings: { theme: 'auto', restTimer: false, restSeconds: 90, onboardingSeen: false }
  });

  // Upgrades older saved records to the current schema. Add a step per schema bump.
  function migrate(data) {
    const base = DEFAULTS();
    if (!data || typeof data !== 'object') return base;
    const merged = {
      ...base, ...data,
      profile: { ...base.profile, ...(data.profile || {}), units: { ...base.profile.units, ...((data.profile || {}).units || {}) }, targets: { ...base.profile.targets, ...((data.profile || {}).targets || {}) } },
      foods: { ...base.foods, ...(data.foods || {}) },
      settings: { ...base.settings, ...(data.settings || {}) }
    };
    merged.schema = SCHEMA;
    return merged;
  }

  function load() {
    try { return migrate(JSON.parse(localStorage.getItem(KEY))); }
    catch (_) { return DEFAULTS(); }
  }

  let state = load();

  window.Store = {
    get: () => state,
    save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (_) {} },
    update(fn) { fn(state); this.save(); },
    exportJSON() { return JSON.stringify({ app: 'footing', exportedAt: new Date().toISOString(), data: state }, null, 2); },
    importJSON(text) {
      const parsed = JSON.parse(text);
      if (!parsed || parsed.app !== 'footing' || !parsed.data) throw new Error('Not a Footing backup');
      state = migrate(parsed.data);
      this.save();
    },
    reset() { state = DEFAULTS(); state.settings.onboardingSeen = true; this.save(); }
  };
})();
