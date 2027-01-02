import { fieldJob } from './setbacks';
import { GIRDLED_FALLS_AFTER, GROWN, LIGHT, TREES_CUT } from './land';
import { play, startGame } from './game';
import { isWet, countOf, isOver, isThreatened, nameOf } from './ground';
import { HUNT_KEEPS, appetiteOf } from './herd';
import { hurtByMowing, treeToCut } from './landSteps';
import { unlockedBy } from './needs';
import { DAM_HOLDS, HOLES_HOLD, COVER_POINTS, HELD_BONUS, NURSERY_GROWS, RAISE_SCARCEST, WALL_TURNS, KEYSTONE_LINKS, PILLAR_BONUS, PILLAR_LINKS, STEP_POINTS, THREATENED_BONUS, THRIVING_AT, THRIVING_BONUS, WISH_BONUS, STOCK_PLANTS } from './numbers';
import { incomeOf } from './prices';
import { foodChains, isThriving, linksOf, pillarsOf, scoreOf, wishOf } from './score';
import { setbackOf } from './trouble';
import { headlinesOf } from './headlines';
import type { Headline } from './headlines';
import type { Board, GameState, Goal, Link, Loss, Move, Score } from './board';

/**
 * Says where points come from. The lines of a turn always add up to the change in the score.
 */
export interface PointLine {
  text: string;
  /** Null when the line is not about points */
  points: number | null;
  /** What to light up in the patch for this line */
  marks?: Marks;
}

export interface Marks {
  species: string[];
  /** Pairs of species joined by a link */
  links: [string, string][];
  /** The species the points are shown on */
  on?: string;
}

const mark = (on: string, species: string[] = [on], links: [string, string][] = []): Marks => ({ on, species, links });

import { settlementBonus } from './settlement';

type Patch = Pick<GameState, 'settlement' | 'patch' | 'held' | 'wished' | 'cover'> & Partial<Pick<GameState, 'regrowing' | 'count'>>;

/** "Cattail, Muskrat and 2 more" */
export function listed(names: string[], most = 3, last = 'and'): string {
  const shown = names.length > most ? names.slice(0, most - 1) : names;
  const rest = names.length - shown.length;
  const parts = rest > 0 ? [...shown, `${rest} more`] : shown;
  return parts.length > 1 ? `${parts.slice(0, -1).join(', ')} ${last} ${parts[parts.length - 1]}` : parts[0];
}

const linksIn = (board: Board, patch: string[]) => {
  const here = new Set(patch);
  return board.links.filter(l => here.has(l.from) && here.has(l.to));
};

