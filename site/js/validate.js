(function () {
  'use strict';
  var M = window.SuperbugModel;
  var btn = document.getElementById('run-validation');
  if (!btn || !M) return;
  var prog = document.getElementById('val-progress');
  var resBody = document.getElementById('val-results');
  var chkBody = document.getElementById('val-checks');
  var SEEDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  var KEYS = ['classic', 'ramp', 'cliff', 'combo', 'costly'];

  function median(arr) {
    var s = arr.filter(function (x) { return typeof x === 'number'; }).sort(function (a, b) { return a - b; });
    if (!s.length) return null;
    var m = s.length >> 1;
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  }
  function cell(tr, text, cls) {
    var td = document.createElement('td'); td.textContent = text; if (cls) td.className = cls; tr.appendChild(td);
  }
  function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); }
  function fold(v) { return Math.round(v).toLocaleString('en-US') + '\u00d7'; }

  function runAll(done) {
    var jobs = [];
    KEYS.forEach(function (k) { SEEDS.forEach(function (s) { jobs.push([k, s]); }); });
    var out = {}; KEYS.forEach(function (k) { out[k] = []; });
    var idx = 0;
    function next() {
      var t0 = performance.now();
      while (idx < jobs.length && performance.now() - t0 < 30) {
        var k = jobs[idx][0], p = M.PRESETS[k];
        var sim = M.createSim({ steps: p.steps, combo: p.combo, logMu: p.logMu, cost: p.cost, seed: jobs[idx][1] });
        while (!sim.isDone()) sim.tick();
        out[k].push(sim.stats());
        idx++;
      }
      prog.value = idx / jobs.length;
      if (idx < jobs.length) setTimeout(next, 0); else done(out);
    }
    next();
  }

  btn.addEventListener('click', function () {
    btn.disabled = true; btn.textContent = 'Running...';
    prog.hidden = false; prog.value = 0;
    runAll(function (out) {
      clear(resBody); clear(chkBody);
      var summary = {};
      KEYS.forEach(function (k) {
        var runs = out[k];
        var reached = runs.filter(function (s) { return s.centerTick !== null; });
        var medT = median(runs.map(function (s) { return s.centerTick; }));
        var medR = median(runs.map(function (s) { return M.PRESETS[k].combo ? Math.min(s.maxResA, s.maxResB) : s.maxResA; }));
        summary[k] = { reached: reached.length, n: runs.length, medT: medT, medR: medR };
        var tr = document.createElement('tr');
        cell(tr, M.PRESETS[k].label);
        cell(tr, reached.length + ' / ' + runs.length);
        cell(tr, medT === null ? 'never (blocked)' : Math.round(medT).toLocaleString('en-US') + ' steps');
        cell(tr, fold(medR) + (M.PRESETS[k].combo ? ' (both drugs)' : ''));
        resBody.appendChild(tr);
      });

      var checks = [
        ['Bacteria evolve stepwise resistance and colonise the 3,000\u00d7 band on a classic plate (Baym et al. 2016 [1])',
          summary.classic.reached + '/10 runs reached the centre; median top resistance ' + fold(summary.classic.medR),
          summary.classic.reached >= 8 && summary.classic.medR > 3000],
        ['Without intermediate steps, resistance to a high dose is far slower to emerge (Hermsen et al. 2012 [2]; Zhang et al. 2011 [3])',
          summary.cliff.reached + '/10 runs crossed the jump from 0 to 3,000\u00d7',
          summary.cliff.reached < summary.classic.reached],
        ['Finer concentration gradients speed up resistance evolution (Hermsen et al. 2012 [2])',
          'Median time: gentle ramp ' + (summary.ramp.medT === null ? 'never' : Math.round(summary.ramp.medT)) + ' vs classic ' + (summary.classic.medT === null ? 'never' : Math.round(summary.classic.medT)) + ' steps',
          summary.ramp.medT !== null && summary.classic.medT !== null && summary.ramp.medT < summary.classic.medT],
        ['A higher fitness cost slows the spread of resistant lineages (Andersson & Hughes 2010 [4])',
          'Median time: costly ' + (summary.costly.medT === null ? 'never' : Math.round(summary.costly.medT)) + ' vs classic ' + (summary.classic.medT === null ? 'never' : Math.round(summary.classic.medT)) + ' steps',
          summary.classic.medT !== null && (summary.costly.medT === null || summary.costly.medT > summary.classic.medT)],
        ['Needing to resist two unrelated drugs delays resistance (Tyers & Wright 2019 [7])',
          summary.combo.reached + '/10 combination runs reached the centre vs ' + summary.classic.reached + '/10 single-drug runs',
          summary.combo.reached < summary.classic.reached]
      ];
      checks.forEach(function (c) {
        var tr = document.createElement('tr');
        cell(tr, c[0]); cell(tr, c[1]); cell(tr, c[2] ? 'Yes' : 'No', c[2] ? 'pass' : 'fail');
        chkBody.appendChild(tr);
      });
      document.getElementById('val-results-wrap').hidden = false;
      document.getElementById('val-checks-wrap').hidden = false;
      prog.hidden = true;
      btn.disabled = false; btn.textContent = 'Run validation again';
    });
  });
})();
