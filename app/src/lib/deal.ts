/** Deals a board from a seed: the species, their links, the invaders and what goes wrong. */
import { giversOf } from './givers';
import { INTERACTION_VERBS, wordsOf } from '../../../pack-tools/lib/interactions';
import type { InteractionVerb } from '../../../pack-tools/lib/interactions';
import type { Deck, Species, Symbiosis } from '../types';
import type { Board, DeckRules, Invader, Link, Need, Neighbor, SoftNeed } from './board';
import { chaptersOf } from './chapters';
import { bankMixPlants } from './bankMix';
import { PLANT_FORMS } from './designTokens';
import { inletLife } from './fishing';
import { DRY_BANK_TREES } from './dryCreek';
import { isThreatened, likesWetGround, livesInPond, livesOnlyInPond, wayOf } from './ground';
import { DEEP_SHADE, OPEN, atHomeInField, growthFit, isFloorPlant, isOpenLife, isShadePlant } from './land';
import { MOST_DEER, STARTING_HERD } from './herd';
import { dealOf, invasionInterval, levelOf, troubleAt } from './level';
import { DECK_SIZE, DRIVES_PEST_OUT, HEDGE_KINDS, INVADERS_ARRIVE, LIVING_BANK, LONG_DECK_SIZE, MOST_DISCOVERIES, POND_PLANTS, ROOM, SETBACK_STRIKES } from './numbers';
import { seededRandom } from './random';
import { DRY_CREEK_DEAL_RULES, DRY_CREEK_RULES, LONG_RULES, PATCH_PRESSURE_RULES, STORY_BANK_MIX_RULES, STORY_CREEK_NO_BEAVERS_RULES, playable } from './rules';
import { pillarsOf } from './score';
import { SETBACKS } from './setbacks';
import { belongsIn, settingById } from './settings';
import { settlementChapters } from './settlement';
import { SLOW_DEER, isSlowSeed } from './slow';
import { MEADOW, POND, atHomeAt, fitAt } from './water';
import { WISH_KINDS, isInGroup } from './wishes';
import type { GroupId, Wish, WishKind } from './wishes';

/** In shady woods, at least this many plants that grow in deep shade are dealt. Half as many in a daily game */
const SHADE_PLANTS = 16;

const STARTING_PLANTS = 4;
const MIN_PLANTS = 20;
/** Plants that only come with the third chapter, on top of the cards (rules 14) */
const LATER_PLANTS = 10;
/** A field is dealt at least this many kinds of grass and wildflowers, or trees and animals fill the cards */
const FIELD_PLANTS = 10;
/** How much less often food from another kind of land is dealt */
const AWAY_ODDS = 3;
/** An animal that eats the pest of the day is among this many first cards */
const EATER_WITHIN = 12;
/** How much more often familiar food is dealt than food most people could only recognise */
const UNFAMILIAR_ODDS = 3;

/** Ways of eating that leave fewer behind. Taking seeds, fruit, nectar or pollen does a plant no harm */
const WEARING_VERBS = new Set<InteractionVerb>(['eats', 'eats_plant', 'drinks_sap', 'raises_young_on']);

const FOOD_VERBS = new Set<InteractionVerb>([
  'eats', 'eats_plant', 'eats_seeds', 'eats_fruit', 'sips_nectar', 'drinks_sap', 'raises_young_on',
  'pollinates', 'parasitizes', 'decomposes',
]);

/** Days since 1970 for a daily seed, or null for a random one. */
function dayNumber(seed: string): number | null {
  const day = /^\d{4}-\d{2}-\d{2}/.exec(seed);
  const days = day ? Date.parse(day[0]) / 86_400_000 : NaN;
  return Number.isNaN(days) ? null : days;
}

function collectNeeds(id: string, symbiosis: Symbiosis[]): Need[] {
  const food = new Set<string>();
  const critical = new Map<InteractionVerb, Set<string>>();
  for (const sym of symbiosis) {
    if (sym.source !== id) continue;
    if (FOOD_VERBS.has(sym.verb)) sym.targets.forEach(t => food.add(t));
    if (sym.strength === 'critical' && INTERACTION_VERBS[sym.verb].dependency !== 'none') {
      const providers = critical.get(sym.verb) ?? new Set<string>();
      sym.targets.forEach(t => providers.add(t));
      critical.set(sym.verb, providers);
    }
  }
  if (food.size === 0) return [];
  return [
    { kind: 'food', phrase: 'finds food in', providers: [...food] },
    ...[...critical].map(([verb, providers]): Need => ({
      kind: 'critical', phrase: INTERACTION_VERBS[verb].label, providers: [...providers], ...(verb === 'uses_home_made_by' && { isHome: true }),
    })),
  ];
}

const HOME_VERBS = new Set<InteractionVerb>(['nests_in', 'uses_home_made_by', 'uses_habitat_made_by', 'shelters_in']);

