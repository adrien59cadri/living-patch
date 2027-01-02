import type { Campaign, Deck, Species, Symbiosis } from '../types';
import { codeIn, shortCodeIn } from './debugLog';
import type { GameCode } from './debugLog';
import { longGameIn, puzzleIn, wildGameIn } from './decks';
import { validTools } from './gameStorage';
import { playable, OLDEST_RULES, SKIRMISH_TOOLS_RULES } from './rules';
import { totalOf } from './score';
import type { Board, Goal } from './board';
import { stateAt, timelineOf } from './timeline';
import { CAMPAIGN_WORK } from '../../../pack-tools/lib/vocabulary';
import { campaignBoard } from './campaign';

interface Data { decks: Deck[]; storyDecks?: Deck[]; storyCampaigns?: Campaign[]; species: Species[]; symbiosis: Symbiosis[] }
const invalid = 'This game could not be replayed. Check the code and the enabled packs.';

/** `tried` is there when a game was dealt but its moves or its check line do not fit, to find out where */
export function replayGame(input: string, { decks, storyDecks = [], storyCampaigns = [], species, symbiosis }: Data) {
  let error = invalid;
  try {
    const text = input.trim();
    const log = /^(Short|Replay) code: /m.test(text) ? text : 'Short code: ' + text;
    let board: Board | null = null;
    let goal: Goal | null = null;
    const deal = ({ place, mode, seed, rules = 1, help, skirmishTools, campaignId, campaignKnownAtStart }: Omit<GameCode, 'moves'>) => {
      if (rules < OLDEST_RULES || String(seed).includes('!pond1')) {
        error = 'This code is from an older version of the game. Start a new patch.';
        return null;
      }
      if (!seed || typeof seed !== 'string' || !['day', 'long', 'wild'].includes(mode)
        || !playable(rules)) return null;
      if (skirmishTools !== undefined && (!validTools(skirmishTools) || rules < SKIRMISH_TOOLS_RULES ||
        (mode !== 'long' && !(mode === 'day' && seed.startsWith('practice-'))))) return null;
      if ((campaignId === undefined) !== (campaignKnownAtStart === undefined)) return null;
      if (campaignKnownAtStart !== undefined && (!Array.isArray(campaignKnownAtStart)
        || campaignKnownAtStart.some(id => !CAMPAIGN_WORK.some(work => work === id)) || mode !== 'wild' || help)) return null;
      const deck = (campaignId === undefined ? decks : storyDecks).find(d => d.id === place);
      if (!deck) {
        if (place === 'elorn') error = 'Enable the France pack in Settings to replay this game.';
        return null;
      }
      if (help && (typeof help.name !== 'string' || typeof help.place !== 'string'
        || ![help.species, help.seeds, help.stock ?? [], help.brought ?? []].every(list =>
          Array.isArray(list) && list.every(id => typeof id === 'string'))
        || !(help.from === undefined || (Array.isArray(help.from) && help.from.every(giver =>
          typeof giver?.name === 'string' && Array.isArray(giver.gives)))))) return null;
      if (mode === 'day') {
        // Game logs use the board seed. The daily loader adds its own place suffix.
        const date = seed.endsWith('@' + place) ? seed.slice(0, -place.length - 1) : seed;
        const puzzle = puzzleIn(deck, species, symbiosis, date);
        goal = puzzle?.goal ?? null;
        board = puzzle && skirmishTools ? { ...puzzle.board, skirmishTools } : puzzle?.board ?? null;
      } else {
        if (campaignId !== undefined) {
          const campaign = storyCampaigns.find(c => c.id === campaignId && c.story && c.steps.some(step => step.place === place));
          if (!campaign) return null;
          board = campaignBoard(campaign, place, { seed, rules, moves: [], campaignKnownAtStart }, { species, symbiosis, decks: storyDecks });
        } else {
          board = mode === 'wild' ? wildGameIn(deck, species, symbiosis, seed, rules, help)
            : longGameIn(deck, species, symbiosis, seed, rules, help, skirmishTools);
        }
      }
      return board;
    };

    const full = codeIn(log);
    if (full && !deal(full)) return { error };
    const code = full ?? shortCodeIn(log, deal, 3000);
    if (!code || !board || code.moves.length > 3000) return { error, tried: { board: board as Board | null, code, log } };
    const line = timelineOf(board, code.moves);
    if (!line) return { error, tried: { board: board as Board | null, code, log } };
    const end = stateAt(line);
    const summary = /^Build a Patch .+: turn (\d+), (\d+) species, (-?\d+) points\r?$/m.exec(text);
    if (summary && (+summary[1] !== end.turn + 1 || +summary[2] !== end.patch.length || +summary[3] !== totalOf(board, end))) {
      return { error: 'This replay no longer matches its original turn, species or score.', tried: { board: board as Board | null, code, log } };
    }
    return { code, board: board as Board, goal: goal as Goal | null, line };
  } catch {
    return { error };
  }
}