/** Every point gained or lost between two patches. `why` says what happened to species that are gone. */
export function pointLines(board: Board, before: Patch, after: Patch, why = new Map<string, string>()): PointLine[] {
  const lines: PointLine[] = [];
  const bonus = settlementBonus(after.settlement) - settlementBonus(before.settlement);
  if (bonus) lines.push({ points: bonus, text: bonus > 0 ? 'Repeated settlement without deliveries' : 'The run without deliveries has ended' });
  const name = (id: string) => nameOf(board, id);
  const [was, is] = [foodChains(board, before.patch), foodChains(board, after.patch)];
  const worth = (chain: string[] | undefined) => STEP_POINTS[(chain?.length ?? 1) - 1];
  const rare = (id: string) => (isThreatened(board.speciesById.get(id)!) ? THREATENED_BONUS : 0);

  for (const [id, chain] of is) {
    const points = worth(chain) - worth(was.get(id));
    if (points !== 0) {
      const path = chain.map(name).join(' → ');
      const marks = mark(id, chain, chain.slice(1).map((to, i): [string, string] => [chain[i], to]));
      lines.push({ points, marks, text: !was.has(id) ? `Food chain: ${path}` : `${name(id)} is now ${points > 0 ? 'higher' : 'lower'} in its food chain: ${path}` });
    }
    if (!was.has(id) && rare(id)) lines.push({ points: rare(id), marks: mark(id), text: `${name(id)} is threatened` });
  }

  // Named after the species at the end that came or went, so the list says who is at the other end
  const linkLine = (links: Link[], changed: (id: string) => boolean, sign: 1 | -1) => {
    if (links.length === 0) return;
    const others = [...new Set(links.map(l => (changed(l.from) ? l.to : l.from)))].map(name);
    const ends = links.map(l => (changed(l.from) ? l.from : l.to));
    lines.push({
      // A broken link has nothing left to light up
      marks: sign > 0 ? mark(ends[0], [...new Set(links.flatMap(l => [l.from, l.to]))], links.map(l => [l.from, l.to])) : undefined,
      points: sign * links.length,
      text: sign > 0
        ? `${links.length} link${links.length === 1 ? '' : 's'}: with ${listed(others)}`
        : `${links.length} link${links.length === 1 ? '' : 's'} broken`,
    });
  };
  const key = (l: Link) => `${l.from}|${l.to}`;
  const [had, has] = [linksIn(board, before.patch), linksIn(board, after.patch)];
  const [hadKeys, hasKeys] = [new Set(had.map(key)), new Set(has.map(key))];
  linkLine(has.filter(l => !hadKeys.has(key(l))), id => !was.has(id), 1);

  const gone = before.patch.filter(id => !is.has(id));
  for (const id of gone) {
    const points = worth(was.get(id)) + rare(id);
    lines.push({ points: points > 0 ? -points : null, text: `${name(id)} ${why.get(id) ?? 'is gone'}` });
  }
  linkLine(had.filter(l => !hasKeys.has(key(l))), id => !is.has(id), -1);

  const [stood, stand] = [pillarsOf(board, before.patch), pillarsOf(board, after.patch)];
  for (const id of stand) if (!stood.has(id)) lines.push({ points: PILLAR_BONUS, marks: mark(id, [id], linksOf(board, after.patch, id).map(l => [l.from, l.to])), text: `${name(id)} is now a pillar of your patch, with ${linksOf(board, after.patch, id).length} links` });
  for (const id of stood) if (!stand.has(id)) lines.push({ points: -PILLAR_BONUS, text: `${name(id)} was a pillar of your patch` });

  const thrives = (patch: Patch) => new Set(patch.patch.filter(id => isThriving(board, { patch: patch.patch, count: patch.count ?? {} }, id)));
  const [throve, thrive] = [thrives(before), thrives(after)];
  for (const id of thrive) if (!throve.has(id)) lines.push({ points: THRIVING_BONUS, marks: mark(id), text: `${name(id)} is thriving, with ${THRIVING_AT} or more` });
  for (const id of throve) if (!thrive.has(id)) lines.push({ points: -THRIVING_BONUS, text: `${name(id)} is no longer thriving` });

  for (const { species, pest } of board.invaders) {
    const [was, is] = [before.cover[species.id] ?? 0, after.cover[species.id] ?? 0];
    if (is === was) continue;
    const what = is === 0 ? (pest ? 'is gone' : 'is out')
      : is < was ? 'is dying back'
      : was > 0 ? 'spread'
      : before.regrowing?.[species.id] ? 'grew back, because too little was planted in its place' : 'has invaded';
    lines.push({ points: (was - is) * COVER_POINTS, text: `${name(species.id)} ${what}` });
  }

  if (after.held && !before.held) lines.push({ points: HELD_BONUS, text: `${board.setback.name} came, and no animal had to leave` });
  if (after.wished && !before.wished) lines.push({ points: WISH_BONUS, text: board.dailyGoal ? 'Daily goal met' : 'Your wish came true' });
  return lines;
}

/** What a plant is good for, since it earns nothing for itself. */
function plantLine(board: Board, before: GameState, id: string): string {
  const name = nameOf(board, id);
  const lets = unlockedBy(board, before, id);
  if (lets.length > 0) return `${name} lets in ${listed(lets.map(other => nameOf(board, other)))}`;
  const eaters = before.patch.filter(other => board.needs.get(other)?.some(n => n.providers.includes(id)));
  if (eaters.length > 0) return `${name} gives ${listed(eaters.map(other => nameOf(board, other)))} something else to live on`;
  return `No animal here needs ${name} yet`;
}

/** The young of this turn, kept short: it happens every turn */
function bornLine(board: Board, before: GameState, after: GameState): string {
  const gained = after.patch.filter(id => countOf(board, after, id) > countOf(board, before, id)).length;
  return gained > 0 ? `, and ${gained} species grew in number` : '';
}

/** What a chapter opens up, in a few words */
function openedBy(board: Board, chapter: number): string {
  const { brings } = board.chapters![chapter - 1];
  return brings.length > 0 ? `${brings.length} new species are among your cards` : 'The land is yours to shape';
}

