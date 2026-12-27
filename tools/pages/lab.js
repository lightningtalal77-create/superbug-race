module.exports = {
  file: 'lab.html',
  title: 'Lab notebook | Superbug Race',
  desc: 'Your saved Superbug Race experiments.',
  current: '/lab.html',
  scripts: ['/js/lab.js'],
  body: `
    <p class="eyebrow">Lab notebook</p>
    <h1>Your experiments</h1>

    <div id="signed-out" hidden>
      <p class="lead">Sign in to save simulator runs, record your hypotheses and compare treatment strategies side by side.</p>
      <div class="btn-row"><a class="btn primary" href="/login.html">Sign in or create an account</a><a class="btn" href="/simulate.html">Open the simulator</a></div>
    </div>

    <div id="signed-in" hidden>
      <p class="muted">Signed in as <strong id="who"></strong>. Runs are private to your account.</p>
      <p class="notice" id="lab-msg" role="status" aria-live="polite" hidden></p>

      <section class="chart-wrap" aria-label="Comparison">
        <h2 class="small muted">Time for resistance to reach the centre (shorter means resistance won faster)</h2>
        <canvas id="compare" width="800" height="240" aria-label="Bar chart comparing saved experiments."></canvas>
      </section>

      <div class="table-wrap"><table>
        <thead><tr><th>Saved</th><th>Scenario</th><th>Settings</th><th>Hypothesis</th><th>Result</th><th></th></tr></thead>
        <tbody id="exp-rows"></tbody>
      </table></div>
      <p class="muted" id="empty" hidden>No experiments yet. <a href="/simulate.html">Run one in the simulator</a> and press "Save to lab notebook".</p>

      <section class="panel" id="account">
        <h2>Account</h2>
        <div class="btn-row">
          <button type="button" class="btn" id="sign-out">Sign out</button>
          <button type="button" class="btn danger" id="delete-account">Delete my account and data</button>
        </div>
        <p class="small muted">Deleting removes your login and every saved experiment straight away. It cannot be undone.</p>
      </section>
    </div>
`,
};
