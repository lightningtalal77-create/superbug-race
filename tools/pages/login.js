module.exports = {
  file: 'login.html',
  title: 'Sign in | Superbug Race',
  desc: 'Sign in to save and compare your Superbug Race experiments.',
  current: '/login.html',
  narrow: true,
  scripts: ['/js/login.js'],
  body: `
    <div class="auth-box">
      <p class="eyebrow">Lab notebook</p>
      <h1>Sign in</h1>
      <p class="muted">An account lets you save experiments and compare strategies. We store only your email address and the runs you save. See the <a href="/privacy.html">privacy notice</a>.</p>
      <p class="notice error" id="not-configured" hidden>Sign-in is not switched on for this copy of the site yet. The simulator still works without an account.</p>

      <div class="tabs" role="tablist" aria-label="Account">
        <button type="button" role="tab" id="tab-in" aria-selected="true" aria-controls="form-in">Sign in</button>
        <button type="button" role="tab" id="tab-up" aria-selected="false" aria-controls="form-up">Create account</button>
      </div>

      <form class="panel" id="form-in" aria-labelledby="tab-in" novalidate>
        <div class="field"><label for="in-email">Email</label>
          <input type="email" id="in-email" name="email" autocomplete="username" required maxlength="254"></div>
        <div class="field"><label for="in-password">Password</label>
          <input type="password" id="in-password" name="password" autocomplete="current-password" required minlength="8" maxlength="72"></div>
        <button type="submit" class="btn primary">Sign in</button>
      </form>

      <form class="panel" id="form-up" aria-labelledby="tab-up" hidden novalidate>
        <div class="field"><label for="up-email">Email</label>
          <input type="email" id="up-email" name="email" autocomplete="email" required maxlength="254"></div>
        <div class="field"><label for="up-password">Password</label>
          <input type="password" id="up-password" name="password" autocomplete="new-password" required minlength="10" maxlength="72">
          <span class="hint">At least 10 characters, including a letter and a number.</span></div>
        <button type="submit" class="btn primary">Create account</button>
      </form>

      <p class="notice" id="auth-msg" role="status" aria-live="polite" hidden></p>
    </div>
`,
};
