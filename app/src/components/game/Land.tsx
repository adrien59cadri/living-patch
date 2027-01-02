import { skirmishBlock, isActionId } from '../../lib/campaignWork';
import { margin } from '../../lib/fishing';
import { closure, meadowLife, thirds } from '../../lib/storyMeadow';
import { fieldJob, SETBACKS } from '../../lib/setbacks';
import { dryTrees, floodedBankTree } from '../../lib/dryCreek';
import { settlementJobs } from '../../lib/settlement';
import { LandProfile } from './HabitatSteps';
import { workPreview } from '../../lib/habitatSteps';
import { Fragment, useState } from 'react';
import { WaterBox, type WaterLink } from './WaterBox';
import { repairNews, waterPreview } from '../../lib/waterView';
import { profiles } from '../../lib/waterBudget';
import { MEADOW, POND, WATER } from '../../lib/water';
import { GAPS, GIRDLED_FALLS_AFTER, GROWN, LIGHT, THICKET, VOLES_HOLD } from '../../lib/land';
import { fromWhere, comersOf, neighborOf } from '../../lib/arrivals';
import { damBuilders, likesDryGround, nameOf, countOf, isOver, damKeepers, isLasting, isMixed, plantKinds, leftDry } from '../../lib/ground';
import { biteOf, appetiteOf, eatenNext, isWalled } from '../../lib/herd';
import { diesNext, nativesNeeded, attackedNext, eatersOf, nextArrival } from '../../lib/invaders';
import { coverNeeded, coverNow, smothers } from '../../lib/smother';
import { closesNext, leftAt, treeToCut, hurtByMowing, seedlingEaters } from '../../lib/landSteps';
import { dependOn, risksOf } from '../../lib/needs';
import { MOST_SEEDS, SEED_COST, THRIVING_AT, BEAVERS_DAM, HEDGE_KINDS, DRIVES_PEST_OUT, LIVING_BANK, NURSERY_GROWS, RAISE_SCARCEST, LONG_INVADER_EVERY, CHAPTER_POND_COST, RUNAWAY_BITE, MIX_KINDS } from '../../lib/numbers';
import { canHelp, raisable, raisedNext, wantBox } from '../../lib/nursery';
import { isUnhunted, strippedNext, hasFawnHunter } from '../../lib/population';
import { canDo, incomeOf, priceOf } from '../../lib/prices';
import { floodWarning, hedgeOf, isHeldByPlants, firstToLeave, isExposed, plantsAtRisk, bankOf, setbackOf } from '../../lib/trouble';
import { learnText, learnedIn, stillToLearn } from '../../lib/tree';
import type { LearnId, WorldMove } from '../../lib/tree';
import { WORLD_ACTIONS, actionsNow } from '../../lib/actions';
import type { ActionId } from '../../lib/actions';
import { ActionList } from './ActionList';
import { ChapterTree } from './ChapterTree';
import { ACTION_STYLE } from './actionStyle';
import { lackWords } from './lackWords';
import { LearnMore } from './LearnMore';
import type { LessonId } from '../../lib/lessons';
import type { Species } from '../../types';
import type { Board, GameState, Move } from '../../lib/board';

const names = (board: Board, ids: string[]) =>
  (ids.length > 2 ? `${ids.slice(0, 2).map(id => nameOf(board, id)).join(', ')} and ${ids.length - 2} more` : ids.map(id => nameOf(board, id)).join(' and '));
const inTurns = (state: GameState, after: number) => (after - state.turn === 1 ? 'after this turn' : `in ${after - state.turn} turns`);

/** Check potential victims individually. A hedge can shelter the patch as a whole. */
function droughtNotice(board: Board, state: GameState, risk: string[]) {
  if (!state.store || setbackOf(board, state).setback.id !== 'drought') return;
  const exposed = [...board.speciesById.keys()].some(id => plantsAtRisk(board, [id], SETBACKS.drought).length);
  if (!exposed && !risk.length) {
    const price = priceOf(board, state, { type: 'protect' });
    return {
      text: 'No plant here can dry out.',
      effect: 'No evaporation on the first turn of every drought.',
      note: 'Growth slows while the soil is empty. ' + (price === null
        ? 'No evaporation on the first turn of each drought.'
        : `Optional · ${price} effort stops evaporation on the first turn of each drought.`),
    };
  }
  if (risk.length) return {
    text: 'After two empty turns, these can dry out',
    note: risk.map(id => nameOf(board, id)).join(', '),
  };
  if (!state.isProtected && !isHeldByPlants(board, state.patch, 'drought') && setbackOf(board, state).setback.protect) {
    return { text: 'No wet plants at risk here yet.', note: 'Wet plants you add could dry out after two empty turns.' };
  }
}

/** A plant eater without a hunter is worth a warning from this many */
const WATCH_FROM = 4;

interface Tile {
  key: string;
  /** What there is to learn about it, and the species it is about */
  lesson: LessonId;
  /** Every action that belongs to it, also those that are not open yet, for the info behind the tile */
  about?: readonly ActionId[];
  species?: Species;
  icon: string;
  title: string;
  text: string;
  /** What else to know about it */
  note?: string;
  /** The plants it would take, whose loss may reach further */
  takes?: string[];
  /** Doing harm at the end of this turn */
  urgent?: boolean;
  /** What to do about it. Left out when there is nothing to do yet */
  actions?: { label: string; effect?: string; move: Move }[];
  /** A free choice among several, such as what the nursery raises */
  picker?: { label: string; value: string; options: { id: string; name: string }[]; move: (id: string) => Move };
}

/** What was done for the whole map so far: streams opened, places a ladder leads to, places a corridor leads to from here, places played in, and what the player has learned */
export interface World { opened: string[]; ladders: string[]; joined: string[]; played: string[]; learned: LearnId[] }
const NO_WORLD: World = { opened: [], ladders: [], joined: [], played: [], learned: [] };

