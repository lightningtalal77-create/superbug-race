// Generates the static HTML pages in ../site from shared header/footer.
// Run: node tools/build-pages.js
const fs = require('fs');
const path = require('path');
const SITE = path.join(__dirname, '..', 'site');
const ORIGIN = 'https://superbug-race.netlify.app';

const NAV = [
  ['/', 'Home'],
  ['/simulate.html', 'Simulator'],
  ['/science.html', 'Science &amp; validation'],
  ['/lab.html', 'Lab notebook'],
];

function page({ file, title, desc, current, scripts = [], body, narrow = false }) {
  const nav = NAV.map(([href, label]) =>
    `<a href="${href}"${href === current ? ' aria-current="page"' : ''}>${label}</a>`).join('');
  const js = ['/js/config.js', '/js/auth.js', '/js/common.js', ...scripts]
    .map((s) => `  <script src="${s}" defer></script>`).join('\n');
  const url = ORIGIN + (file === 'index.html' ? '/' : '/' + file);
  const canonical = file === '404.html' ? '  <meta name="robots" content="noindex">' : `  <link rel="canonical" href="${url}">`;
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${desc}">
  <meta name="referrer" content="strict-origin-when-cross-origin">
${canonical}
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Superbug Race">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${desc}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${ORIGIN}/og-image.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Superbug Race: see evolution, then outsmart it.">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${title}">
  <meta name="twitter:description" content="${desc}">
  <meta name="twitter:image" content="${ORIGIN}/og-image.png">
  <meta name="color-scheme" content="dark">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/css/style.css">
${js}
</head>
<body>
  <header class="site-header">
    <a class="brand" href="/"><img src="/favicon.svg" alt="" width="26" height="26">Superbug<span>Race</span></a>
    <nav aria-label="Main">${nav}<a href="/login.html" id="nav-auth" class="btn-small">Sign in</a></nav>
  </header>
  <main id="main"${narrow ? ' class="narrow"' : ''}>
${body}
  </main>
  <footer class="site-footer">
    <span>Superbug Race &middot; an educational model built for BioDiscovery 2026. Not medical advice.</span>
    <nav aria-label="Footer"><a href="/science.html#sources">Sources</a><a href="/science.html#limitations">Limitations</a><a href="/privacy.html">Privacy</a></nav>
  </footer>
</body>
</html>
`;
  fs.writeFileSync(path.join(SITE, file), html);
}

module.exports = { page };

const pagesDir = path.join(__dirname, 'pages');
for (const f of fs.readdirSync(pagesDir).filter((f) => f.endsWith('.js'))) {
  page(require(path.join(pagesDir, f)));
  console.log('built', f.replace('.js', '.html'));
}
