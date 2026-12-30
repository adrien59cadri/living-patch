# Supporting threatened life: proposal

**Draft, not a game rule.** Count globally assessed species, not Pennsylvania legal status; local status and global risk answer different questions. Do not equate Near Threatened with threatened. Use IUCN categories only after the status check below is complete. A missing or unverified status is unknown, not safe.

## What the player sees

```mermaid
flowchart TD
  A["Achievements · Supporting life<br/>2 globally threatened kinds"] --> B["American chestnut · Critically Endangered<br/>Doing well at a chapter ending"]
  A --> C["Another kind · Vulnerable<br/>Doing well at a chapter ending"]
  A --> D["This is a game, not a count of animals saved.<br/>Help protect and restore habitat →"]
```

Illustration only; names and totals are not a real save. A patch with no qualifying species says “No globally threatened kinds counted here yet,” not “failed.” Names link to the encyclopedia, not to sensitive locations.

## Counting

- At each completed chapter, count a species if it is in the patch and meets the existing thriving test at that point. A passing visitor does not count. For a chapterless daily or Practice game, check at the end of the game instead.
- Count each qualifying species once overall across available campaign and Skirmish saves, even if it thrives in several patches or chapters. Show the named species and the count; do not make a rarer species worth more points. Near Threatened is shown separately, not added to the threatened total.
- Reconstruct chapter endings from replayed moves and the saved rules, without changing deals, moves or old saves. If a save cannot replay, say its contribution is unknown rather than zero. [Long saves](../app/src/lib/gameStorage.ts) keep moves for the current game at each place, and [campaign replay](../app/src/lib/campaign.ts) uses those moves. Daily progress is kept for the current day; best scores and [records](../app/src/lib/recordStore.ts) do not retain species. Replaced or deleted games cannot be reconstructed, so do not claim a lifetime total.
- Show this in achievements, separately from existing scores. Link to evidence-backed habitat and conservation work rather than suggesting that playing saves a wild animal.

## Status check in progress

On 30 December 2026, all 57 catalog taxa marked Near Threatened or worse were checked against the Red List. Of 56 with a global assessment found, 54 matched and two differed. The remaining taxon has a European assessment but no global assessment found. These are status categories, not copied assessment records. IUCN's [terms](https://www.iucnredlist.org/terms/terms-of-use) distinguish unrestricted use of categories associated with names from other Red List data and restrict redistribution of the latter. An asterisk marks assessments that IUCN says need updating.

