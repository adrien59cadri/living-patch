# LivingPatch Development Instructions

**Quick start for agents**: Read `context.md` first (2 min). Then refer to this file for detailed guidance.

**Project**: Personal ecological literacy tool for nature hobbyists in NE Pennsylvania.
**MVP Phase**: Read-only dataset explorer (local webapp, no server).
**Tech**: React 18 + TypeScript + Vite + TailwindCSS v4 + React Router v6.

## Quick Start
```bash
cd app
npm install  # If needed
npm run dev  # http://localhost:5173
```

## Directory Guide
- **`PLAN.md`**: Architecture and implementation plan
- **`TODO.md`**: Task checklist (current progress)
- **`MEMORY.md`**: Dev notes and conventions
- **`app-instructions.md`**: context for the app
- **`assistant-instructions.md`**: guidance for assistants
- **`app/src/`**: React application code
- **`livingpatch-mvp-dataset.json`**: Original dataset file (also copied to `app/src/data/dataset.json`)
- **`livingpatch-product-definition.md`**: Full product spec

## What Works (MVP Phase 1)
✅ Static JSON dataset (30 species + 8 groups, 50+ relationships)
✅ Full-text search (common name, latin name, description, all tags)
✅ Multi-select filters (form, season, habitat; combine with search)
✅ Species list with keystone badges
✅ Species detail card with:
  - Photo placeholder
  - Latin name (collapsible)
  - Functional description
  - Tags (form, habitat, diet, behavior, season)
  - Keystone role callout
  - Life stages (icons + months)
  - Relationships panel (grouped by symbiosis type; obligate pinned; max 6 per section)
✅ Navigation between list and detail pages
✅ Fully offline (no network requests)
✅ Zero external dependencies for data

## What's NOT in MVP
❌ Sighting logging (Phase 2)
❌ Life list / personal tracking (Phase 2)
❌ Multiple locations / areas (Phase 3)
❌ Photo identification (out of scope)
❌ Social features (ever)
❌ Accounts / server (until explicitly chosen)

## How To...

### Search and filter
- User types in search box (debounced 200ms)
- Full-text across: common_name, latin_name, functional_description, habitat, diet, behavior, season, form
- Click filter chips to toggle active filters
- Filters combine: "bird" AND "summer" returns summer-active birds
- "Clear filters" button resets all filters but keeps search