/** Only what this game has: a need that nothing here could meet would put an animal at risk for good */
function collectSoft(id: string, symbiosis: Symbiosis[], isHere: (id: string) => boolean): SoftNeed[] {
  const own = symbiosis.filter(s => s.source === id);
  const providersOf = (links: Symbiosis[]) => [...new Set(links.filter(s => s.strength !== 'incidental').flatMap(s => s.targets))].filter(isHere);
  const homes = own.filter(s => HOME_VERBS.has(s.verb));
  return [
    { kind: 'food' as const, providers: providersOf(own.filter(s => FOOD_VERBS.has(s.verb))) },
    // A home it can't live without is a need of its own already
    { kind: 'home' as const, providers: homes.some(s => s.strength === 'critical') ? [] : providersOf(homes) },
  ].filter(n => n.providers.length > 0);
}

/** How much a wish asks for */
const WISHED_GROUP = 5;
const WISHED_HUNTERS = 4;
const WISHED_DEER = 3;
const WISHED_ANIMALS = 8;
/** A wished-for animal is among this many first cards, so there is time to prepare for it */
const WISH_WITHIN = 24;
/** Insects and spiders matter as much, but few people long for one */
export const WORTH_WISHING_FOR = /^(bird|mammal|reptile|amphibian|fish)_/;

/** The wish for a patch. Kinds take turns; one that this deck is too thin for makes way for another. */
function wishFor(day: number | null, random: () => number, deck: string[], depth: Map<string, number>, atHome: (id: string) => boolean, hasGrazer: boolean): Wish | null {
  const first = day ?? Math.floor(random() * WISH_KINDS.length);
  const pick = <T,>(items: T[]): T | undefined => items[Math.floor(random() * items.length)];
  const make = (kind: WishKind): Wish | null => {
    switch (kind) {
      case 'bring': {
        const hunters = deck.slice(0, WISH_WITHIN).filter(id => depth.get(id)! >= 2 && WORTH_WISHING_FOR.test(id));
        const id = pick(hunters.filter(atHome)) ?? pick(hunters);
        return id ? { kind, id } : null;
      }
      case 'group': {
        const group = pick((['bird', 'mammal', 'insect'] as GroupId[]).filter(g => deck.filter(id => isInGroup(id, g)).length >= WISHED_GROUP + 2));
        return group ? { kind, group, count: WISHED_GROUP } : null;
      }
      case 'hunters': return deck.filter(id => depth.get(id)! >= 2).length >= WISHED_HUNTERS * 2 ? { kind, count: WISHED_HUNTERS } : null;
      case 'few_deer': return { kind, most: WISHED_DEER };
      case 'no_cull': return { kind, animals: WISHED_ANIMALS };
    }
  };
  // By twos, so that the stand-in is not what tomorrow brings
  for (let i = 0; i < WISH_KINDS.length; i++) {
    const kind = WISH_KINDS[(first + 2 * i) % WISH_KINDS.length];
    if (!hasGrazer && (kind === 'few_deer' || kind === 'no_cull')) continue;
    const wish = make(kind);
    if (wish) return wish;
  }
  return null;
}

/** The full local web before habitat and random card selection. Shared with deck inspection. */
export function deckWeb(local: Species[], allSymbiosis: Symbiosis[], grazer?: string, settlement?: Deck['settlement']) {
  const byId = new Map(local.map(s => [s.id, s]));
  // A link to a group ("Milkweeds") is a link to each member.
  const symbiosis = allSymbiosis.map(sym => ({
    ...sym,
    targets: sym.targets
      .flatMap(t => (byId.has(t) ? [t] : local.filter(s => s.taxonomic_group === t).map(s => s.id)))
      .filter(t => t !== sym.source),
  }));

  // The deer are already here, as the herd
  const available = local.filter(s => !s.status && s.id !== grazer);
  const plants = new Set(available.filter(s => PLANT_FORMS.has(s.form)).map(s => s.id));
  const needs = new Map<string, Need[]>();
  for (const s of available) {
    if (PLANT_FORMS.has(s.form)) continue;
    const own = collectNeeds(s.id, symbiosis);
    // Plankton renews with the tide. It is not a card or a counted species.
    if (settlement?.plankton[s.id]) needs.set(s.id, own.filter(n => n.kind !== 'food'));
    else if (own.length > 0) needs.set(s.id, own);
  }

  // How many steps above the plants each animal sits. Animals that can never be fed get no depth.
  const depth = new Map<string, number>([...plants].map(id => [id, 0]));
  for (let level = 1, grew = true; grew; level++) {
    grew = false;
    const ready = [...needs].filter(([id, own]) => !depth.has(id) && own.every(n => n.providers.some(p => depth.has(p))));
    for (const [id] of ready) {
      depth.set(id, level);
      grew = true;
    }
  }

  return { byId, symbiosis, available, plants, needs, depth };
}

