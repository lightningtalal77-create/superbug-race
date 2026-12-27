(function () {
  'use strict';
  var canvas = document.getElementById('hero-plate');
  if (!canvas || !window.SuperbugModel) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var seed = 7;
  var sim, draw;

  function start() {
    var p = window.SuperbugModel.PRESETS.classic;
    sim = window.SuperbugModel.createSim({ steps: p.steps, combo: p.combo, logMu: p.logMu, cost: p.cost, seed: seed++ });
    draw = window.SuperbugRender.createRenderer(canvas, sim);
  }

  start();
  if (reduce) {
    while (!sim.isDone()) sim.tick();
    draw('resistance');
    return;
  }
  var pauseUntil = 0, restart = false;
  function frame(now) {
    if (now >= pauseUntil) {
      if (restart) { restart = false; start(); }
      else if (sim.isDone()) { pauseUntil = now + 2500; restart = true; }
      else { for (var k = 0; k < 4; k++) sim.tick(); }
    }
    draw('resistance');
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
