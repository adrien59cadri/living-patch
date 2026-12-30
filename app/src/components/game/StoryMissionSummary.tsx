import { ACTIONS } from '../../lib/actions';
import type { Board, GameState } from '../../lib/board';
import { CAMPAIGN_NEEDS } from '../../lib/campaignWork';
import { nameOf } from '../../lib/ground';
import { missionSpecies, missionWork } from '../../lib/missionSummary';
import { linkWords } from '../../lib/score';
import type { Timeline } from '../../lib/timeline';
import type { CampaignWork } from '../../../../pack-tools/lib/vocabulary';
import { Photo } from './Photo';

const NEEDS: Partial<Record<CampaignWork, readonly CampaignWork[]>> = CAMPAIGN_NEEDS;

function PatchPicture({ board, state, title }: { board: Board; state: GameState; title: string }) {
  const shown = state.patch.slice(0, 6);
  const weeds = Object.keys(state.cover).length;
  return <div className="min-w-0 flex-1 rounded-lg bg-emerald-50 p-2">
    <h4 className="font-semibold">{title}</h4>
    <p>{state.patch.length} species, {state.herd} deer, {weeds} {weeds === 1 ? 'kind' : 'kinds'} of weeds</p>
    <ul className="mt-2 space-y-1">
      {shown.map(id => <li key={id} className="flex items-center gap-1"><Photo board={board} id={id} className="h-7 w-7 rounded-full" /><span>{nameOf(board, id)}</span></li>)}
    </ul>
    {state.patch.length > shown.length && <p>and {state.patch.length - shown.length} more</p>}
  </div>;
}

export function StoryMissionSummary({ board, line }: { board: Board; line: Timeline }) {
  const start = line.states[0];
  const state = line.states[line.at];
  const species = missionSpecies(board, line);
  const work = missionWork(board, line).slice(0, 3);
  const tools = board.campaignTools;
  const known = new Set(state.campaignKnown ?? []);
  const initiallyKnown = new Set(start.campaignKnown ?? []);
  return <>
    <section aria-labelledby="mission-web" className="space-y-2">
      <h3 id="mission-web" className="text-lg font-semibold">The web you built</h3>
      <p>Keystones come first, then the species with the most links in this patch.</p>
      {species.length === 0 ? <p>No species remain in the patch.</p> : <ol className="space-y-2">
        {species.map(({ id, links, keystone }) => <li key={id} className="rounded-lg border border-emerald-200 p-2">
          <div className="flex items-center gap-2"><Photo board={board} id={id} className="h-12 w-12 rounded-full" /><div>
            <strong>{nameOf(board, id)}</strong>{keystone && <span> · Keystone</span>}
            <p>{links.length} link{links.length === 1 ? '' : 's'} in this patch</p>
          </div></div>
          {links.length > 0 && <ul className="ml-5 mt-1 border-l-2 border-emerald-300 pl-3">
            {links.map(link => <li key={`${link.from}/${link.to}`} className="flex items-center gap-2">
              <Photo board={board} id={link.from === id ? link.to : link.from} className="h-7 w-7 rounded-full" />
              <span>{linkWords(board, link, id)}</span>
            </li>)}
          </ul>}
        </li>)}
      </ol>}
    </section>
    <section aria-labelledby="mission-work" className="space-y-2">
      <h3 id="mission-work" className="text-lg font-semibold">The work that changed the most</h3>
      <p>Up to three kinds of work, ranked by their counted changes. The counts measure different things, not ecological importance.</p>
      {work.length === 0 ? <p>No counted work was done here.</p> : <ol className="space-y-1">
        {work.map(item => <li key={item.id}><span aria-hidden="true">{item.icon} </span><strong>{item.name}:</strong> {item.amount} {item.unit}</li>)}
      </ol>}
    </section>
    {tools && <section aria-labelledby="mission-tree" className="space-y-2">
      <h3 id="mission-tree" className="text-lg font-semibold">Technology tree</h3>
      <p>Work learned here is lit up. Knowing a tool does not mean it is available in every patch.</p>
      <ul className="space-y-1">
        {tools.available.map(id => {
          const action = ACTIONS[id];
          const name = typeof action.name === 'string' ? action.name : action.name(board);
          const requirements = NEEDS[id] ?? [];
          return <li key={id} className={`rounded-lg border p-2 ${known.has(id) ? 'border-emerald-600 bg-emerald-50' : 'border-stone-300 bg-stone-50'}`}>
            <span aria-hidden="true">{action.icon} </span><strong>{name}</strong> · {known.has(id) ? initiallyKnown.has(id) ? 'Already learned' : 'Learned here' : 'Not learned yet'}
            {requirements.length > 0 && <p className="text-xs">After {requirements.map(need => {
              const label = ACTIONS[need].name;
              return typeof label === 'string' ? label : label(board);
            }).join(' and ')}</p>}
          </li>;
        })}
        {tools.absent.map(({ id, reason }) => {
          const action = ACTIONS[id];
          const name = typeof action.name === 'string' ? action.name : action.name(board);
          return <li key={id} className={`rounded-lg border border-dashed p-2 ${known.has(id) ? 'border-emerald-600 bg-emerald-50' : 'border-stone-300'}`}>
            <span aria-hidden="true">{action.icon} </span><strong>{name}</strong> · {known.has(id) ? 'Already learned; not available here.' : 'Not available here.'} {reason}
          </li>;
        })}
      </ul>
    </section>}
    <section aria-labelledby="mission-pictures" className="space-y-2">
      <h3 id="mission-pictures" className="text-lg font-semibold">The patch before and after</h3>
      <div className="flex gap-2"><PatchPicture board={board} state={start} title="Before" /><PatchPicture board={board} state={state} title="After" /></div>
    </section>
  </>;
}
