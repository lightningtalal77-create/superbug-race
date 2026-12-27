# Superbug Race

[Devpost](https://devpost.com/software/superbug-race)

Interactive, validated model of antibiotic-resistance evolution on a drug gradient (after the MEGA-plate experiment, Baym et al., Science 2016). Built for BioDiscovery 2026.

Live: https://superbug-race.netlify.app

## Folder layout
- `site/` — the website exactly as deployed (static HTML/CSS/JS + `_headers` security headers)
- `site/js/model.js` — the simulation model (seeded, reproducible)
- `supabase/schema.sql` — database table, row-level security policies and functions
- `tools/build-pages.js` — regenerates the HTML pages from `tools/pages/*.js` (`node tools/build-pages.js`)
- `tools/serve.js` — local server that applies `_headers` (`node tools/serve.js` then open http://localhost:8787)
- `superbug-race-site.zip` — upload-ready zip for Netlify Drop
- `DEVPOST.md` — submission text

## Redeploy
Drag `superbug-race-site.zip` (or the `site` folder) onto the site's Deploys page in Netlify.
