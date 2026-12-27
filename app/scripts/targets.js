/* Footing daily targets, carried over from Steady's math.
   Calories: Mifflin-St Jeor BMR x day-to-day activity, then a small deficit or surplus toward a goal weight.
   Protein: grams per kg of body weight by how often you lift (a reference weight is used above BMI 30).
   Water: half your body weight in ounces. Stats are stored in lb and inches. */
(function () {
  const num = (v) => { const n = parseFloat(v); return Number.isFinite(n) && n > 0 ? n : 0; };

  function bmr({ weightLb, heightIn, age, sex }) {
    const w = num(weightLb), h = num(heightIn), a = num(age);
    if (!w || !h || !a) return 0;
    const kg = w * 0.453592, cm = h * 2.54;
    const base = 10 * kg + 6.25 * cm - 5 * a + (sex === 'male' ? 5 : -161);
    return Math.max(0, Math.round(base));
  }

  const ACTIVITY = { sedentary: 1.2, light: 1.375, moderate: 1.55, active: 1.725 };

  function calories(stats) {
    const tdee = Math.round(bmr(stats) * (ACTIVITY[stats.activity] || 1.2));
    const cur = num(stats.weightLb), goal = num(stats.goalLb);
    if (!goal || Math.round(goal) === Math.round(cur)) return tdee;
    if (goal < cur) return tdee - Math.min(Math.round(tdee * 0.15), 750);
    return tdee + Math.min(Math.round(tdee * 0.10), 500);
  }

  function protein(stats) {
    const w = num(stats.weightLb), h = num(stats.heightIn);
    if (!w || !h) return 0;
    const kg = w / 2.20462, m = h * 0.0254;
    const bmi = kg / (m * m);
    const goal = num(stats.goalLb);
    const losing = goal > 0 && goal < w;
    const f = { not_yet: [0.8, 1.0], sometimes: [1.2, 1.6], regular: losing ? [1.6, 2.0] : [1.4, 1.8] }[stats.lifting] || [0.8, 1.0];
    const refKg = bmi >= 30 ? 25 * m * m : kg;
    return Math.round((Math.round(refKg * f[0]) + Math.round(refKg * f[1])) / 2);
  }

  function fromStats(stats) {
    const c = calories(stats), p = protein(stats), water = Math.round(num(stats.weightLb) / 2);
    if (!c || !p) return null;
    return { calories: c, protein: p, water };
  }

  window.Targets = { bmr, calories, protein, fromStats };
})();
