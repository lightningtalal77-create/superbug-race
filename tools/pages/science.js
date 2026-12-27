module.exports = {
  file: 'science.html',
  title: 'Science and validation | Superbug Race',
  desc: 'The biology behind Superbug Race, the model rules, a validation suite you can run against published findings, limitations and sources.',
  current: '/science.html',
  narrow: true,
  scripts: ['/js/model.js', '/js/validate.js'],
  body: `
    <p class="eyebrow">Science &amp; validation</p>
    <h1>How the model works, and how we know it's behaving like real biology</h1>

    <h2 id="background">Background</h2>
    <p>Every antibiotic has a <strong>minimum inhibitory concentration (MIC)</strong>: the lowest dose that stops a bacterial strain from growing.
      Random mutations, for example in the drug's target gene, can raise a cell's MIC. Usually this comes at a <strong>fitness cost</strong>:
      the resistant cell grows more slowly when no drug is present <a href="#ref-andersson">[4]</a>.
      Natural selection does the rest. Where the drug is present, only cells with a high enough MIC can grow, so their descendants take over.</p>
    <p>In 2016, Baym and colleagues made this process visible on the <strong>MEGA-plate</strong>, a 120 &times; 60 cm dish of agar
      with bands of antibiotic rising from 0 to 3, 30, 300 and 3,000&times; the wild-type MIC toward the centre
      <a href="#ref-baym">[1]</a>. <em>E. coli</em> released at the drug-free edges swam inward. They stalled at each band until a resistant mutant
      appeared at the front, then spread into the band. In under two weeks they reached the 3,000&times; band of trimethoprim.</p>
    <p>Theory and microfluidic experiments predict that <strong>gradients with intermediate steps speed up resistance</strong>. Each step can be
      crossed by one mutation at a time instead of needing several at once <a href="#ref-hermsen">[2]</a><a href="#ref-zhang">[3]</a>.
      Clinicians use <strong>combination therapy</strong> partly because resisting two unrelated drugs at once needs two independent mutations
      <a href="#ref-tyers">[7]</a>.</p>

    <h2 id="model">Model rules</h2>
    <ul>
      <li><strong>Space.</strong> A 200 &times; 100 grid stands for the plate (the same 2:1 shape as the MEGA-plate). Each site holds at most one local subpopulation.</li>
      <li><strong>Landscape.</strong> Both halves are mirror images: a drug-free band at each edge, then the chosen number of log-spaced steps up to 3,000&times; MIC at the centre.</li>
      <li><strong>Growth.</strong> Each time step, every subpopulation at the colony edge tries to divide into a random neighbouring site.
        The offspring only establishes if its MIC is <em>above</em> that site's drug concentration (in combination mode, above it for both drugs).</li>
      <li><strong>Mutation.</strong> Each division carries a resistance mutation with a set chance (default 10<sup>-3</sup>). A mutation multiplies MIC
        by a random factor between 1.8&times; and 14&times;. In combination mode it affects one of the two drugs at random. Two mutations in one division are possible but rare (chance squared).</li>
      <li><strong>Cost.</strong> Division succeeds with probability 0.5 &times; (1 &minus; <em>c</em> &times; total log<sub>10</sub> MIC fold), so more resistant lineages grow more slowly.</li>
      <li><strong>Lineages.</strong> Every new mutant that establishes starts a lineage, so you can colour the plate by ancestry, like the lineage maps in [1]. Expanding fronts naturally split into single-lineage sectors <a href="#ref-hallatschek">[8]</a>.</li>
      <li><strong>Reproducibility.</strong> All randomness comes from a seeded generator (mulberry32). The same seed and settings give an identical run.</li>
    </ul>

    <div class="table-wrap"><table>
      <thead><tr><th>Real MEGA-plate</th><th>Model</th></tr></thead>
      <tbody>
        <tr><td>Bacteria swim through soft agar</td><td>Division into neighbouring empty sites</td></tr>
        <tr><td>Antibiotic bands, 0 to 3,000&times; MIC</td><td>The same bands (classic scenario) or your own step count</td></tr>
        <tr><td>Resistance mutations (e.g. in <i>folA</i> for trimethoprim)</td><td>Random MIC-raising mutations with a fitness cost</td></tr>
        <tr><td>Days of growth, billions of cells</td><td>Abstract time steps and 20,000 sites (not calibrated to hours)</td></tr>
      </tbody>
    </table></div>

    <h2 id="validation">Validation suite</h2>
    <p>A model is only useful if it reproduces what is already known. This suite runs each scenario with ten fixed seeds (1 to 10) in your browser
      and checks the results against patterns reported in the literature.</p>
    <div class="btn-row"><button type="button" class="btn primary" id="run-validation">Run validation (about 2 seconds)</button></div>
    <progress id="val-progress" value="0" max="1" hidden></progress>
    <div class="table-wrap" id="val-results-wrap" hidden><table>
      <thead><tr><th>Scenario</th><th>Runs reaching 3,000&times;</th><th>Median time to centre</th><th>Median top resistance</th></tr></thead>
      <tbody id="val-results"></tbody>
    </table></div>
    <div class="table-wrap" id="val-checks-wrap" hidden><table>
      <thead><tr><th>Expected pattern (source)</th><th>Model result</th><th>Match</th></tr></thead>
      <tbody id="val-checks"></tbody>
    </table></div>

    <h2 id="limitations">Limitations</h2>
    <ul>
      <li>Time is in abstract steps and is <strong>not calibrated</strong> to hours or days. Only <em>relative</em> times between scenarios are meaningful.</li>
      <li>Real plates hold billions of cells; each site here stands for a local subpopulation. Mutation chances are set high so that rare events happen on screen.</li>
      <li>Mutation effects come from one simple distribution. Real resistance mutations differ by drug and gene, and can interact (epistasis).</li>
      <li>Not modelled: movement behind the front, compensatory mutations that reduce costs, horizontal gene transfer (plasmids), drug diffusion, nutrient depletion, and the host immune system.</li>
      <li>Combination therapy here assumes two drugs with no shared resistance mechanism and no interaction. Real drug pairs can help or hinder each other.</li>
      <li>This is an educational tool to explore principles. It must not be used to make treatment decisions.</li>
    </ul>

    <h2 id="sources">Sources</h2>
    <ol class="refs">
      <li id="ref-baym">Baym M, Lieberman TD, Kelsic ED, Chait R, Gross R, Yelin I, Kishony R. Spatiotemporal microbial evolution on antibiotic landscapes. <i>Science</i>. 2016;353(6304):1147&ndash;1151. <a href="https://doi.org/10.1126/science.aag0822" rel="noopener noreferrer">doi:10.1126/science.aag0822</a></li>
      <li id="ref-hermsen">Hermsen R, Deris JB, Hwa T. On the rapidity of antibiotic resistance evolution facilitated by a concentration gradient. <i>PNAS</i>. 2012;109(27):10775&ndash;10780. <a href="https://doi.org/10.1073/pnas.1117716109" rel="noopener noreferrer">doi:10.1073/pnas.1117716109</a></li>
      <li id="ref-zhang">Zhang Q, Lambert G, Liao D, et al. Acceleration of emergence of bacterial antibiotic resistance in connected microenvironments. <i>Science</i>. 2011;333(6050):1764&ndash;1767. <a href="https://doi.org/10.1126/science.1208747" rel="noopener noreferrer">doi:10.1126/science.1208747</a></li>
      <li id="ref-andersson">Andersson DI, Hughes D. Antibiotic resistance and its cost: is it possible to reverse resistance? <i>Nature Reviews Microbiology</i>. 2010;8(4):260&ndash;271. <a href="https://doi.org/10.1038/nrmicro2319" rel="noopener noreferrer">doi:10.1038/nrmicro2319</a></li>
      <li id="ref-murray">Antimicrobial Resistance Collaborators. Global burden of bacterial antimicrobial resistance in 2019: a systematic analysis. <i>The Lancet</i>. 2022;399(10325):629&ndash;655. <a href="https://doi.org/10.1016/S0140-6736(21)02724-0" rel="noopener noreferrer">doi:10.1016/S0140-6736(21)02724-0</a></li>
      <li id="ref-naghavi">GBD 2021 Antimicrobial Resistance Collaborators. Global burden of bacterial antimicrobial resistance 1990&ndash;2021: a systematic analysis with forecasts to 2050. <i>The Lancet</i>. 2024;404(10459):1199&ndash;1226. <a href="https://doi.org/10.1016/S0140-6736(24)01867-1" rel="noopener noreferrer">doi:10.1016/S0140-6736(24)01867-1</a></li>
      <li id="ref-tyers">Tyers M, Wright GD. Drug combinations: a strategy to extend the life of antibiotics in the 21st century. <i>Nature Reviews Microbiology</i>. 2019;17(3):141&ndash;155. <a href="https://doi.org/10.1038/s41579-018-0141-x" rel="noopener noreferrer">doi:10.1038/s41579-018-0141-x</a></li>
      <li id="ref-hallatschek">Hallatschek O, Hersen P, Ramanathan S, Nelson DR. Genetic drift at expanding frontiers promotes gene segregation. <i>PNAS</i>. 2007;104(50):19926&ndash;19930. <a href="https://doi.org/10.1073/pnas.0710150104" rel="noopener noreferrer">doi:10.1073/pnas.0710150104</a></li>
    </ol>
`,
};
