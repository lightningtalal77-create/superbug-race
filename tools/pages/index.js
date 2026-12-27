module.exports = {
  file: 'index.html',
  title: 'Superbug Race: watch antibiotic resistance evolve',
  desc: 'An interactive, evidence-based simulation of bacteria evolving antibiotic resistance across a drug gradient, based on the MEGA-plate experiment.',
  current: '/',
  scripts: ['/js/model.js', '/js/render.js', '/js/hero.js'],
  body: `
    <section class="hero">
      <div class="hero-grid">
        <div>
          <p class="eyebrow">Genetics &amp; Evolution &middot; Microbiology</p>
          <h1>Watch bacteria outsmart antibiotics. Then try to stop them.</h1>
          <p class="lead">Superbug Race is an interactive model of Harvard's MEGA-plate experiment, in which
            <em>E. coli</em> evolved to survive 3,000 times the dose that used to kill it, in under two weeks.
            Design your own antibiotic landscape and see whether a resistant lineage wins the race to the centre.</p>
          <div class="btn-row">
            <a class="btn primary" href="/simulate.html">Run the simulator</a>
            <a class="btn" href="/science.html">See the science and validation</a>
          </div>
        </div>
        <figure class="hero-art">
          <canvas id="hero-plate" width="200" height="100" aria-label="Animated simulation: bacterial colonies spreading from both edges of a plate toward a high-antibiotic centre, changing colour as resistance increases."></canvas>
          <figcaption class="muted small">Live model run. Colour shows resistance: teal is drug-sensitive; yellow, orange and magenta lineages survive about 100&times;, 1,000&times; and 10,000&times; the original lethal dose.</figcaption>
        </figure>
      </div>
    </section>

    <section class="stats" aria-label="Why this matters">
      <div class="stat"><div class="num">1.27 million</div>
        <p>deaths in 2019 were directly caused by drug-resistant bacterial infections.</p>
        <cite>Antimicrobial Resistance Collaborators, <i>The Lancet</i>, 2022</cite></div>
      <div class="stat"><div class="num">39 million</div>
        <p>deaths from antimicrobial resistance are forecast worldwide between 2025 and 2050.</p>
        <cite>GBD 2021 AMR Collaborators, <i>The Lancet</i>, 2024</cite></div>
      <div class="stat"><div class="num">3,000&times;</div>
        <p>the original lethal dose: what <em>E. coli</em> evolved to grow in on the MEGA-plate, step by step.</p>
        <cite>Baym et al., <i>Science</i>, 2016</cite></div>
    </section>

    <h2>How it works</h2>
    <div class="cards">
      <div class="card"><p class="step">01 &middot; DESIGN</p><h3>Build a drug landscape</h3>
        <p class="muted">Choose how many concentration steps lie between drug-free agar and 3,000&times; the MIC, add a second drug, and set the cost of resistance.</p></div>
      <div class="card"><p class="step">02 &middot; WATCH</p><h3>See evolution in space</h3>
        <p class="muted">Random mutations appear as bacteria divide. Only lineages resistant enough for the next band can push forward, so you can watch selection happen.</p></div>
      <div class="card"><p class="step">03 &middot; TEST</p><h3>Record and compare</h3>
        <p class="muted">Write a hypothesis, run seeded experiments you can repeat, and save the results to your own lab notebook to compare strategies.</p></div>
    </div>

    <h2>Questions you can investigate</h2>
    <div class="cards">
      <div class="card"><h3>Do stepping stones help superbugs?</h3><p class="muted">Compare a gentle concentration ramp with a sudden jump to a high dose.</p></div>
      <div class="card"><h3>Does combination therapy work?</h3><p class="muted">Make bacteria resist two unrelated drugs at once and measure the delay.</p></div>
      <div class="card"><h3>What does resistance cost?</h3><p class="muted">Raise the growth penalty of resistance mutations and see how the race slows.</p></div>
    </div>

    <p class="notice small">This is a simplified educational model, not a clinical tool. Every assumption is listed on the
      <a href="/science.html">science page</a>, along with a validation suite you can run against published findings.</p>
`,
};
