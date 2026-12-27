/* Minimal canvas line chart: progress (0-1, left axis) and log10 resistance (0-4, right axis). */
(function () {
  'use strict';
  var C = { grid: '#243041', text: '#9fb0c3', p: '#35d0a8', a: '#f0c93e', b: '#ef5b7a' };

  function drawChart(canvas, history, opts) {
    var dpr = window.devicePixelRatio || 1;
    var cssW = canvas.clientWidth || 800, cssH = canvas.clientHeight || 220;
    if (canvas.width !== Math.round(cssW * dpr)) { canvas.width = Math.round(cssW * dpr); canvas.height = Math.round(cssH * dpr); }
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);
    var L = 44, R = 40, T = 10, B = 26;
    var w = cssW - L - R, h = cssH - T - B;
    var tMax = Math.max(100, history.length ? history[history.length - 1].t : 0);
    ctx.font = '11px ui-monospace, Consolas, monospace';
    ctx.fillStyle = C.text; ctx.strokeStyle = C.grid; ctx.lineWidth = 1;
    for (var g = 0; g <= 4; g++) {
      var y = T + h - (h * g) / 4;
      ctx.beginPath(); ctx.moveTo(L, y); ctx.lineTo(L + w, y); ctx.stroke();
      ctx.textAlign = 'right'; ctx.fillText((g * 25) + '%', L - 6, y + 4);
      ctx.textAlign = 'left'; ctx.fillText('10^' + g, L + w + 6, y + 4);
    }
    ctx.textAlign = 'center';
    for (var s = 0; s <= 4; s++) {
      var tx = (tMax * s) / 4;
      ctx.fillText(String(Math.round(tx)), L + (w * s) / 4, cssH - 8);
    }
    function line(key, scale, colour) {
      if (!history.length) return;
      ctx.strokeStyle = colour; ctx.lineWidth = 2; ctx.beginPath();
      for (var i = 0; i < history.length; i++) {
        var pt = history[i];
        var x = L + (w * pt.t) / tMax;
        var yy = T + h - h * Math.min(1, pt[key] / scale);
        if (i === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
    line('p', 1, C.p);
    line('a', 4, C.a);
    if (opts && opts.combo) line('b', 4, C.b);
  }

  window.SuperbugChart = { drawChart: drawChart };
})();