/** What a move changed besides the score. */
export function noteOn(board: Board, before: GameState, after: GameState, move: Move): string | null {
  const appetite = appetiteOf(after.herd, board);
  switch (move.type) {
    case 'add': return board.needs.has(move.id) ? null : plantLine(board, before, move.id);
    case 'pull': case 'event': return null;
    case 'share': return `It raises plants that thrive here for new games next to this patch. They are free there, and ${STOCK_PLANTS} go out at once`;
    case 'corridor': return 'What lives in one of the two places and goes on foot can walk to new games in the other, for good';
    case 'ladder': return 'The few fish that can climb it come by themselves in every new game there, for good';
    case 'open': return board.opens?.find(o => o.to === move.id)?.local?.effect ?? `Fish can come by themselves in every new game there, for good`;
    case 'seed': return `Little enough to do it no harm. It can grow from the start in a new long game next to this patch`;
    case 'fence': return `Deer can't reach ${nameOf(board, move.id)} any more`;
    case 'box': return before.patch.includes(move.id) ? `${nameOf(board, move.id)} can grow beyond ${HOLES_HOLD} now, as far as its food goes` : `${nameOf(board, move.id)} has a home here now`;
    case 'cull': return `${after.herd} deer left, ${appetite === 0 ? 'too few to do harm' : `eating ${appetite} plant${appetite === 1 ? '' : 's'} a turn`}`;
    case 'wall': return `Deer can't get through for ${WALL_TURNS} turns`;
    case 'hunt': return `The hunt takes deer every turn until ${HUNT_KEEPS} are left`;
    case 'stepBack': return `Payment ${after.long!.retreat!.paid} of 6 · ${after.volunteers} groups left`;
    case 'volunteer': return `You now gain ${incomeOf(board, after)} effort a turn`;
    case 'protect': return fieldJob(setbackOf(board, before).setback, board.setting.id, !!board.isLong)!.done.replace(/\.$/, '');
    case 'mow_part': return `A third of the field was cut. ${GROWN[after.woody!].name} now`;
    case 'mow': return `The whole field was cut at once. ${listed(hurtByMowing(board, before).map(id => nameOf(board, id))) ?? 'Nothing'} lost half`;
    case 'girdle': return `${TREES_CUT} of your ${nameOf(board, treeToCut(board, before)!)} are dying where they stand. In ${GIRDLED_FALLS_AFTER} turns they let the light in`;
    case 'fell': return `${TREES_CUT} of your ${nameOf(board, treeToCut(board, before)!)} are down. ${LIGHT[after.light!].name} now`;
    case 'gap_plan': return 'Whenever a gap closes over, a tree next to it comes out';
    case 'mow_plan': return after.meadow ? 'Volunteers rotate to the next third every two turns' : 'A third is mown each year in late summer, after the nesting season';
    case 'mend': case 'build': case 'outlet': case 'close': return 'The water moves at the end of the turn';
    case 'shell': return 'Wild young can settle on the new shell from this turn.';
    case 'stock': return 'Three young arrived by boat. The count without deliveries restarts.';
    case 'survey': return before.settlement!.wild + ' wild young and ' + before.settlement!.brought + ' brought young recorded.';
    case 'drain': return 'The lower outlet takes effect at the end of the turn';
    case 'dam': return isWet(before) ? `The dam holds for ${DAM_HOLDS} more turns` : `The ground gets wet. Plants of dry ground have less room, and life of wet ground feels at home`;
    case 'pond': return after.store ? 'The hollow will fill when water comes in' : `Pond life feels at home now${board.pondLife!.length > 0 ? `, and ${board.pondLife!.length} new species are among your cards` : ''}`;
    case 'runoff_cut': return 'Less fertilizer enters the pond';
    case 'skim': return 'Algae cleared from the surface';
    case 'landing': return 'An open casting spot beside the plants';
    case 'crew': return 'They pull out one invasive plant a turn, once it has been here for a turn';
    case 'deer_fence': return 'Deer can\'t reach any of your plants from now on';
    case 'nursery': return `Each turn it plants out ${NURSERY_GROWS} of your scarcest plant, or of one you choose`;
    case 'raise': return move.id === RAISE_SCARCEST ? 'It takes whichever plant there is least of' : `It adds ${NURSERY_GROWS} of them a turn while they have room`;
    case 'wish': return `You wish for something else now: ${wishOf(board, after)!.text}`;
    case 'goOn': return after.long!.chapter ? openedBy(board, after.long!.chapter) : 'The land has room for more now';
    case 'swap': return before.row.length > 0 ? 'All cards swapped for new ones' : 'Other animals are nearby';
    case 'end': return isOver(after) && !after.long ? 'The game is over' : `You gained ${incomeOf(board, before)} effort${bornLine(board, before, after)}`;
  }
}