/** One link for each pair: the first that the data has */
function linksAmong(symbiosis: Symbiosis[], chosen: Set<string>): Link[] {
  const links = new Map<string, Link>();
  for (const sym of symbiosis) {
    const { source, targets, verb } = sym;
    if (verb === 'suppresses' || !chosen.has(source)) continue;
    for (const target of targets) {
      const key = [source, target].sort().join('|');
      if (chosen.has(target) && !links.has(key)) {
        links.set(key, { from: source, to: target, words: wordsOf(sym) });
      }
    }
  }
  return [...links.values()];
}

/** What each animal eats up */
function eatsAmong(symbiosis: Symbiosis[], needs: Map<string, Need[]>, chosen: Set<string>): Map<string, string[]> {
  const eats = new Map<string, string[]>();
  for (const { source, targets, verb, takes } of symbiosis) {
    // Droppings are not a bite out of whoever left them
    if (takes?.every(part => part === 'droppings') || !WEARING_VERBS.has(verb) || !needs.has(source) || !chosen.has(source)) continue;
    eats.set(source, [...new Set([...(eats.get(source) ?? []), ...targets.filter(t => chosen.has(t))])]);
  }
  return eats;
}

/** The cards that feed these animals, and what those need themselves, in the order they are needed. Adds them to what is here */
function foodOf(brought: string[], deck: string[], isHere: Set<string>, needs: Map<string, Need[]>, depth: Map<string, number>): string[] {
  const first: string[] = [];
  const bringFood = (id: string) => (needs.get(id) ?? []).forEach(({ providers }) => {
    if (providers.some(p => isHere.has(p))) return;
    const [food] = providers.filter(p => deck.includes(p) && depth.get(p)! < depth.get(id)!).sort((a, b) => depth.get(a)! - depth.get(b)!);
    if (!food) return;
    isHere.add(food);
    bringFood(food);
    first.push(food);
  });
  brought.forEach(bringFood);
  return first;
}

interface ToCome {
  invaders: Omit<Invader, 'arrives'>[];
  invadersByDay: Omit<Invader, 'arrives'>[];
  firstInvader: number;
  /** Those that grow here already */
  weeds: string[];
  symbiosis: Symbiosis[];
  atHome: (id: string) => boolean;
  day: number | null;
  landCount: number;
  isLong: boolean;
  random: () => number;
}

/** The invaders of this deal, in the order they come */
function invadersToCome({ invaders, invadersByDay, firstInvader, weeds, symbiosis, atHome, day, landCount, isLong, random }: ToCome): Omit<Invader, 'arrives'>[] {
  // Half the list apart, so today's second is not tomorrow's first
  const coming: Omit<Invader, 'arrives'>[] = [...new Set([0, Math.floor(invadersByDay.length / 2)])]
    .flatMap(apart => invadersByDay[(firstInvader + apart) % invadersByDay.length] ?? []);

  // On some days a pest of the trees of this land takes the place of one invasive plant. Never two days
  // running, and not each time where there is only one, or it would soon be dull
  const pests = invaders.filter(i => !PLANT_FORMS.has(i.species.form) && i.targets.some(atHome));
  const eatersOfPest = (id: string) => [...new Set(symbiosis.filter(x => FOOD_VERBS.has(x.verb) && x.targets.includes(id)).map(x => x.source))];
  const turns = Math.max(2, pests.length);
  const pest = (day ?? Math.floor(random() * 2)) % 2 === 1
    ? pests[(day === null ? Math.floor(random() * turns) : Math.floor(day / (2 * landCount))) % turns] : undefined;
  if (pest && coming.length > 1 && !isLong) {
    const { species, targets } = pest;
    coming[1] = { species, targets, pest: { eatenBy: eatersOfPest(species.id) } };
    if (random() < 0.5) coming.reverse();
  }
  if (isLong) {
    // All of them come, one after another, with a pest after every two plants
    const plantsFirst = invadersByDay.map((_, i) => invadersByDay[(firstInvader + i) % invadersByDay.length]);
    const pestsToo = pests.map(({ species, targets }) => ({ species, targets, pest: { eatenBy: eatersOfPest(species.id) } }));
    coming.splice(0, coming.length, ...plantsFirst.flatMap((p, i) => (i % 2 === 1 && pestsToo[(i - 1) / 2] ? [p, pestsToo[(i - 1) / 2]] : [p])));
  }
  // What grows here already comes first, so a daily game has those and no others
  if (weeds.length > 0) {
    const rest = coming.filter(i => !weeds.includes(i.species.id));
    coming.splice(0, coming.length, ...weeds.map(id => invadersByDay.find(i => i.species.id === id)!), ...(isLong ? rest : rest.filter(i => i.pest)));
  }
  return coming;
}

interface ToOrder {
  cards: string[];
  isHere: string[];
  coming: Omit<Invader, 'arrives'>[];
  builders: string[];
  brought: string[];
  /** Whether it can live on the ground as it is now, where that changes */
  isReady: ((id: string) => boolean) | null;
  isDiscovery: (id: string) => boolean;
  needs: Map<string, Need[]>;
  depth: Map<string, number>;
  random: () => number;
}

