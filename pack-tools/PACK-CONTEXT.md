# Writing packs with an AI assistant

The format is described in [README.md](README.md) and defined in `lib/schema.ts`. Look up verbs in
`lib/interactions.ts` and other terms in `lib/vocabulary.ts` as needed.

Rules that matter most:

1. Work in batches of 5–10 species.
2. Reuse the existing entry in `taxa.json` or `interactions.json` whenever it is already there.
3. The species that acts or benefits is the `source`.
4. Open the source and verify it supports the interaction. Include both `evidence` and `confidence`, even for inferred links. Copy quotes verbatim. If you cannot verify a source, omit the interaction.
5. Run `npm run pack:validate` after each batch.