/** What one move did, in the order it matters: points, then what else it was good for, then events. */
export function explainMove(board: Board, before: GameState, after: GameState, move: Move): PointLine[] {
  const lost = after.lost.slice(before.lost.length);
  const note = noteOn(board, before, after, move);
  return [
    ...pointLines(board, before, after, new Map(lost.map(l => [l.id, l.reason]))),
    ...(note ? [{ text: note, points: null }] : []),
    // An invader arriving or growing back costs points, so it has its own line already
    ...after.news.filter(line => !line.includes('has invaded') && !line.includes('grew back')).map(line => ({ text: line.replace(/\.$/, ''), points: null })),
  ];
}

export interface MoveRecord {
  /** 0 for what the starting plants were already worth */
  turn: number;
  title: string;
  points: number;
  lines: PointLine[];
  /** What caused what, when losing one species cost others */
  chains: string[];
  /** The few things that mattered most, when this ended a turn */
  headlines?: Headline[];
}

export function titleOf(board: Board, move: Move, before: GameState): string {
  switch (move.type) {
    case 'add': return `Added ${nameOf(board, move.id)}`;
    case 'share': return 'Shared the nursery';
    case 'event': return 'While you were away';
    case 'corridor': return `Made a wildlife corridor to ${board.roads!.find(r => r.to === move.id)!.name}`;
    case 'ladder': return `Built a ladder to ${board.opens!.find(o => o.to === move.id)!.name}`;
    case 'open': {
      const opening = board.opens!.find(o => o.to === move.id)!;
      return opening.local ? `Took out ${opening.what}` : `Opened the stream to ${opening.name}`;
    }
    case 'seed': return `Collected seed of ${nameOf(board, move.id)}`;
    case 'pull': return `Pulled out ${nameOf(board, move.id)}`;
    case 'fence': return `Fenced ${nameOf(board, move.id)}`;
    case 'box': return `Put up nest boxes for ${nameOf(board, move.id)}`;
    case 'cull': return 'Reduced the deer herd';
    case 'wall': return 'Built a brush wall';
    case 'hunt': return 'Arranged a yearly hunt';
    case 'stepBack': return 'Step back';
    case 'volunteer': return 'Invited volunteers';
    case 'protect': return fieldJob(setbackOf(board, before).setback, board.setting.id, !!board.isLong)!.label;
    case 'mow_part': return 'Mowed a third of the field';
    case 'mow': return 'Mowed the whole field';
    case 'girdle': return 'Killed a tree and left it standing';
    case 'fell': return 'Cut down a tree';
    case 'gap_plan': return 'Planned to keep the gaps open';
    case 'mow_plan': return 'Planned mowing by thirds';
    case 'mend': return 'Mended the dam';
    case 'build': return 'Built the dam higher';
    case 'outlet': return 'Opened the outlet';
    case 'close': return 'Closed the outlet';
    case 'shell': return 'Lay shell';
    case 'stock': return 'Bring young oysters';
    case 'survey': return 'Survey the reef';
    case 'drain': return 'Let some water out';
    case 'dam': return isWet(before) ? 'Mended the dam' : 'Dammed the creek';
    case 'pond': return 'Dug a pond';
    case 'runoff_cut': return 'Reduced fertilizer runoff';
    case 'skim': return 'Skimmed algae';
    case 'landing': return 'Opened a fishing spot';
    case 'crew': return 'Trained volunteers to pull weeds';
    case 'deer_fence': return 'Fenced the whole patch';
    case 'nursery': return 'Started a plant nursery';
    case 'raise': return move.id === RAISE_SCARCEST ? 'Set the nursery back to the scarcest plant' : `Set the nursery to raise ${nameOf(board, move.id)}`;
    case 'wish': return 'Asked for another wish';
    case 'goOn': return before.long!.chapter ? `Went on to chapter ${before.long!.chapter + 1}` : 'Went on to the second chapter';
    case 'swap': return before.row.length > 0 ? 'Swapped all cards' : 'Looked for other animals';
    case 'end': return 'End of the turn';
  }
}