| Catalog taxon | Catalog | Global assessment |
|---|---|---|
| Eastern hemlock | NT | [NT](https://www.iucnredlist.org/species/42431/2979676), 2011* |
| Little brown bat | EN | [EN](https://www.iucnredlist.org/species/14176/208031565), assessed 2018 |
| Loggerhead shrike | NT | [NT](https://www.iucnredlist.org/species/22705042/179538598), assessed 2020 |
| Piping plover | NT | [NT](https://www.iucnredlist.org/species/22693811/182083944), assessed 2020 |
| Indiana bat | NT | [NT](https://www.iucnredlist.org/species/14136/22053184), assessed 2016 |
| Northern long-eared bat | NT | [NT](https://www.iucnredlist.org/species/14201/22064312), assessed 2018 |
| *Neotoma magister* | NT | [NT](https://www.iucnredlist.org/species/14581/22370861), 2024 |
| *Myotis leibii* | EN | [EN](https://www.iucnredlist.org/species/14172/22055716), 2018 |
| *Bombus affinis* | CR | [CR](https://www.iucnredlist.org/species/44937399/46440196), 2014* |
| *Bombus pensylvanicus* | VU | [VU](https://www.iucnredlist.org/species/21215172/21215281), 2014* |
| *Bombus fervidus* | VU | [VU](https://www.iucnredlist.org/species/21215132/21215225), 2014* |
| *Bombus terricola* | VU | [VU](https://www.iucnredlist.org/species/44937505/46440206), 2014* |
| *Erinaceus europaeus* | NT | [NT](https://www.iucnredlist.org/species/29650/213411773), 2023 |
| *Podomys floridanus* | NT | [NT](https://www.iucnredlist.org/species/17830/22339074), 2017 |
| *Spilogale putorius* | VU | [VU](https://www.iucnredlist.org/species/41636/45211474), 2015* |
| *Colinus virginianus* | NT | [NT](https://www.iucnredlist.org/species/22728956/178045540), 2021 |
| *Sturnella magna* | NT | [NT](https://www.iucnredlist.org/species/22735434/179984605), 2020 |
| *Peucaea aestivalis* | NT | [NT](https://www.iucnredlist.org/species/22721256/179939235), 2020 |
| *Charadrius vociferus* | NT | [NT](https://www.iucnredlist.org/species/22693777/256247816), 2024 |
| *Sceloporus woodi* | NT | [NT](https://www.iucnredlist.org/species/64160/12742089), 2007* |
| *Plestiodon reynoldsi* | VU | [VU](https://www.iucnredlist.org/species/14564/104767069), 2007* |
| *Gopherus polyphemus* | CR | [CR](https://www.iucnredlist.org/species/9403/3151418), 2024 |
| *Kinosternon baurii* | NT | [NT](https://www.iucnredlist.org/species/163429/251955369), 2023 |
| *Malaclemys terrapin* | VU | [VU](https://www.iucnredlist.org/species/12695/507698), 2018 |
| *Clemmys guttata* | EN | [EN](https://www.iucnredlist.org/species/4968/97411228), 2010* |
| *Macrochelys temminckii* | EN | [EN](https://www.iucnredlist.org/species/232775771/507158), 2023 |
| *Rana capito* | VU | [VU](https://www.iucnredlist.org/species/58564/118981594), 2021; IUCN uses *Lithobates capito* |
| *Notophthalmus perstriatus* | NT | [NT](https://www.iucnredlist.org/species/14872/118973947), 2021 |
| *Ambystoma cingulatum* | EN | [EN](https://www.iucnredlist.org/species/1099/118971595), 2021 |
| *Cryptobranchus alleganiensis* | VU | [VU](https://www.iucnredlist.org/species/59077/82473431), 2021 |
| *Pinus palustris* | EN | [EN](https://www.iucnredlist.org/species/39068/2886222), 2011* |
| *Terrapene carolina* | VU | [VU](https://www.iucnredlist.org/species/21641/97428179), 2010* |
| *Glyptemys insculpta* | EN | [EN](https://www.iucnredlist.org/species/4965/97416259), 2010* |
| *Castanea dentata* | CR | [CR](https://www.iucnredlist.org/species/62004455/62004469), 2018 |
| *Fraxinus americana* | CR | [CR](https://www.iucnredlist.org/species/61918430/61918432), 2017 |
| *Fratercula arctica* | VU | [VU](https://www.iucnredlist.org/species/22694927/132581443), 2018; the [2020 European assessment](https://www.iucnredlist.org/species/22694927/166290968) is EN, not global |
| *Somateria mollissima* | NT | [NT](https://www.iucnredlist.org/species/22680405/132525971), 2018 |
| *Calidris canutus* | NT | [NT](https://www.iucnredlist.org/species/22693363/154080160), 2024 |
| *Arenaria interpres* | NT | [NT](https://www.iucnredlist.org/species/22693336/254413189), 2024 |
| *Ammospiza caudacuta* | EN | [EN](https://www.iucnredlist.org/species/22721129/180407945), 2020 |
| *Salmo salar* | NT | [NT](https://www.iucnredlist.org/species/19855/67373433), 2022 |
| *Limulus polyphemus* | VU | [VU](https://www.iucnredlist.org/species/11987/80159830), 2016 |
| *Quiscalus quiscula* | NT | [NT](https://www.iucnredlist.org/species/22724320/131484290), 2018 |
| *Caretta caretta* | VU | [VU](https://www.iucnredlist.org/species/3897/119333622), 2015* |
| *Anguilla rostrata* | EN | [EN](https://www.iucnredlist.org/species/191108/129638652), 2020 |
| *Chaetura pelagica* | VU | [VU](https://www.iucnredlist.org/species/22686709/131792415), 2018 |
| *Anaxyrus fowleri* | NT | [LC](https://www.iucnredlist.org/species/54640/196333508), 2021 — differs |
| *Fraxinus excelsior* | NT | [NT](https://www.iucnredlist.org/species/203367/67807718), 2017 |
| *Lutra lutra* | NT | [NT](https://www.iucnredlist.org/species/12419/218069689), 2020 |
| *Oryctolagus cuniculus* | NT | [EN](https://www.iucnredlist.org/species/41291/170619657), 2018 — differs |
| *Sylvia undata* | NT | [NT](https://www.iucnredlist.org/species/22716984/205920935), 2022; IUCN uses *Curruca undata* |
| *Anguilla anguilla* | CR | [CR](https://www.iucnredlist.org/species/60344/152845178), 2018 |
| *Lampetra planeri* | NT | [NT](https://www.iucnredlist.org/species/11213/135088684), 2023 |
| *Margaritifera margaritifera* | EN | [EN](https://www.iucnredlist.org/species/12799/128686456), 2010* |
| *Salamandra salamandra* | VU | [VU](https://www.iucnredlist.org/species/59467/219148292), 2022 |
| *Lucanus cervus* | NT | Global not found; [Europe NT](https://www.iucnredlist.org/species/239951016/213072777), 2023 |
| *Cerambyx cerdo* | VU | [VU](https://www.iucnredlist.org/species/4166/10503380), 1996* |

For *Lucanus cervus*, the [Mediterranean assessment](https://www.iucnredlist.org/species/157554/44186100) is LC; neither regional assessment establishes its global category.

Pennsylvania Natural Heritage Program publishes a [state list](https://naturalheritage.dcnr.pa.gov/SpeciesFeatures.aspx) and describes its [data access](https://naturalheritage.dcnr.pa.gov/Data.aspx). The [project license decision](licenses.md#sites-with-their-own-rules) permits credited facts, not copying its list or exact locations. This proposal does not import it.

**Before building:** resolve the two discrepancies, taxonomic differences and outdated assessments, verify what chapter snapshots old saves can actually reconstruct, and agree on the score's scope. IUCN search and API require an account or token; public assessment pages remain viewable individually.