function animalTiles(board: Board, state: GameState, dies: string[]): Tile[] {
  const eaten = eatenNext(board, state);
  const tiles: Tile[] = board.grazer ? [{
    key: 'deer',
    lesson: 'deer',
    about: ['cull', 'fence', 'wall', 'hunt', 'deer_fence'],
    icon: '🦌',
    title: `${state.herd} deer`,
    note: [
      !state.long?.hasDeerFence && isWalled(state) ? `Brush wall for ${state.wallUntil - state.turn} more turn${state.wallUntil - state.turn === 1 ? '' : 's'}` : null,
      state.long?.hasDeerFence ? 'Fenced off for good' : null,
      state.isHunted ? 'Yearly hunt arranged' : null,
      hasFawnHunter(board, state.patch) ? 'Fawns get eaten here, so the herd grows half as fast' : null,
      // Say what is coming, or its absence looks like a fault
      !board.campaignTools && !skirmishBlock(board, 'hunt') && board.chapters && !state.isHunted && priceOf(board, state, { type: 'hunt' }) === null ? 'You can arrange a yearly hunt from chapter 2' : null,
    ].filter(Boolean).join('. ') || undefined,
    text: isWalled(state) || state.long?.hasDeerFence ? 'They can\'t get through' : eaten.length > 0 ? `Will eat ${biteOf(board)} ${eaten.length > 1 ? 'each ' : ''}of ${names(board, eaten)}`
      : appetiteOf(state.herd, board) > 0 ? 'Nothing here they can reach' : 'Too few to do harm yet',
    takes: eaten.filter(id => dies.includes(id)),
    urgent: eaten.length > 0,
    actions: [
      { label: 'Reduce herd', move: { type: 'cull' } as Move },
      { label: 'Stack brush into a wall', move: { type: 'wall' } as Move },
      { label: 'Yearly hunt', move: { type: 'hunt' } as Move },
      { label: 'Deer fence', move: { type: 'deer_fence' } as Move },
    ].filter(a => priceOf(board, state, a.move) !== null),
  }] : [];

  // A player lost their beaver without noticing, and with it what keeps the water up
  const isBuilder = (id: string) => !!board.speciesById.get(id)!.builds_dams;
  const gone = state.lost.findLast(l => isBuilder(l.id) && !state.patch.includes(l.id));
  if (gone && !state.patch.some(isBuilder)) {
    tiles.unshift({
      key: 'beaver', lesson: 'dam', icon: '🦫', urgent: true,
      title: `Your ${nameOf(board, gone.id)} is gone`,
      text: `It ${gone.reason}`,
      note: 'It can come back, once there is food for it',
    });
  }
  for (const id of state.patch.filter(isBuilder)) {
    const foods = [...new Set((board.needs.get(id) ?? []).flatMap(n => n.providers))].filter(f => state.patch.includes(f));
    if (foods.length !== 1) continue;
    tiles.unshift({
      key: 'beaver', lesson: 'dam', icon: '🦫', urgent: true,
      title: `${nameOf(board, id)}: one food left`,
      text: `It lives on ${nameOf(board, foods[0])} alone, ${countOf(board, state, foods[0])} left`,
      note: 'Add another of its foods, or it may leave',
    });
  }

  const stripped = strippedNext(board, state);
  for (const id of state.patch.filter(id => isUnhunted(board, state.patch, id) && countOf(board, state, id) >= WATCH_FROM)) {
    const plant = stripped.find(s => s.by === id)?.id;
    tiles.push({
      key: id,
      lesson: 'runaway',
      species: board.speciesById.get(id),
      icon: '🍽️',
      title: `${countOf(board, state, id)} ${nameOf(board, id)}`,
      text: plant ? `Will strip ${RUNAWAY_BITE} of ${nameOf(board, plant)}` : 'Multiplying, as nothing here hunts it',
      note: `Hunted by ${names(board, board.hunters.get(id)!.filter(h => state.row.includes(h)).concat(board.hunters.get(id)!.filter(h => !state.row.includes(h))))}`,
      takes: plant && dies.includes(plant) ? [plant] : [],
      urgent: !!plant,
    });
  }

  return tiles;
}