/** Every move of a game, or the last ones, and what each did to the score. All of them add up to the total. */
export function movesOf(board: Board, moves: readonly Move[], last = Infinity, states?: readonly GameState[]): MoveRecord[] {
  // The states can be handed in when they are known, which saves playing the game again
  let state = states?.[0] ?? startGame(board);
  const record = (turn: number, title: string, lines: PointLine[], chains: string[] = []): MoveRecord =>
    ({ turn, title, lines, chains, points: lines.reduce((sum, l) => sum + (l.points ?? 0), 0) });
  const start = record(0, 'Starting plants', pointLines(board, { patch: [], held: false, wished: false, cover: {} }, state));
  const skipped = Math.max(0, moves.length - last);
  const played = moves.flatMap((move, i) => {
    const before = state;
    state = states?.[i + 1] ?? play(board, before, move);
    if (i < skipped) return [];
    const gone = state.lost.length - before.lost.length;
    const came = move.type === 'end' ? state.patch.filter(id => !before.patch.includes(id)).map(id => nameOf(board, id)) : [];
    const made = record(before.turn + 1, `${titleOf(board, move, before)}${gone > 0 ? `: ${gone} species lost` : ''}${came.length > 0 ? `: ${listed(came)} came` : ''}`, explainMove(board, before, state, move), chainsOfLoss(board, state.lost.slice(before.lost.length)));
    return move.type === 'end' ? { ...made, headlines: headlinesOf(board, before, state) } : made;
  });
  return start.points > 0 && skipped === 0 ? [start, ...played] : played;
}

/** What set off a chain of losses, and everyone who left because of it. Losses that reached no one else are left out. */
export const chainsOfLoss = (board: Board, lost: Loss[]): string[] => chainGroups(board, lost).map(c => c.text);

/** The same, with everyone in it */
export function chainGroups(board: Board, lost: Loss[]): { text: string; ids: string[] }[] {
  const byId = new Map(lost.map(l => [l.id, l]));
  // An animal that lost several foods at once is counted under the last of them to go
  const startOf = (loss: Loss): Loss => (loss.after?.length ? startOf(byId.get(loss.after[loss.after.length - 1])!) : loss);
  const left = new Map<Loss, string[]>();
  for (const loss of lost) {
    const start = startOf(loss);
    if (start !== loss) left.set(start, [...(left.get(start) ?? []), loss.id]);
  }
  return [...left].map(([{ id, reason }, ids]) => ({ ids: [id, ...ids], text: `${nameOf(board, id)} ${reason} → ${listed(ids.map(i => nameOf(board, i)), 4)} left` }));
}

/** The whole game as plain text, to share when something looks wrong. */
export function logOf(board: Board, records: MoveRecord[]): string {
  const signed = (n: number) => (n > 0 ? `+${n}` : `${n}`);
  return [
    `Build a Patch ${board.seed}, ${board.setting.id}`,
    ...records.flatMap(r => [
      `${r.turn > 0 ? `Turn ${r.turn}: ` : ''}${r.title} (${signed(r.points)})`,
      ...r.chains.map(chain => `  ${chain}`),
      ...r.lines.map(l => `  ${l.points === null ? '' : `${signed(l.points)} `}${l.text}`),
    ]),
  ].join('\n');
}

/** The parts of a score. The same everywhere, so they can be learned. */
export function partsOf(score: Score): { id: 'chain' | 'links' | 'pillars' | 'threatened' | 'thriving' | 'held' | 'wish' | 'cover' | 'settlement'; points: number }[] {
  return [
    ...(score.settlement === undefined ? [] : [{ id: 'settlement' as const, points: score.settlement }]),
    { id: 'chain', points: score.chain },
    { id: 'links', points: score.links },
    { id: 'pillars', points: score.pillars * PILLAR_BONUS },
    { id: 'threatened', points: score.threatened * THREATENED_BONUS },
    { id: 'thriving', points: score.thriving * THRIVING_BONUS },
    { id: 'held', points: score.held ? HELD_BONUS : 0 },
    { id: 'wish', points: score.wished ? WISH_BONUS : 0 },
    { id: 'cover', points: score.cover === 0 ? 0 : -score.cover * COVER_POINTS },
  ];
}

