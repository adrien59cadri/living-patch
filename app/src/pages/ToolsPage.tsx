import { Link } from 'react-router-dom';
import { useDataset } from '../hooks/useDataset';
import { ACTIONS, ACTION_BRANCHES } from '../lib/actions';
import type { ActionId } from '../lib/actions';
import { LESSONS } from '../lib/lessons';
import { LASTING_COST, MEND_COST, PROTECT_COST, VOLUNTEER_COST_RISES } from '../lib/numbers';
import { realTopic } from '../lib/realLife';
import { TOOL_CONTEXT } from '../lib/toolCatalog';
import { TREE, learnText } from '../lib/tree';

export default function ToolsPage() {
  const { storyDecks, storyCampaigns } = useDataset();
  const campaign = storyCampaigns.find(c => c.steps.every(step => storyDecks.some(deck => deck.id === step.place)));
  const campaignDecks = storyDecks.filter(deck => campaign?.steps.some(step => step.place === deck.id));
  const ids = Object.keys(ACTIONS) as ActionId[];
  return (
    <div className="space-y-6 text-sm leading-6 text-stone-700">
      <header>
        <h1 className="text-2xl font-bold text-stone-800">Tools and actions</h1>
        <p className="mt-1">Work you can do in Build a Patch. Availability and prices depend on the patch, its state and its rules.</p>
        <p className="mt-1"><Link to="/real" className="font-medium text-emerald-700 underline">In real life</Link> · <Link to="/play/how" className="font-medium text-emerald-700 underline">How to play</Link></p>
      </header>
      {Object.entries(ACTION_BRANCHES).map(([branchId, branch]) => (
        <section key={branchId} aria-label={branch.name} className="space-y-2">
          <h2 className="text-lg font-semibold text-stone-900">{branch.icon} {branch.name}</h2>
          {ids.filter(id => ACTIONS[id].branch === branchId).map(id => {
            const action = ACTIONS[id];
            const context = TOOL_CONTEXT[id];
            const world = TREE.find(b => b.move === (id === 'ladder' ? 'open' : id));
            const first = [
              ...(typeof action.from === 'number' ? [`Long game: chapter ${action.from}`] : []),
              ...(typeof action.from === 'function' ? ['The chapter depends on the patch'] : []),
              ...(action.needs?.map(need => `Campaign: ${typeof ACTIONS[need].name === 'string' ? ACTIONS[need].name : need}`) ?? []),
              ...(world?.first.map(learnText) ?? []),
              ...(action.how ? [action.how] : []),
            ];
            const offered = campaignDecks.filter(d => d.campaign_tools?.available.some(tool => tool === id));
            const unspecified = campaignDecks.filter(d => !d.campaign_tools);
            const effect = typeof action.does === 'string' ? action.does : world?.gives ?? 'The effect depends on the patch.';
            const price = id === 'protect' ? `${PROTECT_COST} effort, or ${LASTING_COST} for lasting protection`
              : typeof action.cost !== 'number' ? 'Depends on the patch'
                : id === 'volunteer' ? `${action.cost} effort, rising by ${VOLUNTEER_COST_RISES} for each group`
                  : id === 'pull' ? `${action.cost} effort at the first step, rising as it spreads`
                    : id === 'dam' ? `${action.cost} effort to build; ${MEND_COST} to repair`
                      : `${action.cost} effort`;
            return (
              <details key={id} data-action-id={id} className="rounded-lg border border-stone-200 bg-white">
                <summary className="cursor-pointer px-4 py-3 font-semibold text-stone-900">{action.icon} {typeof action.name === 'string' ? action.name : 'Name depends on the patch'}</summary>
                <div className="space-y-2 border-t border-stone-200 px-4 py-3">
                  <p>{effect}</p>
                  <p><strong>First:</strong> {first.length ? first.join('; ') : 'Depends on the patch and state'}.</p>
                  <p><strong>Price:</strong> {price}; the actual price can vary with the rules.</p>
                  <p><strong>Where:</strong> {context.where}; conditions still apply.</p>
                  <p><strong>Story campaign:</strong> {!campaign ? 'No story campaign is playable with the enabled packs yet.'
                    : `${offered.length ? `Listed in ${offered.map(d => d.name).join(', ')}.` : 'Not listed in any story patch.'}${unspecified.length ? ` Tools are not specified for ${unspecified.map(d => d.name).join(', ')}.` : ''}`}</p>
                  <p><strong>In real life:</strong> {context.lesson
                    ? <Link to={realTopic(context.lesson)} className="font-medium text-emerald-700 underline">{LESSONS[context.lesson].title}: research and sources</Link>
                    : 'A source for this work has not been found here.'}</p>
                </div>
              </details>
            );
          })}
        </section>
      ))}
    </div>
  );
}