function invasiveTiles(board: Board, state: GameState, tiles: Tile[], dies: string[]) {
  const here = board.invaders.filter(i => state.cover[i.species.id] > 0);
  for (const invader of here) {
    const { species, pest } = invader;
    const attacked = attackedNext(board, state).filter(a => a.by.species.id === species.id);
    const smothered = attacked.map(a => a.id);
    if (pest) {
      const eaters = eatersOf(state.patch, invader);
      const kills = attacked.length > 0 ? `Will kill ${attacked[0].takes} ${attacked.length > 1 ? 'each ' : ''}of ${names(board, smothered)}` : 'Has no tree left to live on';
      tiles.push({
        key: species.id,
        lesson: 'pest',
        species,
        icon: '🐛',
        title: nameOf(board, species.id),
        text: kills,
        note: pest.onlySlowed
          ? eaters.length > 0 ? `${names(board, eaters)} ${eaters.length > 1 ? 'slow' : 'slows'} it: it spreads every ${eaters.length + 1} turns. It can't be driven out`
            : pest.eatenBy.length > 0 ? 'Spreads every turn until something here eats it' : 'No card here eats it'
          : eaters.length >= DRIVES_PEST_OUT ? `${names(board, eaters)} are driving it out`
          : eaters.length > 0 ? `${names(board, eaters)} keeps it from spreading`
          : pest.eatenBy.length > 0 ? 'Spreads until something here eats it' : 'No card here eats it',
        takes: smothered.filter(id => dies.includes(id)),
        urgent: true,
      });
      continue;
    }
    tiles.push({
      key: species.id,
      lesson: 'invasive',
      species,
      icon: '🌿',
      title: nameOf(board, species.id),
      text: smothered.length > 0 ? `Will smother ${names(board, smothered)}` : 'Spreading, and costs you points',
      takes: smothered.filter(id => dies.includes(id)),
      urgent: true,
      about: ['pull', 'crew'],
      actions: [{ label: 'Pull out', move: { type: 'pull', id: species.id } }],
    });
  }
  const needed = coverNeeded(board, state);
  if (needed) {
    const now = coverNow(board, state);
    const holds = smothers(board, state);
    tiles.push({
      key: 'cover',
      lesson: 'invasive',
      icon: '☘️',
      title: holds ? 'Native plants smother weeds' : 'Native cover',
      text: [needed.shade > 0 && `Shade: ${Math.min(now.shade, needed.shade)} of ${needed.shade} kinds`, `Ground: ${Math.min(now.ground, needed.ground)} of ${needed.ground} kinds`].filter(Boolean).join('. '),
      note: holds ? 'Weeds shrink every turn, and none comes back' : `Kinds with ${THRIVING_AT} or more count. Then weeds shrink by themselves`,
    });
  }
  for (const [id, { back, planted }] of Object.entries(state.regrowing)) {
    const more = nativesNeeded(state.herd, board) - planted;
    tiles.push({
      key: id,
      lesson: 'invasive',
      species: board.speciesById.get(id) ?? board.invaders.find(i => i.species.id === id)?.species,
      icon: '🌱',
      title: `${nameOf(board, id)}: out`,
      text: more > 0 ? `Back ${inTurns(state, back)}. Add ${more} plant${more === 1 ? '' : 's'} to stop it` : 'Natives are taking its place',
    });
  }
  const [coming] = board.invaders.flatMap(invader => {
    if (state.long?.retreat && !invader.pest) return [];
    const arrives = nextArrival(invader, state.turn);
    return arrives !== null && arrives - state.turn <= (board.isLong ? LONG_INVADER_EVERY : Infinity) && !here.includes(invader) ? [{ ...invader, arrives }] : [];
  }).sort((a, b) => a.arrives - b.arrives);
  if (coming && here.length === 0) {
    tiles.push({
      key: coming.species.id,
      lesson: coming.pest ? 'pest' : 'invasive',
      species: coming.species,
      icon: coming.pest ? '🐛' : '🌿',
      title: nameOf(board, coming.species.id),
      text: `Invades ${inTurns(state, coming.arrives)}. ${coming.pest ? 'Kills' : 'Smothers'} ${names(board, coming.targets)}`,
    });
  }

}

function settlementAndSetbackTiles(board: Board, state: GameState, tiles: Tile[]) {
  if (state.settlement) {
    const s = state.settlement;
    const jobs = ['shell', 'stock', 'survey'] as const;
    tiles.unshift({
      key: 'settlement', lesson: 'poor_settlement', icon: '🦪', title: 'Oyster reef',
      about: [...jobs],
      text: s.grown + ' older · ' + s.brought + ' brought · ' + s.wild + ' wild young',
      note: !s.shell ? 'Lay shell before bringing young oysters.' : 'Shell ' + s.shell + '/3 · ' + s.independent + ' turns without a boat · ' + s.evidence + ' wild finds',
      actions: jobs.flatMap(type => priceOf(board, state, { type }) === null ? [] : [{ label: settlementJobs[type].name, move: { type } }]),
    });
  }
  const { setback, strikes } = setbackOf(board, state);
  if (state.turn < strikes) {
    const risk = isExposed(board, state) ? plantsAtRisk(board, state.patch, setback) : [];
    const flood = setback.id === 'flood' && floodWarning(board, state, risk);
    const forecast = flood && [
      flood.thin.length && `Thinned: ${names(board, flood.thin)}`,
      flood.lost.length && `Lost: ${names(board, flood.lost)}`,
    ].filter(Boolean).join('. ');
    // A living bank is planted, not bought, so the tile only says how far along it is
    const byHedges = setback.id === 'runoff' || (setback.id === 'drought' && board.setting.id === 'hedgerows');
    const [holders, enough, living, kinds] = byHedges ? [hedgeOf, HEDGE_KINDS, 'Hedges', 'kinds of trees and shrubs'] as const : [bankOf, LIVING_BANK, 'Living bank', 'bank trees or shrubs'] as const;
    const holding = holders(board, state.patch).length;
    const isHeld = isHeldByPlants(board, state.patch, setback.id);
    const canHold = (setback.id === 'flood' || byHedges) && holders(board, [...state.patch, ...state.row, ...state.deck]).length >= enough;
    const first = isExposed(board, state) && !(state.store && ['dam_break', 'dry_year', 'drought'].includes(setback.id)) ? firstToLeave(board, state, setback) : [];
    const drought = droughtNotice(board, state, risk);
    const job = fieldJob(setback, board.setting.id, isLasting(board));
    const wear = state.store && setback.id === 'dam_break';
    const note = wear ? repairNews(board, state) : state.isProtected && isLasting(board) ? 'What you built lasts for good'
      : setback.id === 'blight' && risk.length > 0 ? `${blightNote(board, state, risk)}${isLasting(board) ? `. Plant mix: ${plantKinds(board, state.patch)} of ${MIX_KINDS} kinds` : ''}`
      : setback.id === 'blight' && isMixed(board, state.patch) ? 'Your mix of plants slows it'
      : !canHold ? undefined : isHeld ? (byHedges ? `Your hedges will hold the ${setback.id === 'drought' ? 'water' : 'soil'}` : 'Your living bank will hold') : `${living}: ${holding} of ${enough} ${kinds}`;
    tiles.push({
      key: 'setback',
      lesson: setback.id,
      about: setback.protect ? ['protect'] : undefined,
      icon: setback.icon,
      title: `${setback.name} ${inTurns(state, strikes)}`,
      note: drought?.note ?? ([note, first.length > 0 && `First to leave: ${names(board, first)}`].filter(Boolean).join('. ') || undefined),
      text: drought?.text ?? (wear ? 'The dam may start leaking or get lower.' : state.isProtected || isHeld ? 'You are ready for it' : setback.id === 'blight' && isMixed(board, state.patch) ? 'It will take only half of one plant' : forecast ? `If flooded now · ${forecast}` : flood ? 'A flood takes half of vulnerable plants, rounded up' : risk.length > 0 ? `At risk: ${names(board, risk)}` : `It ${setback.does}`),
      takes: risk,
      actions: job && priceOf(board, state, { type: 'protect' }) !== null ? [{ label: job.label, effect: drought?.effect ?? job.done, move: { type: 'protect' } }] : undefined,
    });
  }
  const [bird, ...others] = wantBox(board, state);
  if (bird) {
    const food = `${countOf(board, state, bird)} here. No holes left for more to nest in`;
    tiles.push({
      key: 'box',
      lesson: 'boxes',
      about: ['box'],
      icon: '🪺',
      title: nameOf(board, bird),
      text: !state.patch.includes(bird) ? 'Can come if it has a home' : risksOf(board, state, bird).some(n => n.kind === 'home') ? 'At risk: it has none of its usual homes here' : food,
      note: others.length > 0 ? `${others.length} more could use boxes` : undefined,
      actions: [{ label: 'Nest boxes', move: { type: 'box', id: bird } }],
    });
  }
}

