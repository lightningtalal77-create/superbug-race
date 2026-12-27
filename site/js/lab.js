(function () {
  'use strict';
  var A = window.SuperbugAuth;
  var $ = function (id) { return document.getElementById(id); };
  var rows = [];

  function msg(text, kind) {
    var m = $('lab-msg'); m.hidden = !text; m.textContent = text || '';
    m.className = 'notice' + (kind ? ' ' + kind : '');
  }
  function td(tr, text) { var c = document.createElement('td'); c.textContent = text; tr.appendChild(c); return c; }
  function fold(v) { var n = Number(v) || 1; return (n >= 100 ? Math.round(n).toLocaleString('en-US') : n.toFixed(1)) + '\u00d7'; }

  function replayUrl(p) {
    var q = new URLSearchParams({
      steps: String(p.steps | 0), mu: String(Number(p.logMu)), cost: String(Number(p.cost)),
      combo: p.combo ? '1' : '0', seed: String(p.seed | 0)
    });
    return '/simulate.html?' + q.toString();
  }

  function renderRows() {
    var body = $('exp-rows');
    while (body.firstChild) body.removeChild(body.firstChild);
    $('empty').hidden = rows.length > 0;
    rows.forEach(function (r) {
      var p = r.params || {}, res = r.results || {};
      var tr = document.createElement('tr');
      td(tr, new Date(r.created_at).toLocaleString());
      td(tr, r.name);
      td(tr, (p.steps | 0) + ' steps, mutation ' + Math.pow(10, Number(p.logMu)).toExponential(1) + ', cost ' + Number(p.cost).toFixed(2) +
        (p.combo ? ', 2 drugs' : '') + ', seed ' + (p.seed | 0));
      td(tr, r.note || '\u2014');
      td(tr, res.outcome === 'reached-centre'
        ? 'Resistance won at step ' + Number(res.centerTick).toLocaleString('en-US') + ' (' + fold(res.maxResA) + ')'
        : (res.outcome === 'blocked' ? 'Treatment held (' + Number(res.tick).toLocaleString('en-US') + ' steps)' : 'Stopped early at ' + Math.round((Number(res.progress) || 0) * 100) + '%'));
      var actions = td(tr, '');
      var a = document.createElement('a'); a.href = replayUrl(p); a.textContent = 'Replay'; a.className = 'btn';
      var del = document.createElement('button'); del.type = 'button'; del.className = 'btn danger'; del.textContent = 'Delete';
      del.addEventListener('click', async function () {
        del.disabled = true;
        try { await A.deleteExperiment(r.id); rows = rows.filter(function (x) { return x.id !== r.id; }); renderRows(); drawCompare(); msg('Experiment deleted.', 'ok'); }
        catch (e) { msg(e.message, 'error'); del.disabled = false; }
      });
      var wrap = document.createElement('div'); wrap.className = 'btn-row'; wrap.appendChild(a); wrap.appendChild(del);
      actions.appendChild(wrap);
      body.appendChild(tr);
    });
  }

  function drawCompare() {
    var c = $('compare');
    var dpr = window.devicePixelRatio || 1, W = c.clientWidth || 800, H = c.clientHeight || 240;
    c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
    var ctx = c.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    ctx.font = '12px system-ui, sans-serif';
    var list = rows.slice(0, 12).reverse();
    if (!list.length) { ctx.fillStyle = '#9fb0c3'; ctx.fillText('Saved experiments will appear here.', 12, 24); return; }
    var max = 1;
    list.forEach(function (r) { var res = r.results || {}; var v = res.outcome === 'reached-centre' ? res.centerTick : res.tick; if (v > max) max = v; });
    var L = 12, top = 10, bh = Math.min(28, (H - 30) / list.length - 6);
    list.forEach(function (r, i) {
      var res = r.results || {};
      var won = res.outcome === 'reached-centre';
      var v = won ? res.centerTick : res.tick;
      var y = top + i * (bh + 6);
      var w = Math.max(2, (W - 260) * (v / max));
      ctx.fillStyle = won ? '#ef5b7a' : '#35d0a8';
      ctx.fillRect(170, y, w, bh);
      ctx.fillStyle = '#e6edf3';
      ctx.textAlign = 'left';
      ctx.fillText(String(r.name).slice(0, 22) + ' #' + ((r.params && r.params.seed) | 0), L, y + bh / 2 + 4);
      ctx.fillStyle = '#9fb0c3';
      ctx.fillText(won ? Number(v).toLocaleString('en-US') + ' steps' : 'held \u2265 ' + Number(v).toLocaleString('en-US'), 176 + w, y + bh / 2 + 4);
    });
  }

  async function load() {
    try { rows = await A.listExperiments() || []; renderRows(); drawCompare(); }
    catch (e) { msg(e.message, 'error'); if (!A.isSignedIn()) show(); }
  }

  function show() {
    var on = A && A.configured && A.isSignedIn();
    $('signed-in').hidden = !on; $('signed-out').hidden = on;
    if (on) { var u = A.user(); $('who').textContent = (u && u.email) || 'your account'; load(); }
  }

  $('sign-out').addEventListener('click', async function () { await A.signOut(); location.assign('/'); });
  $('delete-account').addEventListener('click', async function () {
    if (!window.confirm('Delete your account and all saved experiments permanently? This cannot be undone.')) return;
    try { await A.deleteAccount(); location.assign('/'); } catch (e) { msg(e.message, 'error'); }
  });
  window.addEventListener('resize', function () { if (!$('signed-in').hidden) drawCompare(); });
  show();
})();