/** The order in which the cards are dealt */
function inOrder({ cards, isHere, coming, builders, brought, isReady, isDiscovery, needs, depth, random }: ToOrder): string[] {
  // Plants and plant eaters tend to turn up first, hunters later. Little-known species wait until the game is under way.
  const deck = cards
    .map(id => ({ id, at: (isDiscovery(id) ? 0.25 + random() * 0.75 : random()) + depth.get(id)! * 0.08 }))
    .sort((a, b) => a.at - b.at)
    .map(({ id }) => id);
  // Something that eats a pest is among the first cards, or it would come too late to matter
  for (const { pest } of coming) {
    const first = deck.findIndex(id => pest?.eatenBy.includes(id));
    if (first >= EATER_WITHIN) deck.splice(Math.floor(random() * EATER_WITHIN), 0, ...deck.splice(first, 1));
  }

  for (const id of builders) {
    const at = deck.indexOf(id);
    if (at >= EATER_WITHIN) deck.splice(Math.floor(random() * EATER_WITHIN), 0, ...deck.splice(at, 1));
  }

  // What can live on the ground as it is now comes before what has to wait for it to change
  if (isReady) {
    deck.splice(0, deck.length, ...deck.filter(isReady), ...deck.filter(id => !isReady(id)));
  }

  // What the fish of an opened stream eat comes early, with what that needs itself, or opening it would show too late
  const first = foodOf(brought, deck, new Set(isHere), needs, depth);
  if (first.length > 0) deck.splice(0, deck.length, ...first, ...deck.filter(id => !first.includes(id)));
  return deck;
}