function waterStatusTile(board: Board, state: GameState, tiles: Tile[], builders: number) {
  if (!state.store && state.water !== undefined) {
    const { water } = state;
    // What this place is about, so it comes before the rest
    tiles.unshift({
      key: 'water',
      lesson: 'dam_break',
      icon: WATER[water].icon,
      title: `${WATER[water].name}${builders > 0 ? ` · ${builders} beaver${builders === 1 ? '' : 's'}` : ''}`,
      text: builders >= BEAVERS_DAM ? (water < POND ? 'Your beavers are raising the dam' : 'Your beavers keep the dam up')
        : board.dryCreek ? 'Fewer than four beavers: water falls a step every third turn'
        : builders >= damKeepers(board) ? 'Your beaver keeps the dam up'
        : builders > 0 ? `${BEAVERS_DAM} beavers would look after the dam`
        : water === MEADOW ? 'The creek runs free, and the ground is dry' : 'An old dam, and no beavers to mend it',
    });
  }
}

function lightAndGrowthTiles(board: Board, state: GameState, tiles: Tile[]) {
  if (board.dryCreek && state.dryCreek) {
    const open = state.dryCreek.slots.filter(Boolean).length;
    tiles.unshift({
      key: 'dry_growth', lesson: 'meadow', about: ['mow_part'], icon: '🪾',
      title: 'The thicket',
      text: `${open} of 3 thirds open. Plant a bank tree before an empty opening closes.`,
      note: state.dryCreek.slots.map((slot, i) => !slot ? `Third ${i + 1}: closed`
        : slot.tree ? `Third ${i + 1}: ${nameOf(board, slot.tree)}`
          : `Third ${i + 1}: closes in ${slot.until - state.turn} turns`).join(' · '),
      actions: priceOf(board, state, { type: 'mow_part' }) !== null ? [{ label: 'Mow a third', move: { type: 'mow_part' } }] : [],
    });
    return;
  }
  if (state.meadow) {
    const { ages, cuts } = state.meadow;
    const { plants, flowers, animals } = meadowLife(board, state);
    const side = thirds[cuts % 3];
    tiles.unshift({
      key: 'rotation', lesson: 'meadow', about: ['mow_part', 'mow_plan'], icon: '🌾',
      title: state.long?.hasMowing ? 'Automatic mowing' : 'Mow in rotation',
      text: ages.map((age, i) => thirds[i] + ' ' + age + (age >= closure ? ' closed' : age >= 3 ? ' refuge' : '')).join(' · '),
      note: `Next: ${side}. Cover at 3–7 turns. ${plants}/3 meadow plants · ${flowers ? '✓' : 'need a'} wildflower · ${animals}/4 animals`,
      actions: (['mow_part', 'mow_plan'] as const).flatMap(type => priceOf(board, state, { type }) === null ? [] : [
        { label: type === 'mow_part' ? 'Mow ' + side + ' third' : 'Automatic mowing', move: { type } },
      ]),
    });
    return;
  }
  if (state.woody !== undefined) {
    const { woody } = state;
    const closes = closesNext(board, state);
    const gone = closes !== null ? leftAt(board, state, woody + 1).length : 0;
    const voles = seedlingEaters(board, state);
    const hurt = hurtByMowing(board, state).length;
    // What this place is about, so it comes before the rest
    tiles.unshift({
      key: 'growth',
      lesson: 'meadow',
      about: ['mow_part', 'mow', 'mow_plan'],
      icon: GROWN[woody].icon,
      title: GROWN[woody].name,
      text: state.long?.hasMowing ? 'A third is mown each year, so it stays open'
        : closes === null ? 'Trees have taken over. Mow to begin again' : `Shrubs and trees close in ${inTurns(state, closes)}`,
      note: [
        gone > 0 ? `${gone} species of open land would go` : null,
        state.long?.hasMowing || woody >= THICKET ? null : voles >= VOLES_HOLD ? 'Your voles eat tree seedlings, so it takes twice as long' : `${VOLES_HOLD} meadow voles would slow them down${voles > 0 ? `. You have ${voles}` : ''}`,
        priceOf(board, state, { type: 'mow' }) !== null && hurt > 0 ? `Mowing all of it halves ${hurt} species` : null,
      ].filter(Boolean).join('. ') || undefined,
      urgent: gone > 0 && closes! - state.turn <= 2,
      actions: ([
        { label: 'Mow a third', move: { type: 'mow_part' } },
        { label: 'Mow all of it', move: { type: 'mow' } },
        { label: 'A third each year', move: { type: 'mow_plan' } },
      ] as const).filter(a => priceOf(board, state, a.move) !== null),
    });
  }
  if (state.light !== undefined) {
    const { light, opensAt } = state;
    const closes = closesNext(board, state);
    const gone = closes !== null ? leftAt(board, state, light - 1).length : 0;
    const tree = treeToCut(board, state);
    const canCut = priceOf(board, state, { type: 'fell' }) !== null;
    const weeds = board.invaders.filter(i => !i.pest && state.cover[i.species.id] > 0).length;
    // What this place is about, so it comes before the rest
    tiles.unshift({
      key: 'light',
      lesson: 'light',
      about: ['girdle', 'fell', 'gap_plan'],
      icon: LIGHT[light].icon,
      title: LIGHT[light].name,
      text: opensAt !== undefined ? `A dying tree lets light in ${inTurns(state, opensAt)}`
        : state.long?.keepsGaps ? 'A tree comes out whenever a gap closes'
        : closes !== null ? `The crowns close over it ${inTurns(state, closes)}` : 'The crowns are closed. Only shade plants do well',
      note: [
        gone > 0 ? `${gone} species that need sun would go` : null,
        canCut && weeds > 0 ? 'Weeds spread twice as fast in sunny gaps, so pull them first' : null,
        canCut ? `Takes a few ${nameOf(board, tree!)}. A tree left standing dead takes ${GIRDLED_FALLS_AFTER} turns, and has holes for birds` : light < GAPS && !tree ? 'No kind of tree can spare any' : null,
      ].filter(Boolean).join('. ') || undefined,
      urgent: gone > 0 && closes! - state.turn <= 2,
      actions: ([
        { label: 'Kill a tree, leave it standing', move: { type: 'girdle' } },
        { label: 'Cut down a tree', move: { type: 'fell' } },
        { label: 'Keep the gaps open', move: { type: 'gap_plan' } },
      ] as const).filter(a => priceOf(board, state, a.move) !== null),
    });
  }
}

