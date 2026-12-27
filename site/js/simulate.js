(function () {
  'use strict';
  var M = window.SuperbugModel, R = window.SuperbugRender, Ch = window.SuperbugChart;
  var $ = function (id) { return document.getElementById(id); };
  var el = {
    preset: $('preset'), blurb: $('preset-blurb'), steps: $('steps'), stepsOut: $('steps-out'),
    mu: $('mu'), muOut: $('mu-out'), cost: $('cost'), costOut: $('cost-out'), combo: $('combo'),
    seed: $('seed'), newSeed: $('new-seed'), hyp: $('hypothesis'), run: $('run'), step: $('step'),
    reset: $('reset'), speed: $('speed'), speedOut: $('speed-out'), colour: $('colour'),
    plate: $('plate'), chart: $('chart'), labels: $('band-labels'), outcome: $('outcome'),
    save: $('save'), saveHint: $('save-hint'), saveStatus: $('save-status'),
    legendRes: $('legend-res'), legendLin: $('legend-lin'), keyB: $('key-resB'), resBWrap: $('r-resB-wrap')
  };
  var sim = null, draw = null, running = false, lastChart = 0, saved = false;

  function clampNum(v, lo, hi, dflt) {
    var n = Number(v);
    if (!Number.isFinite(n)) return dflt;
    return Math.min(hi, Math.max(lo, n));
  }

  function params() {
    return {
      steps: clampNum(el.steps.value, 1, 8, 4) | 0,
      logMu: clampNum(el.mu.value, -4, -2, -3),
      cost: clampNum(el.cost.value, 0, 0.3, 0.08),
      combo: el.combo.checked,
      seed: clampNum(el.seed.value, 1, 999999, 2026) | 0
    };
  }

  function scenarioLabel() {
    var key = el.preset.value;
    return key === 'custom' ? 'Custom' : M.PRESETS[key].label;
  }

  function syncOutputs() {
    el.stepsOut.textContent = el.steps.value;
    el.muOut.textContent = (Math.pow(10, Number(el.mu.value))).toExponential(1);
    el.costOut.textContent = Number(el.cost.value).toFixed(2);
    el.speedOut.textContent = el.speed.value;
    var key = el.preset.value;
    el.blurb.textContent = key === 'custom' ? 'Your own combination of settings.' : M.PRESETS[key].blurb;
  }

  function applyPreset(key) {
    var p = M.PRESETS[key];
    if (!p) return;
    el.steps.value = p.steps; el.mu.value = p.logMu; el.cost.value = p.cost; el.combo.checked = p.combo;
  }

  function matchPreset() {
    var cur = params();
    var keys = Object.keys(M.PRESETS);
    for (var i = 0; i < keys.length; i++) {
      var p = M.PRESETS[keys[i]];
      if (p.steps === cur.steps && p.logMu === cur.logMu && Math.abs(p.cost - cur.cost) < 1e-9 && p.combo === cur.combo) return keys[i];
    }
    return 'custom';
  }

  function buildLabels() {
    while (el.labels.firstChild) el.labels.removeChild(el.labels.firstChild);
    var bands = sim.bands;
    var order = bands.map(function (_, i) { return i; }).concat(bands.map(function (_, i) { return bands.length - 1 - i; }));
    order.forEach(function (bi) {
      var d = document.createElement('div');
      d.textContent = bands[bi] === 0 ? '0' : bands[bi].toLocaleString('en-US') + '\u00d7';
      if (bi === bands.length - 1) d.className = 'hot';
      el.labels.appendChild(d);
    });
  }

  function newSim() {
    stop();
    var p = params();
    sim = M.createSim(p);
    draw = R.createRenderer(el.plate, sim);
    saved = false;
    buildLabels();
    el.outcome.textContent = '';
    el.outcome.className = 'outcome';
    el.resBWrap.hidden = !p.combo; el.keyB.hidden = !p.combo;
    el.saveStatus.textContent = '';
    render(true);
  }

  function render(force) {
    draw(el.colour.value);
    var s = sim.stats();
    $('r-time').textContent = s.tick.toLocaleString('en-US');
    $('r-progress').textContent = Math.round(s.progress * 100) + '%';
    $('r-resA').textContent = R.formatFold(s.maxResA);
    $('r-resB').textContent = R.formatFold(s.maxResB);
    $('r-lineages').textContent = s.lineages.toLocaleString('en-US');
    var hb = sim.bands[s.highestBand];
    $('r-band').textContent = hb === 0 ? '0 (drug-free)' : hb.toLocaleString('en-US') + '\u00d7';
    var now = performance.now();
    if (force || now - lastChart > 250) { Ch.drawChart(el.chart, sim.history, { combo: sim.combo }); lastChart = now; }
    if (s.done) showOutcome(s);
    updateSave();
  }

  function showOutcome(s) {
    if (el.outcome.textContent) return;
    if (s.outcome === 'reached-centre') {
      el.outcome.className = 'outcome notice error';
      el.outcome.textContent = 'Resistance won. A lineage reached the ' + sim.bands[sim.bands.length - 1].toLocaleString('en-US') +
        '\u00d7 band at model time ' + s.centerTick.toLocaleString('en-US') + ', with up to ' + R.formatFold(s.maxResA) + ' resistance' +
        (sim.combo ? ' to drug A and ' + R.formatFold(s.maxResB) + ' to drug B.' : '.');
    } else {
      el.outcome.className = 'outcome notice ok';
      var hb = sim.bands[s.highestBand];
      el.outcome.textContent = 'Treatment held. After ' + s.tick.toLocaleString('en-US') + ' time steps no lineage got past the ' +
        (hb === 0 ? 'drug-free zone' : hb.toLocaleString('en-US') + '\u00d7 band') + '.';
    }
    stop();
  }

  function loop() {
    if (!running) return;
    var n = clampNum(el.speed.value, 1, 40, 15) | 0;
    for (var k = 0; k < n && !sim.isDone(); k++) sim.tick();
    render(false);
    if (sim.isDone()) { render(true); stop(); return; }
    requestAnimationFrame(loop);
  }

  function start() {
    if (sim.isDone()) return;
    running = true; el.run.textContent = 'Pause';
    requestAnimationFrame(loop);
  }
  function stop() { running = false; el.run.textContent = sim && sim.isDone() ? 'Done' : 'Run'; }

  function updateSave() {
    var signedIn = window.SuperbugAuth && window.SuperbugAuth.isSignedIn();
    var s = sim.stats();
    el.saveHint.textContent = !signedIn ? 'Sign in to save runs to your lab notebook.'
      : (s.tick === 0 ? 'Run the experiment first.' : (saved ? 'Saved. Reset to run another.' : 'Saves the settings, your hypothesis and the results.'));
    el.save.disabled = !signedIn || s.tick === 0 || saved;
  }

  async function saveRun() {
    var s = sim.stats();
    el.save.disabled = true;
    el.saveStatus.textContent = 'Saving...';
    try {
      await window.SuperbugAuth.saveExperiment({
        name: scenarioLabel(),
        note: el.hyp.value.slice(0, 280),
        params: Object.assign({ bands: sim.bands }, sim.params),
        results: {
          outcome: s.outcome, tick: s.tick, centerTick: s.centerTick,
          maxResA: Number(s.maxResA.toPrecision(4)), maxResB: Number(s.maxResB.toPrecision(4)),
          lineages: s.lineages, highestBand: s.highestBand, bandEntry: s.bandEntry,
          progress: Number(s.progress.toFixed(3))
        }
      });
      saved = true;
      el.saveStatus.textContent = 'Saved to your lab notebook.';
    } catch (e) {
      el.saveStatus.textContent = 'Could not save: ' + (e && e.message ? e.message : 'unknown error');
    }
    updateSave();
  }

  function readQuery() {
    var q = new URLSearchParams(location.search);
    if (!q.has('steps')) return false;
    el.steps.value = clampNum(q.get('steps'), 1, 8, 4) | 0;
    el.mu.value = clampNum(q.get('mu'), -4, -2, -3);
    el.cost.value = clampNum(q.get('cost'), 0, 0.3, 0.08);
    el.combo.checked = q.get('combo') === '1';
    el.seed.value = clampNum(q.get('seed'), 1, 999999, 2026) | 0;
    return true;
  }

  // Events
  el.preset.addEventListener('change', function () {
    if (el.preset.value !== 'custom') applyPreset(el.preset.value);
    syncOutputs(); newSim();
  });
  [el.steps, el.mu, el.cost].forEach(function (inp) {
    inp.addEventListener('input', function () { el.preset.value = matchPreset(); syncOutputs(); });
    inp.addEventListener('change', newSim);
  });
  el.combo.addEventListener('change', function () { el.preset.value = matchPreset(); syncOutputs(); newSim(); });
  el.seed.addEventListener('change', newSim);
  el.newSeed.addEventListener('click', function () {
    var a = new Uint32Array(1); crypto.getRandomValues(a);
    el.seed.value = (a[0] % 999999) + 1; newSim();
  });
  el.speed.addEventListener('input', syncOutputs);
  el.colour.addEventListener('change', function () {
    var lin = el.colour.value === 'lineage';
    el.legendRes.hidden = lin; el.legendLin.hidden = !lin; render(true);
  });
  el.run.addEventListener('click', function () { if (running) stop(); else start(); });
  el.step.addEventListener('click', function () { stop(); for (var k = 0; k < 10; k++) sim.tick(); render(true); });
  el.reset.addEventListener('click', newSim);
  el.save.addEventListener('click', saveRun);
  document.getElementById('settings').addEventListener('submit', function (e) { e.preventDefault(); });
  window.addEventListener('resize', function () { Ch.drawChart(el.chart, sim.history, { combo: sim.combo }); });
  document.addEventListener('superbug:auth', updateSave);

  if (readQuery()) el.preset.value = matchPreset(); else applyPreset('classic');
  syncOutputs();
  newSim();
})();
