# Open datasets

Public datasets suggest what our data lacks, and a person or an agent decides. Run `npm run data:suggest`, explained in the [pack tools guide](../pack-tools/README.md). What we may use is in [licenses](licenses.md).

## Tried in December 2026

| Dataset | What it gives | License | Tried on our species | Verdict |
|---|---|---|---|---|
| [EltonTraits 1.0](https://doi.org/10.6084/m9.figshare.3559887.v1) | Share of each food in the diet of birds and mammals, and where birds feed: ground, bushes, canopy, water | CC0 | 204 of 232 found. Most of the rest have a newer scientific name. 3 MB | **First.** Checks `diet`, and shows gaps in food links |
| [HOSTS](https://data.nhm.ac.uk/dataset/hosts), Natural History Museum | Which plants caterpillars eat, 140,485 records | CC0 | 18 of 22 butterflies and moths found. It agrees with 39 of our links and has 115 more | **First.** Downloaded by hand: the site refuses scripts |
| [Global Biotic Interactions](https://www.globalbioticinteractions.org/data) | Who eats, pollinates or lives on whom, collected from many datasets | CC0 for the [collected files](https://zenodo.org/records/14640564). Credit each original dataset | 58 of 60 animals found. It agrees with 193 of our 411 links and has 913 more, some of them odd | **Second.** API for a few species, or a file of 3 GB |
| [Avian Diet Database](https://pmc.ncbi.nlm.nih.gov/articles/PMC8490446/) | Amounts of each food by study, season and place, mostly North American birds | To check | Not tried | **Second** |
| [AVONET](https://doi.org/10.6084/m9.figshare.16586228) | Habitat, food group and body size of all birds | None given on the download page | Not tried. 22 MB | To check |
| [eBird state summaries](https://www.birds.cornell.edu/home/us-state-level-conservation-data-summaries/), Cornell | How much of a bird's population a state holds, by season | [Own terms](https://ebird.org/about/products-access-terms-of-use): limits on number of species and on passing the data on | The page refuses scripts. The player can download the file | **Not used** without Cornell's written yes |
| [Kaggle bird dataset](https://www.kaggle.com/datasets/samuelayman/bird-dataset) | 950 photos with boxes around the birds, to train a computer | Apache 2.0 | Looked at its file list | **No.** No facts about species |
| [Virginia Tech's list](https://guides.lib.vt.edu/BIOL4404/Datasets) | Links to eBird, BirdLife, Avibase and re3data | | Read | Use re3data to look for more |
| [Pennsylvania plant list](https://www.naturalheritage.state.pa.us/PlantChecklist.html), Pennsylvania Natural Heritage Program | Native or introduced, newest scientific name and family for all 3,586 wild plants of the state | None stated. Facts with a credit, no text word for word | 129 of the 132 plants in our Pennsylvania guide found. The other three are a group of goldenrods, green algae and a garden forsythia. Two leads: stinging nettle and flowering dogwood | **Third.** All its facts. One [file](https://www.naturalheritage.state.pa.us/docs/PlantChecklist.txt), open to scripts |
| [Pennsylvania plant fact sheets](https://www.naturalheritage.state.pa.us/factsheets.aspx), same program | Habitat, threats and care of about 170 plants, most of them rare | None stated. Facts with a credit, no text word for word, no photos | Only 3 are ours: American holly, southern red oak, wild rice | As a source to cite, and for choosing rare plants. No reader needed |
| [Pennsylvania plant communities](https://www.naturalheritage.state.pa.us/Communities.aspx), same program | Which plants grow together, on which soil, for over 100 types of land | None stated. Facts with a credit, no text word for word | Not tried | **For the maps**: compare each place with its real community, and find plants that are missing |

The license of HOSTS is not in the files that one downloads. The museum's own record of the dataset says "Creative Commons CCZero" (read 29 December 2026).

**Look for more** where our data is thin, one good dataset for each: pollinators and their flowers, fish, amphibians and reptiles, seeds that animals spread, and French species. Add a row for each, also for those that are no use.

## Rules

- **A record is a lead, not yet a link.** A dataset may say that a hawk eats a mouse because of one stomach a century ago, in another country. Check that it is usual, and true in our region
- A new link still needs a source that says it. Prefer the original study with a quote.
- **License first**, by [our rules](licenses.md). Open: use and credit. None stated: only its facts, with a credit. Private: not used. AVONET and the Avian Diet Database wait until their license is found
- No access around a login or a refusal. A person may download a file that the terms allow
- **New links can change old deals and saved games.** They come in later pull requests of their own, by place, with the replay check
- **A dataset alone is not enough for a new link.** Find a page or study that says it. Until then the lead waits