function otherPlaceTiles(board: Board, state: GameState, tiles: Tile[], isConnected: boolean, { opened, ladders, joined, played, learned }: World) {
  const { ready, waiting } = comersOf(board, state);
  // Where animals come by themselves, they are shown with the others that are nearby
  if (board.neighbors && !board.animalsCome && ready.length + waiting.length > 0) {
    const from = (id: string) => fromWhere(board, id);
    const [next] = ready.length > 0 ? ready : waiting;
    const left = ready.length + waiting.length - 1;
    tiles.push({
      key: 'neighbors',
      lesson: board.help?.brought?.includes(next) ? 'open_stream' : board.help?.species.includes(next) ? 'patches' : 'neighbors',
      icon: neighborOf(board, next)!.icon,
      title: 'From next door',
      text: ready.length > 0 ? `${nameOf(board, next)} can come from ${from(next)}` : `${nameOf(board, next)}, from ${from(next)}, waits. ${lackWords(board, state, next)}`,
      note: `Free, and takes no card${left > 0 ? `. ${left} more could follow` : ''}`,
    });
  }
  if (canHelp(state) && isConnected) {
    const seeds = state.long!.seeds ?? [];
    const toLearn = (move: WorldMove) => stillToLearn(move, [...learned, ...learnedIn(board, state)]);
    const lockOf = (move: WorldMove) => (toLearn(move).length > 0 ? `🔒 First: ${toLearn(move).map(learnText).join('. ')}` : null);
    tiles.push({
      key: 'seeds',
      about: ['seed', 'share'],
      lesson: 'patches',
      icon: '🤝',
      title: 'Help your next patch',
      text: [
        seeds.length > 0 ? `Seed collected: ${names(board, seeds)}` : `Collect seed here for ${SEED_COST} effort, to start with elsewhere`,
        state.long!.isShared ? 'Your nursery raises plants for them too' : state.long!.hasNursery ? (toLearn('share').length > 0 ? 'Collect seed once, and you can share your nursery too' : 'Your nursery could raise plants for them too') : null,
      ].filter(Boolean).join('. '),
      note: seeds.length < MOST_SEEDS ? `Tap a plant with ${THRIVING_AT} or more, up to ${MOST_SEEDS} kinds` : 'That is all the seed one patch can give',
      actions: priceOf(board, state, { type: 'share' }) === null || toLearn('share').length > 0 ? undefined : [{ label: 'Share the nursery', move: { type: 'share' } }],
    });
    for (const o of (board.opens ?? []).filter(o => !o.isRetired && !opened.includes(o.to))) {
      if (priceOf(board, state, { type: 'open', id: o.to }) === null) continue;
      const lock = lockOf('open');
      const many = o.what.endsWith('s');
      const hasLadder = ladders.includes(o.to);
      tiles.push({
        key: `stream-${o.to}`,
        lesson: 'open_stream',
        about: o.ladder ? ['ladder', 'open'] : ['open'],
        icon: '🐟',
        title: o.what,
        text: o.local ? o.local.effect : `${many ? 'They keep' : 'It keeps'} fish out of ${o.name}`,
        note: lock ?? (o.local ? 'The real dams were removed by 2013. They stand at the start of this game.' : hasLadder ? `A few climb your ladder. Take ${many ? 'them' : 'it'} out, and all can pass` : `A few would climb a ladder. Take ${many ? 'them' : 'it'} out, and all can pass`),
        actions: lock ? undefined : [
          ...(hasLadder || priceOf(board, state, { type: 'ladder', id: o.to }) === null ? [] : [{ label: 'Build a ladder', move: { type: 'ladder', id: o.to } as Move }]),
          { label: `Take ${many ? 'them' : 'it'} out`, move: { type: 'open', id: o.to } as Move },
        ],
      });
    }
    const roads = (board.roads ?? []).filter(r => !r.isRetired && priceOf(board, state, { type: 'corridor', id: r.to }) !== null && !joined.includes(r.to));
    if (roads.length > 0) {
      const known = roads.filter(r => played.includes(r.to));
      const lock = lockOf('corridor') ?? (known.length === 0 ? `🔒 First: play in ${roads.map(r => r.name).join(' or ')}, so you know where it leads` : null);
      tiles.push({
        key: 'roads',
        lesson: 'corridor',
        about: ['corridor'],
        icon: '🐾',
        title: 'Roads in the way',
        text: `Frogs, turtles and foxes can't walk to ${roads.map(r => r.name).join(' or ')}`,
        note: lock ?? 'A strip of trees and a passage under the road lets them, both ways, for good',
        actions: lock ? undefined : known.map(r => ({ label: `Corridor to ${r.name}`, move: { type: 'corridor', id: r.to } as Move })),
      });
    }
  }
}

