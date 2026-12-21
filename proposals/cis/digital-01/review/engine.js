/* Framework-free, browser or Node. Input arrays use stable IDs, not visible labels. */
function createQuestionnaire(spec, curvature = 24) {
  if (!Number.isFinite(curvature) || curvature <= 0) throw Error('Expected positive log curvature');
  const todo = new Map(), ordered = [];
  for (const q of spec) {
    if (typeof q.id !== 'string' || !q.id || todo.has(q.id)) throw Error('Missing or duplicate question ID: ' + q.id);
    if (q.options && new Set(q.options).size !== q.options.length) throw Error('Duplicate option: ' + q.id);
    todo.set(q.id, q);
  }
  for (const q of todo.values()) for (const id of q.after || []) {
    if (!todo.has(id)) throw Error('Missing prerequisite: ' + id);
  }
  while (todo.size) {
    const next = Array.from(todo.values()).find(q => (q.after || []).every(id => !todo.has(id)));
    if (!next) throw Error('Cyclic question dependencies: ' + Array.from(todo.keys()).join(', '));
    ordered.push(next);
    todo.delete(next.id);
  }

  function evaluate(raw = {}) {
    const answers = Object.create(null), options = Object.create(null);
    const visible = [], skipped = [], removed = [];
    for (const q of ordered) {
      const has = (id, ...values) => {
        if (!(q.after || []).includes(id)) throw Error(q.id + ' must declare dependency on ' + id);
        const a = answers[id] || [];
        return values.length ? values.some(v => a.includes(v)) : a.length > 0;
      };
      if (q.skip && q.skip(has)) { skipped.push(q.id); continue; }
      const possible = q.options && q.options.filter(value => !(q.omit && q.omit(value, has)));
      if (possible && !possible.length) { skipped.push(q.id); continue; }
      if (possible) {
        options[q.id] = possible;
        for (const v of q.options) if (!possible.includes(v)) removed.push({id:q.id, value:v});
      }
      visible.push(q.id);
      const input = Object.prototype.hasOwnProperty.call(raw, q.id) ? raw[q.id] : undefined;
      const values = Array.isArray(input) ? input : [input];
      answers[q.id] = Array.from(new Set(values.filter(v =>
        v != null && (typeof v !== 'string' || v.trim() !== '') && (!possible || possible.includes(v)))));
    }
    const n = visible.length, answered = visible.filter(id => answers[id].length);
    const f = i => Math.log1p(curvature * i / n) / Math.log1p(curvature);
    // Each visible question owns one log increment even if people answer out of order.
    const weight = visible.reduce((sum, id, i) =>
      sum + (answers[id].length ? f(i + 1) - f(i) : 0), 0);
    const percent = n === 0 ? 0 : answered.length === n ? 100 : Math.min(99, Math.round(weight * 100));
    return {visible, skipped, removed, answers, options, answered, percent};
  }
  return evaluate;
}

function paintQuestionnaireProgress(state, root = document) {
  const get = name => root.querySelector('[data-q-' + name + ']');
  const percent = String(state.percent);
  const bar = get('meter');
  bar.setAttribute('aria-valuenow', percent);
  bar.setAttribute('aria-valuetext', percent + '%');
  get('fill').setAttribute('width', percent + '%');
  get('percent').textContent = percent + '%';
  const parts = [];
  if (state.skipped.length) parts.push('省下 ' + state.skipped.length + ' 題');
  if (state.removed.length) parts.push('少看 ' + state.removed.length + ' 個選項');
  const label = parts.join(' · ') || '依回答自動精簡';
  if (get('savings').textContent !== label) get('savings').textContent = label;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {createQuestionnaire, paintQuestionnaireProgress};
}