### View species relationships
- Click any species in list → DetailPage
- Scroll to "Ecological Relationships" section
- Grouped by type: Mutualism, Parasitism & Hosting, Predation, Commensalism, Competition, Related Species
- Obligate relationships pinned at top (e.g., Monarch → Common Milkweed marked obligate)
- Each related species is a clickable tile (unless it's a group)
- Max 6 tiles per section; "Show more" expands overflow

### Add a new species
1. Add entry to `livingpatch-mvp-dataset.json` (and sync to `app/src/data/dataset.json`)
2. Ensure `id` follows format: `type_common-name-slug`
3. Run `npm run dev` (data reloads on save)
4. Search/filter will find the new species immediately

### Add a new symbiosis relationship
1. Add entry to `symbiosis[]` array in dataset JSON
2. Reference existing species IDs in `members[]`
3. Set `obligate: true` if required relationship
4. DetailPage will show it in appropriate grouped section

### Change styling
1. Edit component `.tsx` files — add/modify Tailwind classes
2. Edit `src/index.css` only if adding global styles (rare)
3. Color scheme:
   - **Diagram forms (species categories)**: Pastel colors (bird=orange, plant=chartreuse, insect=coral, mammal=blue, amphibian=turquoise, reptile=lavender)
   - **Relationships**: Pastel colors by type (mutualism=chartreuse, predation=coral, parasitism=orange, competition=gray, commensalism=blue)
   - **UI**: Stone (neutrals), emerald (primary), amber (keystone/highlights)
4. Mobile-first: use `sm:`, `lg:` breakpoints as needed

### Debug
- Open browser DevTools → Console (should be empty)
- Check Network tab (should have zero requests after initial load)
- Offline mode (DevTools → Network → offline): app should work fully
- Search for console errors if behavior is unexpected

## Testing & Debugging Strategy

**When running tests during debugging, agents should select only the tests needed** rather than running the full suite. This provides faster feedback and clearer debugging focus.

### Test File Organization

**Unit Tests**
- Location: `app/src/__tests__/` (same tree as source)
- Run with: Vitest
- Pattern: Component `src/components/X.tsx` maps to test `src/__tests__/X.test.tsx`
- Files: `App.test.tsx`, and new test files for features/bugs you implement

**E2E Tests**
- Location: `app/e2e/` (separate folder)
- Run with: Playwright
- Files: `species-list.spec.ts` (list page workflows), `species-detail.spec.ts` (detail page workflows)
- Scope: Full user journeys (search, filter, navigate, relationship interactions)

### How to Select Tests

**For modifying a component**
```
Modified file: src/components/FilterPanel.tsx
→ Run unit test: npx vitest run src/__tests__/FilterPanel.test.tsx
→ Skip e2e unless FilterPanel is untested in e2e (check species-list.spec.ts)
```

**For modifying library code** (e.g., `src/lib/filters.ts`)
```
Modified file: src/lib/filters.ts
→ Find which tests import from filters (grep 'filters' in __tests__/)
→ Run matching test file(s)
→ Example: FilterPanel.test.tsx likely uses filterSpecies()
```

**For fixing a user-facing bug**
```
Bug: "Search doesn't find species by common name"
→ Run unit tests: npx vitest run src/__tests__/SpeciesList.test.tsx (if exists)
→ Then run e2e: npx playwright test app/e2e/species-list.spec.ts
→ (E2E validates the full search workflow end-to-end)
```

### Test Execution Priority

1. **Run unit tests first** (fast, seconds)
   - Isolates logic to specific component or library function
   - Fast feedback for development
   - Use: `npx vitest run src/__tests__/<ComponentName>.test.tsx`

2. **Run e2e tests if:**
   - Unit tests pass AND
   - Change affects critical user workflows (search, filter, navigation, relationships), OR
   - Bug involves cross-component integration
   - Use: `npx playwright test app/e2e/<test-name>.spec.ts`

3. **Skip e2e tests if:**
   - Only fixing small component styling/props
   - Only fixing type errors (no logic change)
   - Unit tests already cover the change

### Available Test Commands

**All unit tests (one-time run)**
```bash
npm run test                              # from root or app/
```

**Single unit test file**
```bash
cd app && npx vitest run src/__tests__/App.test.tsx
```

**Unit tests with watch mode** (active development)
```bash
npm run test:watch                        # from root or app/
```

**All e2e tests**
```bash
npm run test:e2e                          # from root or app/
```

**Single e2e test file**
```bash
cd app && npx playwright test app/e2e/species-list.spec.ts
```

**Unit tests with coverage report**
```bash
npm run test:coverage                     # from root or app/
```

### Example Debug Workflow

**Scenario**: User reports that clicking a species in the list doesn't navigate to detail page.

```bash
# 1. Identify modified file: src/components/SpeciesList.tsx (contains click handler)
# 2. Run unit tests for SpeciesList (check logic, rendering, click events)
cd app && npx vitest run src/__tests__/SpeciesList.test.tsx

# 3. If unit tests pass, run e2e to validate the full navigation flow
cd app && npx playwright test app/e2e/species-list.spec.ts

# 4. If e2e tests fail, check:
#    - React Router Link component in SpeciesList
#    - species ID format in URL
#    - DetailPage route matching
```

## Git & Commit Strategy

**IMPORTANT: Only commit code YOU changed, not other unrelated changes in the working directory.**

When finishing a task, check what you actually modified and commit only those changes.

### Before Committing

1. **Check what changed**:
   ```bash
   git diff --stat        # Summary of modified files
   git diff               # Full diff of all changes
   git status             # List untracked/modified files
   ```

2. **Verify changes match the task**:
   ```
   Task: "Add habitat filter to FilterPanel"
   Expected changes:
     - app/src/components/FilterPanel.tsx (add habitat chip UI)
     - app/src/lib/filters.ts (add habitat filter logic)
     - Maybe: app/src/__tests__/FilterPanel.test.tsx (add tests)
   
   Files you should commit: Only the above 3 files
   Files you should NOT commit:
     - app/src/App.tsx (if you didn't change it)
     - app/src/components/OtherComponent.tsx (unrelated)
     - app/e2e/*.spec.ts (unless you modified those for this feature)
   ```

3. **Stage only relevant files**:
   ```bash
   # Option A: Stage specific files (PREFERRED for focused commits)
   git add app/src/components/FilterPanel.tsx
   git add app/src/lib/filters.ts
   git add app/src/__tests__/FilterPanel.test.tsx
   
   # Option B: Stage with git add -p (interactive, line-by-line)
   git add -p                # Choose which hunks/lines to stage
   
   # AVOID: git add -A (stages ALL changes, including unrelated ones)
   ```

4. **Review staged changes before committing**:
   ```bash
   git diff --staged       # See exactly what will be committed
   ```

### Focused Commit Examples

**✅ GOOD: Focused commit with clear message**
```bash
git add app/src/components/FilterPanel.tsx
git add app/src/lib/filters.ts
git add app/src/__tests__/FilterPanel.test.tsx
git commit -m "feat: add habitat filter to FilterPanel

FilterPanel.tsx:
- Added habitat chip UI matching existing form/season filter pattern
- Chips toggle habitat filter on/off

filters.ts:
- Add getHabitatOptions() function to extract unique habitats
- Update filterSpecies() to include habitat in filter logic

FilterPanel.test.tsx:
- Test habitat chips render correctly
- Test clicking chip applies filter"
```

**❌ BAD: Mixed/unrelated changes in one commit**
```bash
git add -A              # Oops! This includes 5+ unrelated files
git commit -m "updates"
# Commit message doesn't explain what changed
# 50 lines changed across unrelated components
# Hard to review, hard to revert if needed
```

**❌ BAD: Committing changes you didn't make**
```bash
# You only added FilterPanel habitat filter
# But git status shows:
#   modified: App.tsx (pre-existing change from someone else)
#   modified: SpeciesCard.tsx (pre-existing cleanup)
# 
# DON'T do: git add -A && git commit -m "habitat filter"
# INSTEAD:
git add app/src/components/FilterPanel.tsx
git add app/src/lib/filters.ts
# Only stage YOUR changes
```

### When You Find Unrelated Changes

**Scenario**: You run `git status` and see files you didn't modify.

**Option 1: Leave them for next task**
```bash
# Just commit YOUR changes
git add app/src/components/MyComponent.tsx
git commit -m "feat: my feature"

# Other modified files stay in working directory
# Someone else can commit them, or ignore them
```

**Option 2: Ask before committing**
```bash
User: "I see FilterPanel.tsx modified. Did you change it?"
Agent: "No, I only changed SpeciesCard.tsx for this task. FilterPanel.tsx was pre-modified."
User: "Skip FilterPanel then, only commit SpeciesCard."
```

**Option 3: Stash unrelated changes (if you want clean state)**
```bash
git stash               # Temporarily save unrelated changes
git add app/src/components/MyComponent.tsx
git commit -m "feat: my feature"
git stash pop           # Restore stashed changes (user can deal with them)
```

### Commit Message Format

Use conventional commits:
```
<type>: <short description>

<optional body with details>
```

**Types**:
- `feat`: New feature
- `fix`: Bug fix
- `refactor`: Code structure change (no behavior change)
- `test`: Add/modify tests
- `docs`: Documentation
- `chore`: Maintenance (cleanup, deps)
- `style`: Formatting/styling only

**Examples**:
```
feat: add habitat filter to FilterPanel

fix: prevent species navigation bug on detail page

refactor: extract filterSpecies logic to separate function

test: add unit tests for FilterPanel habitat filter
```

## Code Principles
1. **Types**: Strict TypeScript; no `any` types; interfaces in `src/types/index.ts`
2. **Data**: Static JSON, indexed into Maps for O(1) lookups; never refetch
3. **Components**: Functional React with hooks; <300 LOC per file
4. **Testing**: Manual E2E in browser for now (test search, filters, navigation, offline)
5. **Naming**: Domain-specific (SpeciesCard not DetailView, RelationshipTile not LinkCard)

## Performance Notes
- Data loaded once at startup; O(1) lookups via Map objects
- `filterSpecies()` is O(n) but acceptable for 30–40 species
- `useDataset()` hook exposes pre-indexed data; use it everywhere
- `useMemo()` wraps filtered results to avoid re-filtering on every render
- No infinite loops or circular dependencies

## Accessibility
- Buttons have `aria-label` if icon-only
- Links have descriptive text (not "click here")
- Semantic HTML: `<header>`, `<main>`, `<button>`, `<a>` tags
- Keyboard navigation: Tab through buttons, Enter to activate
- Color not the only signal (use icons, text, borders)

## Deployment (Future)
- `npm run build` → `dist/`
- Host on static host (Netlify, Verge, GitHub Pages)
- Works from `file://` URLs too (HashRouter + no server dependency)
- Consider PWA manifest for install-to-home-screen

## What to Avoid
- ❌ `import * as` from large modules (explicit imports)
- ❌ Inline styles (use Tailwind classes)
- ❌ Global state (use React hooks for local state only; Phase 2 will use Zustand)
- ❌ External API calls (ever)
- ❌ Database queries (data is static)
- ❌ SSR / Next.js / server-side rendering (local webapp only)

## Next Steps (If Continuing)
1. **Polish**: responsive design, transitions, accessibility audit
2. **Phase 2**: localStorage sighting logging, life list, familiarity tiers
3. **Phase 3**: user-defined areas, area-based comparisons
4. **PWA**: manifest, service worker, install prompt
5. **Mobile**: React Native bridge (keep data layer clean)

## Questions?
Check relevant MD files first:
- **Architecture**: PLAN.md
- **Current status**: TODO.md
- **Conventions**: MEMORY.md
- **Product spec**: livingpatch-product-definition.md
