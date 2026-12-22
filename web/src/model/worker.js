// The model runs in a worker so dragging a slider never stalls the page. A batch from an older run is dropped as soon as a newer run arrives.
// It yields between jobs through a MessageChannel (setTimeout clamps to 4 ms once nested, about 200 ms over 53 regions),
// and it reports how long a batch took inside the worker, so the page can choose between live and on-release updates.
import { Evaluator } from './evaluator.js';
import { withBuild } from './build-id.js';
let ev = null, regions = null, latestGen = 0;
const ch = new MessageChannel(); const waiting = [];
ch.port1.onmessage = () => waiting.shift()?.();
const yieldNow = () => new Promise(r => { waiting.push(r); ch.port2.postMessage(0); });
self.onmessage = async e => {
  const m = e.data;
  try {
    if (m.type === 'init') {
      const [model, reg] = await Promise.all(['model.json', 'regions.json'].map(f => fetch(withBuild(`${m.base}data/${m.release}/${f}`)).then(r => { if (!r.ok) throw new Error(`${f}: ${r.status}`); return r.json(); })));
      ev = new Evaluator(model); regions = reg.regions;
      self.postMessage({ type: 'ready' });
    } else if (m.type === 'evaluate') {
      latestGen = Math.max(latestGen, m.gen || 0);
      const results = []; const t0 = performance.now(); let busy = 0;
      for (const j of m.jobs) {
        await yieldNow();
        if ((m.gen || 0) < latestGen) { self.postMessage({ type: 'result', id: m.id, stale: true }); return; }
        const t = performance.now(); results.push(ev.evaluate(regions[j.zone], j.inputs)); busy += performance.now() - t;
      }
      self.postMessage({ type: 'result', id: m.id, results, ms: performance.now() - t0, busy });
    }
  } catch (err) { self.postMessage({ type: 'error', id: m.id, message: String(err && err.message || err) }); }
};