function waterWorkTiles(board: Board, state: GameState, tiles: Tile[], builders: number) {
  const damPrice = priceOf(board, state, { type: 'dam' });
  const until = state.long?.damUntil;
  if ((!board.campaignTools || board.campaignTools.available.some(tool => tool === ('dam' as ActionId))) && board.wetLife && profiles[board.setting.id].stream && (until !== undefined || damPrice !== null || builders > 0 || state.long?.chapter === 1)) {
    const dry = state.patch.filter(id => likesDryGround(board.speciesById.get(id)!)).length;
    const lose = dry > 0 ? `${dry} plant${dry === 1 ? '' : 's'} of dry ground ${until === undefined ? 'would have' : dry === 1 ? 'has' : 'have'} less room` : 'Life of wet ground feels at home';
    tiles.push({
      key: 'dam',
      about: ['dam'],
      lesson: 'dam',
      icon: '🦫',
      title: until === undefined ? (builders > 0 ? `${builders} beaver${builders === 1 ? '' : 's'}` : 'Dam the creek') : builders > 0 ? 'Beaver dam' : `Your dam: ${until - state.turn} turn${until - state.turn === 1 ? '' : 's'} left`,
      text: lose,
      note: until !== undefined ? (builders > 0 ? 'Beavers keep it up' : undefined)
        : builders > 0 ? `${BEAVERS_DAM} of them will dam the creek`
        : !state.long!.wetDealt && board.wetLife.length > 0 ? `${board.wetLife.length} new species could come` : undefined,
      actions: damPrice === null ? undefined : [{ label: until === undefined ? 'Build a dam' : 'Mend the dam', move: { type: 'dam' } }],
    });
  }
  const pondAvailable = priceOf(board, state, { type: 'pond' }) !== null;
  if ((!board.campaignTools || board.campaignTools.available.some(tool => tool === ('pond' as ActionId))) && (pondAvailable || (state.long?.chapter === 1 && board.pondLife?.length && !profiles[board.setting.id].tide))) {
    // First in the row once there is enough saved for it
    tiles[canDo(board, state, { type: 'pond' }) ? 'unshift' : 'push']({
      key: 'pond',
      lesson: 'pond',
      about: ['pond'],
      icon: '🐸',
      title: 'Room for a pond',
      text: `${board.pondLife!.length} new species could come, such as ${nameOf(board, board.pondLife!.find(id => board.needs.has(id)) ?? board.pondLife![0])}`,
      note: pondAvailable && state.effort < CHAPTER_POND_COST ? `You have ${state.effort} of ${CHAPTER_POND_COST} effort` : undefined,
      actions: pondAvailable ? [{ label: 'Dig a pond', move: { type: 'pond' } }] : undefined,
    });
  }
}

function volunteerTile(board: Board, state: GameState, tiles: Tile[]) {
  tiles.push({
    key: 'volunteers',
    lesson: 'volunteers',
    icon: '🙋',
    title: state.volunteers === 0 ? 'No volunteers yet' : `${state.volunteers} volunteer group${state.volunteers === 1 ? '' : 's'}`,
    text: `You gain ${incomeOf(board, state)} effort a turn`,
    note: [
      state.long?.hasCrew ? 'Trained: they pull one invasive plant a turn' : priceOf(board, state, { type: 'crew' }) !== null ? 'Training adds no effort: they then pull weeds for free' : null,
      state.long?.hasNursery ? nurseryNote(board, state) : priceOf(board, state, { type: 'nursery' }) !== null ? `A nursery would plant ${NURSERY_GROWS} of your scarcest plant each turn` : null,
    ].filter(Boolean).join('. ') || undefined,
    about: ['volunteer', 'crew', 'nursery', ...WORLD_ACTIONS],
    actions: [
      { label: 'Invite', move: { type: 'volunteer' } as Move },
      { label: 'Train volunteers to pull weeds', move: { type: 'crew' } as Move },
      { label: 'Set up a plant nursery', move: { type: 'nursery' } as Move },
    ].filter(a => priceOf(board, state, a.move) !== null),
    picker: state.long?.hasNursery ? {
      label: 'Nursery raises',
      value: state.long.raises && state.patch.includes(state.long.raises) ? state.long.raises : RAISE_SCARCEST,
      options: [{ id: RAISE_SCARCEST, name: board.valleyTrial ? 'Rotate scarce plants' : 'The scarcest plant' }, ...raisable(board, state).map(id => ({ id, name: `${nameOf(board, id)} (${countOf(board, state, id)})` }))],
      move: (id: string): Move => ({ type: 'raise', id }),
    } : undefined,
  });
}

