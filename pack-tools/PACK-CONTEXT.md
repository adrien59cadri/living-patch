# Writing packs with an AI assistant

The format is described in [README.md](README.md) and defined in `lib/schema.ts`. Give the assistant both, plus
`lib/interactions.ts` for the verbs and `lib/vocabulary.ts` for every other word.

Rules that matter most:

1. Work in batches of 5–10 species.
2. Reuse the existing entry in `taxa.json` or `interactions.json` whenever it is already there.
3. The species that acts or benefits is the `source`.
4. Quote a source word for word, and only after opening it. Otherwise leave `evidence` and `confidence` out.
5. Run `npm run pack:validate` after each batch.
