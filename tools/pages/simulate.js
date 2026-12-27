module.exports = {
  file: 'simulate.html',
  title: 'Simulator | Superbug Race',
  desc: 'Design an antibiotic landscape and watch resistance evolve in a seeded, reproducible spatial model.',
  current: '/simulate.html',
  scripts: ['/js/model.js', '/js/render.js', '/js/chart.js', '/js/simulate.js'],
  body: `
    <p class="eyebrow">Simulator</p>
    <h1>The MEGA-plate, in your browser</h1>
    <p class="lead">Bacteria start at both edges, where there is no drug, and spread inward through bands of rising antibiotic concentration.
      A band only opens up to a lineage whose resistance (its MIC) is above that band's dose.</p>

    <div class="sim-layout">
      <section aria-label="Simulation">
        <div class="plate-wrap">
          <div class="band-labels" id="band-labels" aria-hidden="true"></div>
          <canvas id="plate" width="200" height="100" aria-label="Simulated plate. Coloured pixels are bacterial subpopulations; background shading darkens with antibiotic concentration."></canvas>
          <div class="legend" id="legend-res">
            <span>Resistance (MIC fold):</span><span class="ramp"></span><span class="mono">1&times; &rarr; 10&times; &rarr; 100&times; &rarr; 1,000&times; &rarr; 10,000&times;</span>
          </div>
          <div class="legend" id="legend-lin" hidden><span>Each colour is a lineage descended from a single new mutation. Grey is the original wild type.</span></div>
          <div class="outcome" id="outcome" role="status" aria-live="polite"></div>
        </div>

        <dl class="readout" aria-label="Live results">
          <div><dt>Model time</dt><dd id="r-time">0</dd></div>
          <div><dt>Front progress</dt><dd id="r-progress">0%</dd></div>
          <div><dt>Top resistance (drug A)</dt><dd id="r-resA">1.0&times;</dd></div>
          <div id="r-resB-wrap" hidden><dt>Top resistance (drug B)</dt><dd id="r-resB">1.0&times;</dd></div>
          <div><dt>Mutant lineages</dt><dd id="r-lineages">0</dd></div>
          <div><dt>Highest band reached</dt><dd id="r-band">0&times;</dd></div>
        </dl>

        <div class="chart-wrap">
          <canvas id="chart" width="800" height="220" aria-label="Chart of front progress and top resistance over model time."></canvas>
          <div class="chart-key"><span class="key-progress">Front progress to centre (left axis, %)</span><span class="key-resA">Top resistance, drug A (right axis, log10 MIC fold)</span><span class="key-resB" id="key-resB" hidden>Top resistance, drug B</span></div>
        </div>
      </section>

      <aside aria-label="Experiment settings">
        <form class="panel" id="settings" autocomplete="off">
          <h2>1. Design the experiment</h2>
          <div class="field">
            <label for="preset">Scenario</label>
            <select id="preset" name="preset">
              <option value="classic">Classic MEGA-plate</option>
              <option value="ramp">Gentle ramp</option>
              <option value="cliff">No stepping stones</option>
              <option value="combo">Combination therapy</option>
              <option value="costly">Costly resistance</option>
              <option value="custom">Custom</option>
            </select>
            <span class="hint" id="preset-blurb"></span>
          </div>
          <div class="field">
            <label for="steps">Concentration steps up to 3,000&times; <output id="steps-out" for="steps">4</output></label>
            <input type="range" id="steps" name="steps" min="1" max="8" step="1" value="4">
          </div>
          <div class="field">
            <label for="mu">Mutation chance per division <output id="mu-out" for="mu">1e-3</output></label>
            <input type="range" id="mu" name="mu" min="-4" max="-2" step="0.25" value="-3">
            <span class="hint">Chance that a new cell carries a resistance mutation.</span>
          </div>
          <div class="field">
            <label for="cost">Fitness cost of resistance <output id="cost-out" for="cost">0.08</output></label>
            <input type="range" id="cost" name="cost" min="0" max="0.3" step="0.01" value="0.08">
            <span class="hint">Growth penalty per 10-fold rise in MIC.</span>
          </div>
          <label class="check"><input type="checkbox" id="combo" name="combo"> Combination therapy (two drugs)</label>
          <div class="field">
            <label for="seed">Random seed</label>
            <div class="controls">
              <input type="number" id="seed" name="seed" min="1" max="999999" step="1" value="2026">
              <button type="button" class="btn" id="new-seed">New seed</button>
            </div>
            <span class="hint">The same seed and settings always give the same run.</span>
          </div>
          <div class="field">
            <label for="hypothesis">Your hypothesis (optional)</label>
            <textarea id="hypothesis" name="hypothesis" maxlength="280" placeholder="e.g. Removing the stepping stones will stop resistance from reaching the centre."></textarea>
          </div>
        </form>

        <div class="panel">
          <h2>2. Run it</h2>
          <div class="controls">
            <button type="button" class="btn primary" id="run">Run</button>
            <button type="button" class="btn" id="step">Step</button>
            <button type="button" class="btn" id="reset">Reset</button>
          </div>
          <div class="field">
            <label for="speed">Speed <output id="speed-out" for="speed">15</output></label>
            <input type="range" id="speed" name="speed" min="1" max="40" step="1" value="15">
          </div>
          <div class="field">
            <label for="colour">Colour by</label>
            <select id="colour" name="colour"><option value="resistance">Resistance level</option><option value="lineage">Lineage (ancestry)</option></select>
          </div>
        </div>

        <div class="panel">
          <h2>3. Record it</h2>
          <p class="small muted" id="save-hint">Sign in to save runs to your lab notebook.</p>
          <button type="button" class="btn" id="save" disabled>Save to lab notebook</button>
          <p class="small" id="save-status" role="status" aria-live="polite"></p>
        </div>
      </aside>
    </div>
`,
};