/** What this patch could have become: enough to want another try, without giving the way there. */
export function couldHaveBeen(board: Board, goal: Goal): string {
  const chains = [...foodChains(board, goal.end.patch).values()].sort((a, b) => b.length - a.length);
  const top = chains[0];
  const animals = goal.end.patch.filter(id => board.needs.has(id)).length;
  return `${goal.best} points were possible here, with ${animals} animals and ${nameOf(board, top[top.length - 1])} at the top of a food chain of ${top.length}.`;
}

/** One thing to try next time: whatever cost this game the most against the best one. */
export function tipFor(board: Board, state: GameState, goal: Goal): string {
  if (scoreOf(board, state.patch, state).total >= goal.best) return 'You matched the best game the computer found.';
  const eaten = state.lost.filter(l => l.reason.includes('deer')).length;
  const smothered = state.lost.filter(l => l.reason.includes('smothered')).length;
  const lost = state.lost.length;
  if (eaten >= 3 && eaten >= smothered) return `Deer ate ${eaten} plants, and you lost ${lost} species in all. Reduce the herd before it grows to 3, or fence the plants your animals need most.`;
  if (smothered >= 3) return `Invasive plants smothered ${smothered} plants. Pull them out as soon as they arrive: they cost less while they are small.`;
  const stripper = [...board.hunters.keys()].find(id => state.lost.some(l => l.reason.startsWith(`was stripped by ${nameOf(board, id)},`)));
  if (stripper) return `${nameOf(board, stripper)} ran wild and stripped a plant. Bring in something that hunts it, such as ${listed(board.hunters.get(stripper)!.map(id => nameOf(board, id)))}.`;
  const pest = board.invaders.find(i => i.pest && state.lost.some(l => l.reason === `was killed by ${nameOf(board, i.species.id)}`));
  if (pest) {
    const name = nameOf(board, pest.species.id);
    return pest.pest!.eatenBy.length > 0
      ? `${name} killed your trees. Bring in ${listed(pest.pest!.eatenBy.map(id => nameOf(board, id)))} before it spreads: they eat it${pest.pest!.onlySlowed ? ', which slows it' : ''}.`
      : `${name} killed your trees, and nothing here eats it. Give the animals that rely on them something else before it comes.`;
  }
  if (state.volunteers === 0 && goal.end.volunteers > 0) return 'Invite volunteers early. They pay for themselves within five turns.';
  const best = partsOf(scoreOf(board, goal.end.patch, goal.end));
  const [gap] = partsOf(scoreOf(board, state.patch, state)).map(({ id, points }, i) => ({ id, missing: best[i].points - points })).sort((a, b) => b.missing - a.missing);
  switch (gap.id) {
    case 'settlement': return 'Lay shell and survey wild young on separate turns without a delivery.';
    case 'chain':
      return `Build upward: a plant, an animal that eats it, then a hunter. Hunters earn ${STEP_POINTS[2]} and top hunters ${STEP_POINTS[3]}, against ${STEP_POINTS[1]} for a plant eater.`;
    case 'links':
      return 'Look for species that link to several already in your patch. Each link is a point.';
    case 'pillars':
      return `Gather species around a few that many others depend on. One with ${PILLAR_LINKS} links is a pillar, and a keystone species needs only ${KEYSTONE_LINKS}. Then keep it safe from deer.`;
    case 'held':
      return state.isProtected
        ? `Paying to stop the setback was safe, but it gave up the ${HELD_BONUS}-point bonus.`
        : `Before the setback strikes, give every animal a second source of food. If none has to leave, you earn ${HELD_BONUS}.`;
    case 'wish':
      if (board.dailyGoal) return `Plan for the daily goal from the start. ${wishOf(board, state)?.text}. It was worth ${WISH_BONUS} points.`;
      return `Plan for the wish from the start: ${wishOf(board, state)?.text}. It was worth ${WISH_BONUS}, and this patch could grant it.`;
    case 'threatened':
      return `Watch for threatened species. They cost 1 more effort, and earn ${THREATENED_BONUS} extra.`;
    case 'thriving':
      return `Give animals more than one food, and plant it early. An animal with ${THRIVING_AT} or more is thriving, and earns ${THRIVING_BONUS} extra.`;
    case 'cover':
      return `Pull out invasive plants, and bring in animals that eat a pest. Each step they spread costs ${COVER_POINTS} points.`;
  }
}
