# Living Patch Roadmap

## Planned Features (Next Priority)

### 1. Plant Trait Expansion: Allergen & Reproduction Info
Extend plant species data with human health and reproduction information:
- Add allergen classification (highly allergenic, mildly allergenic, non-allergenic)
- Document mode of reproduction (seed, vegetative, fragmentation, etc.)
- Display on species cards to help users identify allergenic plants and understand plant strategies
- Support filtering by allergen status and reproduction type
- Cross-reference with related plants using same reproduction strategy

**Impact**: Provides practical information for users with allergies; enhances understanding of plant ecology and life strategies.

### 2. Organism Type Preferences & Settings Page
Allow users to customize which organism types to track and display:
- **Settings Page**: Add organism type toggles (Mammals, Birds, Reptiles, Amphibians, Insects, Plants, Fungi)
- **Quick Presets**: Provide preset configurations ("Birds Only", "Botanist", "Zoologist", "All Except Fungi", etc.)
- **Dynamic Filtering**: Filter species lists, forms, learn page, and life list based on enabled types
- **Smart Defaults**: Remember preferences across sessions; default to all types enabled
- **Data Preservation**: Keep sightings for disabled types; reappear when re-enabled
- **UX Guidance**: Show count of hidden sightings and helpful messages when type disabled

**Status**: Full implementation plan in `plan-organism-type-preferences.md`; ready for development (5.5d estimated effort)

**Use Cases**: Bird watchers (birds only), botanists (plants + fungi + insects), zoologists (all animals), pollinators (plants + insects + birds)

### 3. Data still to fill in
- **Relationships without a source**: `npm run pack:validate` prints how many are left
- **Native bullies** (`status: 'nb'`) and **harmless non-natives** (`status: 'nnna'`)
- **More keystone plants**: see `keystone-plants-ecoregion5.md` for the genera still missing
- **Fungi**: see `plan-fungi-support.md`

### 4. Build a Patch: shape the land (later)
See `game-plan.md` for how this fits the short, mid and long term.

Let players change the soil and land itself, so that species which could not live there before can move in.
- **Already there**: each puzzle is set in woods, meadow or by the creek, and species from elsewhere cost more (see `game-design.md`)
- **Land that changes**: let one patch hold more than one kind of land, so shaping it makes new species cheaper
- **Actions that cost a turn**: for example dig a pond, leave dead wood, let leaves lie, or stop mowing
- **New species open up**: a pond lets in frogs, dragonflies and duckweed; dead wood lets in woodpeckers and carpenter ants
- **Species change the land too**: beavers make ponds, and trees bring shade
- **Data**: `pack-tools/lib/vocabulary.ts` groups `habitat` into three kinds of land. Soil needs are not recorded yet and would need sources

**Impact**: Teaches that habitat comes first, and gives players something to plan beyond which card to add. Check by simulation that planning still beats random play.

### 5. Patches that are neighbors (later)
In the Beaver pond, life comes over from the creek and from other ponds. Those neighbors are written in the deck (`neighbors`). Ideas that build on it, none decided:
- **Your own patches as neighbors**: what thrives in one long game can come over to another, if it can travel there (`arrives`)
- **Moving plants yourself**: take some of a species with many in one patch and plant them in another. Real projects do this with care, so check sources first on which plants, how many and where from
- **A way in**: a stream that is blocked keeps fish out, and opening it lets them come
- **Seeds in the soil**: a short list per place, shown beforehand, that comes up when the ground dries or gets wet. Needs sources on which seeds last

### 6. More regions for the game
The Pennypack Creek valley is the focus for now. Each further region needs its own list of recorded species, like the `pennypack` deck in `pack-tools/packs/0-base.json`.
