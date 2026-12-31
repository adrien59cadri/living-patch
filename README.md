# LivingPatch

Explore the relationships between local species, record what you see outdoors, and try restoring a habitat in **Build a Patch**. The field guide and the game use the same ecological data.

[Open LivingPatch](https://adrien59cadri.github.io/living-patch/) · [How to play](https://adrien59cadri.github.io/living-patch/#/play/how) · [Roadmap](docs/roadmap.md)

## Explore

Follow the food chain of the day or [browse the catalog](https://adrien59cadri.github.io/living-patch/#/species). Filter by habitat, form, area, keystone role or conservation status. Open a species to see what it depends on, what could disappear with it and which sources support the relationships. The planting guide ranks native plants by the animals they support.

Eastern Pennsylvania is always available. Enable Maryland to Maine or France in Settings to expand the catalog. A species can occur in several regions and have a different ecological status in each.

## My Life List

Log a real-world sighting from a species page. Observations across months and years earn familiarity badges. Browse your history by species, tier or calendar, or check your statistics.

LivingPatch runs in the browser without an account. Sightings and games stay in this browser on this device. **Export your Life List in Settings before clearing site data or moving devices.** Restoring that file replaces your Life List. Game saves are separate and are outside the backup.

## Play

Start with the campaign. Spend effort to add species and care for the land, then end the turn to see what survives. A second food source can keep a whole chain alive when the first one disappears. The Play menu also offers Skirmish and its guided game.

| Mode | What to try |
|---|---|
| Daily patch | Solve a shared puzzle for the day, earn stars or practice on a random deal. |
| Long game | Work through four chapters, then keep tending the patch. |
| Let them come | Plant and manage habitat so animals can arrive on their own. The [map](https://adrien59cadri.github.io/living-patch/#/play/world) uses this mode. |

Play Lower and Upper Pennypack, Tinicum, Beaver pond, Meadow and Backyard wood in Pennsylvania, or enable France for the Élorn valley. Opening streams, sharing nursery plants and building wildlife corridors can help new games nearby.

Settings also offers two experiments. **Slower pace** limits new species per turn and gives plants time to mature. **Bring the creek back** is a six-mission campaign with its own saves.

## Run locally

Use Node.js 22 (the CI version) and npm. From the repository root run

```sh
npm install
npm run dev
```

Open the address printed by Vite. The root install also installs dependencies in `app/` and `pack-tools/`. Development startup and builds generate the data packs. After editing data, run `npm run bundle:packs` and reload. Use `INCLUDE_DRAFTS=true npm run dev` or `INCLUDE_DRAFTS=true npm run build` to include drafts such as Florida.

## Verify changes

| Root command | What it checks |
|---|---|
| `npm run check` | Instruction size, data validation, lint, app and data tests, type checking and production build |
| `npm run pack:validate` | Local data consistency and required evidence |
| `npm run lint`, `npm test`, `npm run test:data` | Individual checks for faster feedback |
| `npm run build && npm run preview` | Serve the production build from `app/dist/` at http://localhost:4173/ |
| `npm run e2e:local` | Build and run Playwright browser tests against preview |

Before the first browser test, run `(cd app && npx playwright install chromium)`. To check offline support, visit the production preview online first, then disconnect and reload. Photos are cached as you view them.

GitHub Actions checks pull requests and pushes to `main`. Successful builds on `main` deploy to GitHub Pages.

## Developer guides

- [Architecture and code paths](docs/implementation.md) and [save compatibility](docs/implementation.md#long-games-and-replay-versions)
- [Adding species, interactions and decks](pack-tools/README.md)
- [Simulation walkthrough and debug codes](docs/simulation.md) and [Life List behavior](docs/life-list.md)
- [Game rules and design decisions](docs/game-design.md) and [restoration research](docs/knowledge/README.md)
- [Shared instructions for assistants](CLAUDE.md)
