# LivingPatch – shared repository instructions

All assistants use this file and the existing project docs. Laptop, Claude Cloud and Copilot Cloud [share the work](docs/tasks.md#who-does-what). Keep shared rules here once. Do not create parallel agent instruction files or copy guidance between tools.

Keep always-loaded instructions (`CLAUDE.md` and `pack-tools/.instructions.md`) within **500 words and 60 lines combined**. Write short, direct rules. Link to details and examples instead of embedding them. Run `npm run check:instructions` after edits.

## Minimize tokens and model calls

- Start with the diff and a targeted search. Read only the relevant sections. Query large JSON files with a tool and return just the matching records or counts.
- Use existing commands for validation, formatting, data extraction and tests. Batch independent lookups and summarize results. Inspect detailed logs only where needed.
- Automate repetitive, deterministic work in scripts. Extend an existing script when possible. Keep one-off helpers temporary and commit reusable automation with the tools it serves.
- Reserve model calls for judgment, such as deciding whether a source supports a claim. Reuse verified findings across a batch. Never skip source review or required checks to save tokens.

## Before changing the project

Use the relevant [on-demand workflow](.claude/skills/) for data, catalog, simulation or balance work. For content research use [species](.claude/skills/species-research/SKILL.md) or [restoration projects](.claude/skills/project-research/SKILL.md). All agents share these files. Limit each skill to 400 words and 60 lines including a description of up to 35 words. See [pack inspectors](docs/implementation.md#inspect-source-packs).

- LivingPatch combines a species catalog, a personal Life List and Build a Patch. Consult the relevant section of [implementation notes](docs/implementation.md) for code paths and constraints. Ignore archived plans.
- Keep species data in the catalog and packs. Infer types from `pack-tools/lib/schema.ts` and reuse `pack-tools/lib/vocabulary.ts`.
- For data work, follow [pack instructions](pack-tools/.instructions.md). Preserve species IDs and aliases so links and saved sightings survive renames.
- Omit interactions without a verified source. After adding links, run `npm run check:online -- quotes --changed main` and check that each source supports the claim.
- For game rules, read [game design](docs/game-design.md). Saved games replay moves. Check whether a data or rule change alters old deals or outcomes and preserve prior behavior using the [implementation notes](docs/implementation.md#long-games-and-replay-versions). Update the design and [How to play](app/src/pages/HowToPlayPage.tsx) with rule changes.
- Check [research](docs/knowledge/README.md) before adding scenarios. Changes to deck species and interactions can affect replay too. Preserve all saves from rules 24 onward, except story campaign saves while it is in development.
- Run focused checks while working and `npm run check` from the root before pushing. Browser tests run separately with `npm run test:e2e` after a build.