/** Returns null when the enabled data is too small for a puzzle. */
export function buildBoard(allSpecies: Species[], allSymbiosis: Symbiosis[], rules: DeckRules, seed: string, isLong = false, version = LONG_RULES): Board | null {
  if (isLong && !playable(version)) return null;
  const level = troubleAt(levelOf(seed));
  const invaderEvery = invasionInterval(levelOf(seed), version >= PATCH_PRESSURE_RULES ? rules.invader_every : undefined);
  // The deer keep pace with a slower game
  const deerBreedAt = level.deerBreedAt * (isSlowSeed(seed) ? SLOW_DEER : 1);
  const deckSize = isLong ? LONG_DECK_SIZE : DECK_SIZE;
  const mostDiscoveries = isLong ? 2 * MOST_DISCOVERIES : MOST_DISCOVERIES;
  const random = seededRandom(dealOf(seed));
  const { region, grazer, neighbors: nextDoor = [], help, opens, roads, start: situation } = rules;
  const isDryCreek = isLong && version >= DRY_CREEK_RULES && rules.id === 'story_dry_creek' && situation?.id === 'dry_thicket';
  const fishing = rules.id === 'story_fishing';
  const isBankMix = isLong && version >= STORY_BANK_MIX_RULES && rules.id === 'story_creek' && situation?.id === 'empty_bank';
  const lands = situation?.land ? rules.lands.filter(l => l.land === situation.land) : rules.lands;
  const begins = situation ?? rules.begins_with;
  const local = allSpecies
    .filter(s => (s.occurrences ?? []).some(o => o.region === region) || s.region === region)
    .filter(s => !(isLong && version >= STORY_CREEK_NO_BEAVERS_RULES && rules.id === 'story_creek' && s.id === 'mammal_beaver'))
    .sort((a, b) => (a.id < b.id ? -1 : 1));
  const { byId, symbiosis, available, plants, needs, depth } = deckWeb(local, allSymbiosis, grazer, rules.settlement);
  const isFamiliar = (id: string) => byId.get(id)?.familiarity === 'familiar';
  const isDiscovery = (id: string) => byId.get(id)?.familiarity === 'discovery';
  const damagedByDeer = (id: string) => !!grazer && !!byId.get(id)?.deer_damage;

  // A different invader each day, so the same one never comes two days running
  const invaders = local
    .filter(s => s.status === 'i')
    .map(s => ({
      species: s,
      targets: [...new Set(symbiosis.filter(x => x.verb === 'suppresses' && x.source === s.id).flatMap(x => x.targets))]
        .filter(t => byId.has(t) && PLANT_FORMS.has(byId.get(t)!.form) && !byId.get(t)!.status),
    }))
    .filter(i => i.targets.length > 0);
  const invadersByDay = invaders.filter(i => PLANT_FORMS.has(i.species.form));
  const firstInvader = dayNumber(seed) ?? Math.floor(random() * invadersByDay.length);
  const day = dayNumber(seed);
  const { land, setbacks: possible, long_setbacks: longOnly } = lands[(day ?? Math.floor(random() * lands.length)) % lands.length];
  const isBehindDam = land === 'beaver_pond';
  const isField = land === 'old_field';
  const isShady = land === 'shady_woods';
  const isHedged = land === 'hedgerows';
  const setting = settingById(land);
  // A long game behind a dam begins with what sets it apart
  const setback = situation?.setback ? SETBACKS[situation.setback] : isBehindDam && isLong ? SETBACKS.dam_break : isHedged && isLong ? SETBACKS.runoff : SETBACKS[possible[day === null ? Math.floor(random() * possible.length) : Math.floor(day / lands.length) % possible.length]];
  const between = ([first, last]: readonly [number, number]) => first + Math.floor(random() * (last - first + 1));
  const arrivals = INVADERS_ARRIVE.map(between);
  const setbackStrikes = between(SETBACK_STRIKES);
  // A field is dealt as the meadow it is at first. What it becomes is up to the player
  const atHome = (id: string) => (isField ? atHomeInField(byId.get(id)!, OPEN) : belongsIn(byId.get(id)!.habitat, setting));

  const weeds = (begins?.weeds ?? []).filter(id => invadersByDay.some(i => i.species.id === id));
  const coming = invadersToCome({ invaders, invadersByDay, firstInvader, weeds, symbiosis, atHome, day, landCount: lands.length, isLong, random });
  const attacked = new Set(coming.flatMap(i => i.targets));

  const shuffle = <T,>(items: T[]) =>
    items.map(item => ({ item, at: random() })).sort((a, b) => a.at - b.at).map(({ item }) => item);

  // A few species feed very many others. Without this they would be in the deck nearly every day
  const eaters = new Map<string, number>();
  for (const own of needs.values()) for (const p of new Set(own.flatMap(n => n.providers))) eaters.set(p, (eaters.get(p) ?? 0) + 1);
  /** One of these at random, more often those that belong on this land, and less often those that feed everyone */
  const pickFood = (ids: string[]) =>
    ids.map(id => ({ id, at: random() * (eaters.get(id) ?? 1) * (atHome(id) ? 1 : AWAY_ODDS) * (isFamiliar(id) ? 1 : UNFAMILIAR_ODDS) })).sort((a, b) => a.at - b.at)[0].id;
  const chosen = new Set<string>();
  // Adding an animal also adds something for each of its needs, down to the plants.
  const choose = (id: string) => {
    if (chosen.has(id)) return;
    chosen.add(id);
    for (const need of needs.get(id) ?? []) {
      const below = need.providers.filter(p => (depth.get(p) ?? Infinity) < depth.get(id)!);
      // A little-known species is never the only way to feed an animal, if something better known would do
      const known = below.filter(p => !isDiscovery(p));
      const foods = known.length > 0 ? known : below;
      if (!foods.some(p => chosen.has(p))) choose(pickFood(foods));
    }
  };

  const knownFirst = (ids: string[]) => shuffle(ids).sort((a, b) => Number(isDiscovery(a)) - Number(isDiscovery(b)));
  // Without beavers nobody would mend their dam
  // What comes over from the neighbors is counted on as food, on top of the cards, so that it takes none
  // From the player's own patch only what belongs on this land, or it would sit and wait for ever
  const fits = (id: string) => depth.has(id) && atHome(id) && (isBehindDam || !livesOnlyInPond(byId.get(id)!));
  const known = new Set(nextDoor.flatMap(n => n.species));
  const brought = (help?.brought ?? []).filter(id => !known.has(id) && fits(id));
  const fromPatch = (help?.species ?? []).filter(id => !known.has(id) && fits(id) && !brought.includes(id));
  const neighbors: Neighbor[] = [...nextDoor, ...giversOf(help).map(({ name, gives }) => ({ name: `Your ${name}`, icon: '🤝', species: fromPatch.filter(id => gives.includes(id)) })).filter(n => n.species.length > 0),
    ...(brought.length > 0 ? [{ name: 'The river', icon: '🐟', species: brought }] : [])];
  const seeds = (help?.seeds ?? []).filter(id => plants.has(id) && fits(id) && !known.has(id));
  const comers = isLong && neighbors.length > 0
    ? shuffle(neighbors.flatMap(n => n.species).filter(id => wayOf(byId.get(id)!) && depth.has(id))).sort((a, b) => depth.get(a)! - depth.get(b)!) : [];
  const stock = (help?.stock ?? []).filter(id => plants.has(id) && fits(id) && !known.has(id) && !seeds.includes(id));
  // Something they eat is dealt as well, or they could never come
  brought.forEach(choose);
  [...comers, ...seeds, ...stock].forEach(id => chosen.add(id));
  const places = deckSize + comers.length + seeds.length + stock.length;
  // Nor would anything on an old field hold back the trees by itself
  const builders = available.filter(s => (isBehindDam ? s.builds_dams : isField && s.eats_seedlings) && depth.has(s.id)).map(s => s.id);
  builders.forEach(choose);
  if (isDryCreek) {
    if (!DRY_BANK_TREES.every(id => plants.has(id))) return null;
    DRY_BANK_TREES.forEach(choose);
    if (version >= DRY_CREEK_DEAL_RULES) {
      available.filter(s => depth.has(s.id) && fitAt(s, MEADOW) === 'none' && atHomeAt(s, POND, true)).forEach(s => choose(s.id));
    }
  }
  if (fishing) inletLife.filter(id => depth.has(id)).forEach(choose);
  if (isBankMix || fishing) {
    if (!bankMixPlants.every(id => plants.has(id))) return null;
    bankMixPlants.forEach(choose);
  }
  if (isBehindDam && isLong) {
    knownFirst([...plants].filter(id => !chosen.has(id) && atHomeAt(byId.get(id)!, POND))).slice(0, POND_PLANTS).forEach(choose);
  }
  // All of what is here at first, as long as each animal finds what it needs among the rest
  const here = (begins?.species ?? []).filter(id => depth.has(id));
  for (let left = here.length + 1; left > here.length;) {
    left = here.length;
    here.splice(0, here.length, ...here.filter(id => (needs.get(id) ?? []).every(n => n.providers.some(p => p !== id && here.includes(p)))));
  }
  here.forEach(id => chosen.add(id));
  if (isShady) {
    knownFirst([...plants].filter(id => !chosen.has(id) && isShadePlant(byId.get(id)!))).slice(0, isLong ? SHADE_PLANTS : SHADE_PLANTS / 2).forEach(choose);
  }
  if (isField && isLong) {
    knownFirst([...plants].filter(id => !chosen.has(id) && isOpenLife(byId.get(id)!))).slice(0, FIELD_PLANTS).forEach(choose);
  }
  for (const { targets, pest } of coming) {
    knownFirst(targets).slice(0, 3).forEach(choose);
    // There is always an answer to a pest, where nature has one
    knownFirst((pest?.eatenBy ?? []).filter(id => depth.has(id))).slice(0, DRIVES_PEST_OUT + 1).forEach(choose);
  }
  // The first chapter asks for these, so there are enough to choose from
  if (situation?.goal === 'bank') knownFirst([...plants].filter(id => byId.get(id)!.holds_banks)).slice(0, LIVING_BANK + 2).forEach(choose);
  // Enough to choose from to join up the hedges, and all there is of what needs clean gravel, with what it lives on
  if (isHedged) {
    knownFirst([...plants].filter(id => byId.get(id)!.makes_hedge)).slice(0, HEDGE_KINDS + 2).forEach(choose);
    if (isLong) [...needs.keys()].filter(id => depth.has(id) && byId.get(id)!.clean_gravel).forEach(choose);
    // More than one grass, as so much lives on it, and something to hunt what would run wild
    knownFirst([...plants].filter(id => byId.get(id)!.form === 'grass' && byId.get(id)!.habitat?.includes('meadow'))).slice(0, 2).forEach(choose);
    const wild = new Set(available.filter(x => x.outbreaks && depth.has(x.id)).map(x => x.id));
    knownFirst([...new Set(symbiosis.filter(x => x.verb === 'eats' && x.strength !== 'incidental' && x.targets.some(t => wild.has(t)) && depth.has(x.source)).map(x => x.source))]).slice(0, 3).forEach(choose);
  }
  const isHit = (id: string) => !!setback.hits?.(byId.get(id)!);
  knownFirst([...plants].filter(isHit)).slice(0, 3).forEach(choose);
  knownFirst([...plants].filter(id => damagedByDeer(id))).slice(0, 4).forEach(choose);

  // Of a few animals drawn at random, take the one that suits this land and has links to what is already
  // chosen, unless there are many of its kind. Otherwise birds, the best recorded, crowd out frogs and turtles.
  const linksToChosen = (id: string) => new Set(
    symbiosis.flatMap(x => (x.source === id ? x.targets : x.targets.includes(id) ? [x.source] : [])).filter(o => chosen.has(o)),
  ).size;
  const kindOf = (id: string) => id.split('_')[0];
  const discoveries = () => [...chosen].filter(id => isDiscovery(id)).length;
  /** Most of a deck should be species people know, with a few to discover */
  const forFamiliar = 4;
  const knownAs = (id: string) => (isFamiliar(id) ? forFamiliar : !isDiscovery(id) ? 0 : discoveries() < mostDiscoveries ? 0 : -20);
  /** On a field, what would go with the grass comes first, or trees could take over at no loss */
  const needsOpen = (id: string) => (isField && isOpenLife(byId.get(id)!) ? 4 : 0);
  const suits = (id: string) => Math.min(3, linksToChosen(id)) + (atHome(id) ? 3 : 0) + needsOpen(id) + knownAs(id)
    - [...chosen].filter(other => kindOf(other) === kindOf(id)).length / 2;
  let animals = shuffle([...depth.keys()].filter(id => needs.has(id)));
  while (animals.length > 0 && chosen.size < places - 4) {
    const id = animals.slice(0, 5).sort((a, b) => suits(b) - suits(a))[0];
    choose(id);
    animals = animals.filter(other => other !== id);
  }
  // Fill up with the plants that feed the most animals already chosen.
  const feeds = (plant: string) =>
    [...chosen].filter(id => needs.get(id)?.some(n => n.providers.includes(plant))).length;
  // The trees of a shady wood are there already. What it lacks is a floor
  const isMoreShade = (id: string) => isShady && !isFloorPlant(byId.get(id)!);
  const useful = (plant: string) => Math.min(3, feeds(plant)) + (atHome(plant) ? 2 : 0) - (isMoreShade(plant) ? 6 : 0) + needsOpen(plant) + knownAs(plant);
  const spare = shuffle([...plants].filter(p => !chosen.has(p))).sort((a, b) => useful(b) - useful(a));
  const plantCount = () => [...chosen].filter(id => plants.has(id)).length;
  while (spare.length > 0 && (chosen.size < places || plantCount() < MIN_PLANTS)) chosen.add(spare.shift()!);
  if (plantCount() < STARTING_PLANTS || chosen.size < DECK_SIZE / 2) return null;

  // One starting plant is always at risk from an invader, so its arrival matters. A pest needs a tree to come to
  const hosts = new Set(coming.filter(i => i.pest).flatMap(i => i.targets));
  const byUse = [...chosen].filter(id => plants.has(id) && !comers.includes(id)).sort((a, b) => Number(isDiscovery(a)) - Number(isDiscovery(b)) || feeds(b) - feeds(a));
  const threatenedPlant = byUse.filter(id => (hosts.size > 0 ? hosts : attacked).has(id)).slice(0, 1);
  // And one from the setback
  const exposedPlant = threatenedPlant.some(isHit) ? [] : byUse.filter(id => isHit(id) && !attacked.has(id)).slice(0, 1);
  const fitsNow = (id: string) => (isBehindDam ? atHomeAt(byId.get(id)!, POND) : isField ? atHomeInField(byId.get(id)!, OPEN) : atHome(id));
  // The rest are plants of this kind of land where possible
  const others = shuffle(byUse.filter(id => !attacked.has(id) && !exposedPlant.includes(id)).sort((a, b) => Number(fitsNow(b)) - Number(fitsNow(a))).slice(0, 7));
  const start = here.length > 0 ? here : [...threatenedPlant, ...exposedPlant, ...others].slice(0, STARTING_PLANTS);
  start.push(...seeds.filter(id => !start.includes(id)));
  // A pond is never without algae, unless it drained before the game began
  start.push(...comers.filter(id => byId.get(id)!.form === 'algae' && fitAt(byId.get(id)!, situation?.water ?? POND) !== 'none'));
  const water = situation?.water ?? POND;
  const woody = situation?.woody ?? OPEN;
  const isReady = situation && (isBehindDam || isField)
    ? (id: string) => (isBehindDam ? fitAt(byId.get(id)!, water, true) : growthFit(byId.get(id)!, woody)) !== 'none' : null;
  const deck = inOrder({ cards: [...chosen].filter(id => !start.includes(id) && !comers.includes(id)), isHere: [...start, ...comers], coming, builders, brought, isReady, isDiscovery, needs, depth, random });

  // Every pond species of the place that was not dealt, as long as it can find food here. No fish: a pond
  // for frogs does best without them
  const deckOnly = new Set(chosen);
  const waitingFor = (livesThere: (species: Species) => boolean): string[] => {
    const waiting = new Set([...plants, ...needs.keys()].filter(id => !chosen.has(id) && livesThere(byId.get(id)!)));
    const here = new Set(deckOnly);
    const coming: string[] = [];
    for (let found = true; found;) {
      found = false;
      for (const id of shuffle([...waiting])) {
        if (!(needs.get(id) ?? []).every(n => n.providers.some(p => p !== id && here.has(p)))) continue;
        waiting.delete(id);
        here.add(id);
        chosen.add(id);
        coming.push(id);
        found = true;
      }
    }
    return coming;
  };
  const pondLife = isLong && !rules.settlement && !isBehindDam && !isField && !isShady && !isHedged ? waitingFor(livesInPond) : [];
  // A tidal marsh has no creek to dam
  const canDam = isLong && !rules.settlement && land !== 'marsh' && !isBehindDam && !isField && !isShady && !isHedged;
  const wetLife = canDam ? waitingFor(likesWetGround) : [];
  // Enough to choose from for a living bank, which the second chapter asks for
  const holdsBank = (id: string) => !!byId.get(id)!.holds_banks;
  const spareBank = canDam
    ? shuffle([...plants].filter(id => !chosen.has(id) && holdsBank(id))).slice(0, Math.max(0, LIVING_BANK + 2 - [...chosen].filter(holdsBank).length)) : [];
  spareBank.forEach(id => chosen.add(id));
  // More plants for the third chapter, or there would be nothing left to add by then
  const laterPlants = isLong
    ? knownFirst([...plants].filter(id => !chosen.has(id) && (isBehindDam || atHome(id)) && !livesOnlyInPond(byId.get(id)!))).slice(0, LATER_PLANTS) : [];
  laterPlants.forEach(id => chosen.add(id));

  const eatenByDeer = new Set(symbiosis.filter(x => x.source === grazer && FOOD_VERBS.has(x.verb)).flatMap(x => x.targets));
  const links = linksAmong(symbiosis, chosen);
  const eats = eatsAmong(symbiosis, needs, chosen);
  const hunters = new Map<string, string[]>();
  for (const [hunter, prey] of eats) for (const p of prey) if (needs.has(p)) hunters.set(p, [...(hunters.get(p) ?? []), hunter]);

  // Every link is worked out by now, so what waits for a later chapter is only a matter of when it is dealt
  const split = rules.settlement ? { deck, chapters: settlementChapters(), waterLife: [], topHunters: [] } : isLong ? chaptersOf({
    setting, speciesById: byId, needs, eats, hunters, start, comers, hasNeighbors: nextDoor.length > 0 && comers.length > 0, deck, pondLife, wetLife, spareBank,
    pestEaters: coming.flatMap(i => (i.pest ? [i.pest.eatenBy] : [])), skipsWater: isBehindDam || isField || isShady || isHedged || land === 'marsh',
    hasGrazer: !!grazer,
    situation, laterPlants, version, earlyBank: isBankMix || fishing ? bankMixPlants : [],
    isBest: id => (isBehindDam ? atHomeAt(byId.get(id)!, POND, true) : atHome(id)),
    isRare: id => isThreatened(byId.get(id)!),
    pillarsAmong: ids => pillarsOf({ links, speciesById: byId }, ids).size,
  }) : null;

  return {
    seed,
    setting,
    ...(rules.settlement && { settlement: rules.settlement }),
    ...(isBehindDam && { startWater: water }),
    ...((isField || isDryCreek) && { startWoody: woody }),
    ...(isDryCreek && { dryCreek: true, room: { 'plant_black-willow': ROOM } }),
    ...(isShady && { startLight: DEEP_SHADE }),
    ...(weeds.length > 0 && { startCover: Object.fromEntries(weeds.map(id => [id, 1])) }),
    ...(comers.length > 0 && { comers, neighbors }),
    ...(help && { help, seeds, stock: stock.filter(id => !start.includes(id)) }),
    ...(isLong && isSlowSeed(seed) && { isSlow: true }),
    ...(isLong && levelOf(seed) !== 'usual' && { level: levelOf(seed) }),
    ...(grazer && isLong && deerBreedAt !== 1 && { deerBreedAt }),
    ...(isLong && opens && { opens }),
    ...(isLong && roads && { roads }),
    eats,
    hunters,
    ...(split && { pondLife, chapters: isDryCreek ? split.chapters.map(c => ({ ...c, brings: c.brings.filter(id => !DRY_BANK_TREES.includes(id)) })) : split.chapters, waterLife: split.waterLife, topHunters: split.topHunters }),
    ...(canDam && { wetLife }),
    ...(isLong && { takesBox: [...chosen].filter(id => byId.get(id)!.nest_boxes) }),
    ...(isLong && { isLong, setbacks: [
      ...possible, ...(longOnly ?? []),
    ].map(id => SETBACKS[id]).sort((a, b) => Number(b === setback) - Number(a === setback)) }),
    speciesById: byId,
    needs: new Map([...needs].filter(([id]) => chosen.has(id)).map(([id, own]) => [
      // Pond life goes last, as the first is what a card names
      id, own.map(n => ({ ...n, providers: n.providers.filter(p => chosen.has(p)).sort((a, b) => Number(pondLife.includes(a)) - Number(pondLife.includes(b))) })),
    ])),
    ...(isLong && { soft: new Map([...needs.keys()].filter(id => chosen.has(id) && !comers.includes(id)).map(id => [id, collectSoft(id, symbiosis, p => chosen.has(p))])) }),
    links,
    start,
    deck: isDryCreek ? [...DRY_BANK_TREES, ...(split?.deck ?? deck).filter(id => !DRY_BANK_TREES.includes(id))] : split?.deck ?? deck,
    invaders: coming.map((i, n) => ({
      ...i,
      targets: i.targets.filter(t => chosen.has(t)),
      ...(isLong ? { arrives: arrivals[0] + n * invaderEvery, every: coming.length * invaderEvery } : { arrives: weeds.includes(i.species.id) ? 0 : arrivals[n] ?? arrivals[1] }),
      ...(i.pest && { pest: { eatenBy: i.pest.eatenBy.filter(id => chosen.has(id)), ...(isLong && i.species.only_slowed && { onlySlowed: true }) } }),
    })),
    setback,
    setbackStrikes,
    grazer,
    grazing: rules.grazing,
    herd: grazer ? Math.min(rules.grazing?.capacity ?? MOST_DEER, situation?.herd ?? rules.grazing?.start ?? STARTING_HERD) : 0,
    ...(!isLong && { isCalm: true }),
    browsed: new Map([...chosen].filter(id => plants.has(id) && (damagedByDeer(id) || eatenByDeer.has(id)))
      .map(id => [id, damagedByDeer(id)])),
    wish: isLong ? null : wishFor(day, random, deck, depth, atHome, !!grazer),
  };
}
