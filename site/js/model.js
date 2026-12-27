/* Superbug Race — spatial model of antibiotic-resistance evolution on a
 * concentration gradient, after the MEGA-plate of Baym et al. (Science, 2016).
 *
 * Grid of W x H sites. Bacteria start at both short edges (no drug) and
 * spread toward the centre, through bands of rising antibiotic concentration
 * (multiples of the wild-type MIC). Each site holds at most one subpopulation
 * with a genotype = log10(MIC fold-increase) for drug A (and drug B in
 * combination mode). Offspring can only establish in a site whose drug
 * concentration is below their MIC. Resistance mutations raise MIC but carry
 * a growth-rate cost. Same seed + same parameters => same run.
 */
(function (root) {
  'use strict';

  var MODEL_VERSION = '1.0';

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* Bands: 0 (drug-free) then `steps` log-spaced concentrations from 3x to 3000x MIC. */
  function bandsForSteps(steps) {
    var n = Math.max(1, Math.min(8, steps | 0));
    var out = [0];
    if (n === 1) { out.push(3000); return out; }
    for (var k = 0; k < n; k++) {
      var v = Math.pow(10, Math.log10(3) + (3 * k) / (n - 1));
      out.push(Number(v.toPrecision(2)));
    }
    return out;
  }

  var PRESETS = {
    classic: { label: 'Classic MEGA-plate', steps: 4, combo: false, logMu: -3, cost: 0.08,
      blurb: 'Bands of 0, 3, 30, 300 and 3,000x the MIC, as in the original experiment.' },
    ramp: { label: 'Gentle ramp', steps: 7, combo: false, logMu: -3, cost: 0.08,
      blurb: 'Same top dose, but seven smaller steps on the way up.' },
    cliff: { label: 'No stepping stones', steps: 1, combo: false, logMu: -3, cost: 0.08,
      blurb: 'Drug-free agar next to 3,000x MIC, with nothing in between.' },
    combo: { label: 'Combination therapy', steps: 4, combo: true, logMu: -3, cost: 0.08,
      blurb: 'Two unrelated drugs in every band. A lineage must resist both.' },
    costly: { label: 'Costly resistance', steps: 4, combo: false, logMu: -3, cost: 0.2,
      blurb: 'Classic plate, but every resistance mutation slows growth much more.' }
  };

  function createSim(opts) {
    var W = opts.W || 200, H = opts.H || 100;
    var steps = Math.max(1, Math.min(8, opts.steps | 0));
    var bands = bandsForSteps(steps);
    var combo = !!opts.combo;
    var mu = Math.pow(10, opts.logMu);
    var cost = opts.cost;
    var maxTicks = opts.maxTicks || 5000;
    var seed = opts.seed >>> 0;
    var rand = mulberry32(seed);

    var N = W * H, half = W / 2;
    var occ = new Uint8Array(N);
    var la = new Float32Array(N);
    var lb = new Float32Array(N);
    var lin = new Int32Array(N);
    var bandOfX = new Int16Array(W);
    var thrX = new Float64Array(W);
    var bandWidth = half / bands.length;
    for (var x = 0; x < W; x++) {
      var d = x < half ? x : W - 1 - x;
      var b = Math.min(bands.length - 1, Math.floor(d / bandWidth));
      bandOfX[x] = b;
      thrX[x] = bands[b] > 0 ? Math.log10(bands[b]) : -Infinity;
    }

    var active = [];
    var lineages = [{ id: 0, parent: -1, a: 0, b: 0, tick: 0 }];
    var t = 0, pop = 0, maxA = 0, maxB = 0;
    var leftFront = 0, rightFront = W - 1;
    var bandEntry = new Array(bands.length).fill(null);
    bandEntry[0] = 0;
    var centerTick = null;
    var history = [];

    for (var y = 0; y < H; y++) {
      [0, W - 1].forEach(function (xx) {
        var i = y * W + xx;
        occ[i] = 1; la[i] = 0; lb[i] = 0; lin[i] = 0; pop++;
        active.push(i);
      });
    }

    function mutateInto(g) {
      var delta = 0.25 + 0.9 * rand(); // MIC x1.8 to x14 per mutation
      if (combo && rand() < 0.5) g.b += delta; else g.a += delta;
    }

    var g = { a: 0, b: 0 };

    function hasEmptyNeighbour(i) {
      var x = i % W, y = (i / W) | 0;
      return (x + 1 < W && !occ[i + 1]) || (x > 0 && !occ[i - 1]) ||
             (y + 1 < H && !occ[i + W]) || (y > 0 && !occ[i - W]);
    }

    function compact() {
      var keep = [];
      for (var k = 0; k < active.length; k++) if (hasEmptyNeighbour(active[k])) keep.push(active[k]);
      active = keep;
    }

    function tick() {
      if (isDone()) return;
      t++;
      var len = active.length;
      for (var k = 0; k < len; k++) {
        var i = active[k];
        var x = i % W, y = (i / W) | 0;
        var dir = (rand() * 4) | 0;
        var nx = x, ny = y;
        if (dir === 0) nx++; else if (dir === 1) nx--; else if (dir === 2) ny++; else ny--;
        if (nx < 0 || nx >= W || ny < 0 || ny >= H) continue;
        var j = ny * W + nx;
        if (occ[j]) continue;

        g.a = la[i]; g.b = lb[i];
        var mutated = false;
        if (rand() < mu) {
          mutated = true; mutateInto(g);
          if (rand() < mu) mutateInto(g); // rare double mutant
        }
        var thr = thrX[nx];
        if (!(g.a > thr) || (combo && !(g.b > thr))) continue; // offspring cannot grow here
        var fitness = Math.max(0.02, 1 - cost * (g.a + g.b));
        if (rand() >= 0.5 * fitness) continue;

        occ[j] = 1; la[j] = g.a; lb[j] = g.b; pop++;
        if (mutated) {
          var id = lineages.length;
          lineages.push({ id: id, parent: lin[i], a: g.a, b: g.b, tick: t });
          lin[j] = id;
        } else {
          lin[j] = lin[i];
        }
        if (g.a > maxA) maxA = g.a;
        if (g.b > maxB) maxB = g.b;
        active.push(j);

        if (nx < half && nx > leftFront) leftFront = nx;
        if (nx >= half && nx < rightFront) rightFront = nx;
        var bi = bandOfX[nx];
        if (bandEntry[bi] === null) bandEntry[bi] = t;
        if (centerTick === null && (leftFront >= half - 1 || rightFront <= half)) centerTick = t;
      }
      if (t % 8 === 0) compact();
      if (t % 5 === 0 || isDone()) history.push({ t: t, p: progress(), a: maxA, b: maxB });
    }

    function progress() {
      var l = leftFront / (half - 1);
      var r = (W - 1 - rightFront) / (half - 1);
      return Math.min(1, Math.max(l, r));
    }

    function isDone() { return centerTick !== null || t >= maxTicks; }

    function stats() {
      var reached = 0;
      for (var k = 0; k < bandEntry.length; k++) if (bandEntry[k] !== null) reached = k;
      return {
        tick: t,
        population: pop,
        coverage: pop / N,
        progress: progress(),
        maxResA: Math.pow(10, maxA),
        maxResB: Math.pow(10, maxB),
        lineages: lineages.length - 1,
        bandEntry: bandEntry.slice(),
        highestBand: reached,
        centerTick: centerTick,
        done: isDone(),
        outcome: centerTick !== null ? 'reached-centre' : (t >= maxTicks ? 'blocked' : 'running')
      };
    }

    return {
      W: W, H: H, half: half, bands: bands, bandOfX: bandOfX, combo: combo,
      occ: occ, la: la, lb: lb, lin: lin,
      params: { steps: steps, combo: combo, logMu: opts.logMu, cost: cost, seed: seed,
                W: W, H: H, maxTicks: maxTicks, model: MODEL_VERSION },
      tick: tick, stats: stats, isDone: isDone, history: history
    };
  }

  root.SuperbugModel = { createSim: createSim, bandsForSteps: bandsForSteps,
    PRESETS: PRESETS, VERSION: MODEL_VERSION };
})(typeof window !== 'undefined' ? window : globalThis);