function tilesFor(board: Board, state: GameState, isConnected: boolean, world: World): Tile[] {
  const dies = diesNext(board, state);
  const tiles = animalTiles(board, state, dies);
  invasiveTiles(board, state, tiles, dies);
  settlementAndSetbackTiles(board, state, tiles);
  const builders = damBuilders(board, state);
  waterStatusTile(board, state, tiles, builders);
  lightAndGrowthTiles(board, state, tiles);
  otherPlaceTiles(board, state, tiles, isConnected, world);
  waterWorkTiles(board, state, tiles, builders);
  if (state.fishing) {
    const { reduced, algae, access } = state.fishing;
    const names = { runoff_cut: 'Cut fertilizer runoff', skim: 'Skim algae', landing: 'Open fishing spot' };
    tiles.unshift({
      key: 'fishing', icon: '🎣', title: 'Fishing pond', lesson: 'fishing', about: ['runoff_cut', 'skim', 'landing'],
      text: `Runoff ${reduced ? 'reduced' : 'high'} · Bank plants ${margin(board, state)}/2 · Open water ${4 - algae}/4`,
      note: `Access ${access ? 'open' : 'closed'} · ${state.patch.filter(id => board.needs.has(id)).length}/4 animal kinds`,
      actions: (['runoff_cut', 'skim', 'landing'] as const).flatMap(type => priceOf(board, state, { type }) === null ? [] : [{ label: names[type], move: { type } }]),
    });
  }
  volunteerTile(board, state, tiles);
  return tiles;
}

/** What the nursery does at the end of this turn */
function nurseryNote(board: Board, state: GameState): string {
  const id = raisedNext(board, state);
  const each = `The nursery plants ${NURSERY_GROWS} a turn`;
  return id ? `${each}. Next: ${nameOf(board, id)} (${countOf(board, state, id)})` : `${each}, once a plant has room`;
}

/** The blight can't be stopped, but what it does to the animals can. Says which ones, as they need another food or home */
function blightNote(board: Board, state: GameState, risk: string[]): string {
  const leaving = dependOn(board, state, risk);
  return leaving.length === 0
    ? "It can't be stopped, but no animal would leave: all have something else to live on"
    : `It can't be stopped. Plant something else for ${names(board, leaving)}`;
}

/** Work that helps other places and not this one, so it is kept apart from the land here */
const isElsewhere = (key: string) => key === 'seeds' || key === 'roads' || key.startsWith('stream-');

