/* Drawing helpers shared by the home page and the simulator. */
(function () {
  'use strict';

  // Resistance colour ramp, stops at log10(MIC fold) = 0,1,2,3,4
  var STOPS = [[40, 200, 170], [120, 220, 90], [250, 210, 60], [250, 120, 50], [240, 60, 140]];

  function resColour(logv, out) {
    var v = Math.max(0, Math.min(4, logv));
    var i = Math.min(3, Math.floor(v));
    var f = v - i;
    var a = STOPS[i], b = STOPS[i + 1];
    out[0] = a[0] + (b[0] - a[0]) * f;
    out[1] = a[1] + (b[1] - a[1]) * f;
    out[2] = a[2] + (b[2] - a[2]) * f;
  }

  var lineageCache = new Map();
  function lineageColour(id, out) {
    var c = lineageCache.get(id);
    if (!c) {
      var h = ((id * 137.508) % 360) / 360, s = 0.75, l = id === 0 ? 0.45 : 0.6;
      var q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
      var f = function (t) {
        if (t < 0) t += 1; if (t > 1) t -= 1;
        if (t < 1 / 6) return p + (q - p) * 6 * t;
        if (t < 1 / 2) return q;
        if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
        return p;
      };
      c = [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255];
      if (id === 0) c = [70, 90, 110];
      lineageCache.set(id, c);
    }
    out[0] = c[0]; out[1] = c[1]; out[2] = c[2];
  }

  function createRenderer(canvas, sim) {
    var ctx = canvas.getContext('2d');
    canvas.width = sim.W; canvas.height = sim.H;
    var img = ctx.createImageData(sim.W, sim.H);
    var nb = sim.bands.length;
    var bg = [];
    for (var x = 0; x < sim.W; x++) {
      var k = nb > 1 ? sim.bandOfX[x] / (nb - 1) : 0;
      bg.push([14 + 52 * k, 20 + 2 * k, 30 + 6 * k]);
    }
    var col = [0, 0, 0];
    return function draw(mode) {
      var d = img.data, W = sim.W, H = sim.H;
      for (var y = 0; y < H; y++) {
        for (var x = 0; x < W; x++) {
          var i = y * W + x, p = i * 4;
          if (sim.occ[i]) {
            if (mode === 'lineage') lineageColour(sim.lin[i], col);
            else resColour(sim.combo ? Math.min(sim.la[i], sim.lb[i]) : sim.la[i], col);
            d[p] = col[0]; d[p + 1] = col[1]; d[p + 2] = col[2];
          } else {
            var b = bg[x];
            // faint band edges
            var edge = x > 0 && sim.bandOfX[x] !== sim.bandOfX[x - 1];
            d[p] = edge ? b[0] + 30 : b[0]; d[p + 1] = edge ? b[1] + 30 : b[1]; d[p + 2] = edge ? b[2] + 30 : b[2];
          }
          d[p + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
    };
  }

  function formatFold(v) {
    if (v >= 100) return Math.round(v).toLocaleString('en-US') + '\u00d7';
    if (v >= 10) return v.toFixed(0) + '\u00d7';
    return v.toFixed(1) + '\u00d7';
  }

  window.SuperbugRender = { createRenderer: createRenderer, formatFold: formatFold };
})();
