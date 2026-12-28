# 🌿 LivingPatch

Explore local species and how they depend on each other. LivingPatch covers eastern Pennsylvania and temperate
France, runs entirely in the browser, and keeps your sightings on your own device. No accounts, no server.

**Live site**: https://adrien59cadri.github.io/living-patch/

## Run it

```bash
npm install     # installs everything, from the repo root
npm run dev     # then open the address it prints
```

## What it does

- **Species and relationships**: who eats, pollinates, shelters in or competes with whom, in plain words, with a source where one is recorded
- **What if it disappeared?**: follows the relationships outward to show what else could be lost
- **What should I plant?**: native plants ranked by how many animals rely on them
- **Search and filters**: form, habitat, area, keystone role, conservation and ecological status
- **Life list**: log sightings and track how well you know each species; export and restore from Settings
- **Offline**: after one visit the app works without a connection. Photos are kept once you have seen them

For shared instructions for Claude, Codex, Copilot and other assistants, see [CLAUDE.md](CLAUDE.md).

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Validate the data and build into `app/dist/` |
| `npm run preview` | Serve the build on http://localhost:4173/ |
| `npm run check` | Everything below except the browser tests, plus a build |
| `npm run lint` · `npm run test` · `npm run test:data` | Lint, app tests, data tool tests |
| `npm run test:e2e` | Browser tests, against the build |
| `npm run pack:validate` | Check all species and relationship data |

Offline support is only active in a build, so test it with `npm run build && npm run preview`.
Set `INCLUDE_DRAFTS=true` on `build` or `dev` to include draft packs, such as Florida.

## How it fits together

```
pack-tools/
  taxa.json            every species, once
  interactions.json    every link between them, once
  packs/               guides (the species of one region) and decks (a place to play)
  lib/schema.ts        the data format (types are inferred from it)
  lib/interactions.ts  the relationship verbs
build-dataset.js       validates everything and writes app/public/packs/
app/
  src/data/            joins the enabled packs into one dataset
  src/lib/impact.ts    "What if it disappeared?"
  src/lib/planting.ts  "What should I plant?"
  service-worker.js    offline support
```

To add species or relationships, see [pack-tools/README.md](pack-tools/README.md).

## Deployment

Pull requests and pushes run CI (data checks, lint, types, tests, build, browser tests). When it passes on `main`,
the site is deployed to GitHub Pages.