function renderTileRow(board: Board, state: GameState, learned: LearnId[], onMove: (move: Move) => void, shown: Tile[]) {
  const isForAll = (id: ActionId) => (WORLD_ACTIONS as ActionId[]).includes(id);
  const single = shown.length === 1;
  return (
    // A new turn starts the row over, so what is urgent is never swiped out of sight
    <div key={state.turn} className={single ? 'grid' : '-mx-4 flex snap-x gap-1.5 overflow-x-auto px-4 pb-1'}>
    {shown.map(({ key, lesson, about = [], species, icon, title, text, note, takes = [], urgent, actions = [], picker }) => {
      const leaving = dependOn(board, state, takes).length;
      const impact = leaving > 0 ? `${leaving} animal${leaving === 1 ? '' : 's'} would leave with ${takes.length === 1 ? 'it' : 'them'}` : null;
      const profile = key === 'growth' || key === 'light';
      const look = `${single ? '' : (profile ? 'w-[13rem]' : 'w-[10.25rem]') + ' shrink-0 snap-start scroll-ml-4 sm:w-auto sm:flex-1'} flex flex-col rounded-lg border px-2 py-1.5 text-left text-xs leading-4 ${urgent ? 'border-red-300 bg-red-50 text-red-900' : 'border-stone-200 bg-white text-stone-700'}`;
      const local = actionsNow(board, state, about.filter(id => !isForAll(id) && (!board.campaignTools || board.campaignTools.available.some(tool => tool === id))), actions.map(a => a.move), learned);
      const words = (
        <>
          <span className="flex items-start justify-between gap-1">
            <span className="font-semibold"><span aria-hidden="true">{icon}</span> {title}</span>
            <LearnMore lesson={lesson} species={species} gameFirst={lesson === 'drought'}
              gameText={lesson !== 'drought' ? undefined : state.store
                ? `Here a drought lasts ${profiles[board.setting.id].capacity - Number(!!board.animalsCome)} dry turns. Empty soil slows growth. Two empty turns in a row can kill wet plants unless protected.`
                : 'A drought can kill wet plants. Protection lasts for this drought only.'}>
              <ActionList title="What you can do" actions={local} />
              <ActionList title="Work for the whole map" actions={actionsNow(board, state, about.filter(isForAll), actions.map(a => a.move), learned)} />
            </LearnMore>
          </span>
          {profile && <LandProfile board={board} state={state} />}
          <span className={lesson === 'flood' || key === 'rotation' || key === 'fishing' ? 'block' : 'line-clamp-2'}>{text}</span>
          {note && <span className="font-semibold">{note}</span>}
          {local.filter(a => (a.status === 'locked' || a.status === 'unavailable') && a.when && (board.campaignTools || skirmishBlock(board, a.id) || (a.id !== 'hunt' && (a.id !== 'crew' || key === 'volunteers')))).map(a => (
            <span key={a.id} className="mt-1 block border-t border-stone-200 pt-1 text-stone-600">
              🔒 {a.id === 'crew' ? 'Train them to pull weeds' : a.name} · {a.cost} effort, {a.when!.toLowerCase()}
            </span>
          ))}
          {impact && <span className="font-semibold text-red-800">{impact}</span>}
        </>
      );
      const choice = picker && (
        <label className="relative mt-1 block">
          <span className="sr-only">{picker.label}</span>
          <select
            value={picker.value}
            onChange={e => onMove(picker.move(e.target.value))}
            disabled={isOver(state)}
            className="w-full rounded-lg border border-stone-300 bg-white py-1.5 text-xs text-stone-800"
          >
            {picker.options.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
          </select>
        </label>
      );
      const available = board.campaignTools ? actions.filter(action => priceOf(board, state, action.move) !== null) : actions.filter(({ move }) => !isActionId(move.type) || !skirmishBlock(board, move.type));
      if (available.length === 0) return <div key={key} className={look}>{words}{choice}</div>;
      return (
        <div key={key} className={look}>
          {words}
          {choice}
          <div className="mt-auto flex flex-col gap-1 pt-1.5">
            {available.map(action => {
              const price = priceOf(board, state, action.move) ?? 0;
              const work = profile && workPreview(board, state, action.move);
              const preview = action.effect ? undefined : waterPreview(board, state, action.move);
              return (
                <Fragment key={action.label}>
                {work && <details className="rounded bg-stone-100 p-1">
                  <summary className="cursor-pointer font-semibold">{action.label} → {work.result}</summary>
                  {work.detail}.
                </details>}
                <button
                  onClick={() => onMove(action.move)}
                  disabled={!canDo(board, state, action.move)}
                  aria-label={action.effect ? undefined : `${preview ? preview.result + '. ' + preview.numbers + '. ' : ''}${action.label} for ${price} effort${price > state.effort ? `, ${price - state.effort} more needed` : ''}. ${title}. ${text}${impact ? `. ${impact}` : ''}`}
                  className={`${ACTION_STYLE} w-full py-2`}
                >
                  {action.effect && <>{action.label} · {price} effort<span className="block text-xs font-normal">{action.effect}</span></>}
                  {preview && <>{preview.result}<span className="block text-xs font-normal">{preview.numbers}</span></>}
                  {!action.effect && <>{action.label} · {price}</>}
                  {price > state.effort && !isOver(state) && <span className="block text-xs font-normal">Need {price - state.effort} more effort</span>}
                </button>
                </Fragment>
              );
            })}
          </div>
        </div>
      );
    })}
    </div>
  );
}

/** Everything that acts on the patch besides its species, each with a button to do something about it. */
export function Land({ board, state, onMove, water, only, isConnected = false, world = NO_WORLD }: { board: Board; state: GameState; onMove: (move: Move) => void; water?: WaterLink; only?: string[]; isConnected?: boolean; world?: World }) {
  const found = tilesFor(board, state, isConnected, world).filter(tile => !only || only.includes(tile.key));
  // What does harm now comes first, or it could be out of sight. The order then holds for the turn: a tile that
  // moved once dealt with would drag the row sideways after it, since the row snaps to its tiles
  const byHarm = [...found].sort((a, b) => board.campaignTools && (a.key === 'volunteers' || b.key === 'volunteers')
    ? Number(b.key === 'volunteers') - Number(a.key === 'volunteers')
    : Number(!!b.urgent) - Number(!!a.urgent)).map(tile => tile.key);
  const [kept, setKept] = useState({ board, turn: state.turn, keys: byHarm });
  const isStale = kept.board !== board || kept.turn !== state.turn;
  // What turns up during the turn goes to the end
  const added = byHarm.filter(key => !kept.keys.includes(key));
  if (isStale || added.length > 0) setKept({ board, turn: state.turn, keys: isStale ? byHarm : [...kept.keys, ...added] });
  const keys = isStale ? byHarm : [...kept.keys, ...added];
  const tiles = found.sort((a, b) => keys.indexOf(a.key) - keys.indexOf(b.key));
  const learned = [...world.learned, ...learnedIn(board, state)];
  const elsewhere = tiles.filter(tile => isElsewhere(tile.key));

  return (
    <section aria-label="Look after the land">
      {board.dryCreek && state.dryCreek && !only && <section aria-label="Dry creek stages" className="mb-2 rounded-lg border border-stone-200 bg-white p-3 text-xs">
        <h2 className="font-semibold">The dry creek's way back</h2>
        <ol className="mt-1 space-y-1">
          <li>1. Thicket and dry creek: {state.dryCreek.slots.filter(Boolean).length} of 3 thirds open. Mow and plant before an opening closes.</li>
          <li>2. Creek banks with trees: {dryTrees(board, state)} of 3 thriving. Three bring beavers.</li>
          <li>3. Beaver pond: {damBuilders(board, state)} of 4 beavers needed. Water rises one step every third turn, and falls without them.</li>
        </ol>
        {state.water !== undefined && state.water < POND && (() => {
          const tree = state.water === POND - 1 ? floodedBankTree(state, POND) : undefined;
          const leaving = damBuilders(board, state) >= BEAVERS_DAM ? leftDry(board, state, state.water + 1) : [];
          return tree || leaving.length ? <p role="status" className="mt-1 font-semibold text-amber-800">
            When water rises, {tree ? `${nameOf(board, tree)} may die standing, leaving nesting holes` : `${names(board, leaving)} may leave`}.
          </p> : null;
        })()}
      </section>}
      {state.store && (!only || only.includes('water')) && <WaterBox key={board.seed} {...{ board, state, onMove, water }} />}
      {renderTileRow(board, state, learned, onMove, only ? tiles : tiles.filter(tile => !isElsewhere(tile.key)))}
      {!only && elsewhere.length > 0 && (
        <details className="mt-1 text-xs text-stone-700">
          <summary className="cursor-pointer py-2 font-semibold">🗺️ Work for other places · {elsewhere.map(tile => tile.title).join(', ')}</summary>
          {renderTileRow(board, state, learned, onMove, elsewhere)}
        </details>
      )}
      {!only && <details className="mt-2">
        <summary className="cursor-pointer py-2 font-semibold">🌳 Actions by chapter</summary>
        <ChapterTree board={board} state={state} learned={learned} />
      </details>}
    </section>
  );
}

