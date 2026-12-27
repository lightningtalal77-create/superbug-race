module.exports = {
  file: 'privacy.html',
  title: 'Privacy | Superbug Race',
  desc: 'What Superbug Race stores and how to delete it.',
  current: '/privacy.html',
  narrow: true,
  body: `
    <p class="eyebrow">Privacy</p>
    <h1>Privacy notice</h1>
    <p class="muted">Last updated 26 December 2026.</p>
    <h2>The short version</h2>
    <ul>
      <li>The simulator runs entirely in your browser. You don't need an account to use it, and nothing about your runs is sent anywhere unless you choose to save one.</li>
      <li>There are no cookies, no analytics, no advertising and no third-party scripts or fonts.</li>
      <li>If you create an account, we store your email address, a securely hashed password, and the experiments you choose to save.</li>
    </ul>
    <h2>Where data is stored</h2>
    <p>Accounts and saved experiments are stored with Supabase, our database and login provider. Database rules (row-level security) mean
      each saved experiment can only be read or deleted by the account that created it.
      Your sign-in session is kept in your browser's session storage and cleared when you close the tab.</p>
    <h2>Why we store it</h2>
    <p>Only to let you sign in and see your own saved experiments. We never sell or share your data, and we don't use it for anything else.</p>
    <h2>Deleting your data</h2>
    <p>You can delete single experiments, or your whole account and all its data, at any time from your <a href="/lab.html#account">lab notebook</a>.
      Deletion is immediate.</p>
    <h2>Children</h2>
    <p>Superbug Race is an educational tool for students. If you are under 18, ask a parent or guardian before creating an account.
      You can use the simulator without one.</p>
`,
};
