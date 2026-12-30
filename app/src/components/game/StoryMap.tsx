import type { Campaign } from '../../types';

export function StoryMap({ campaign, done, onBegin }: { campaign: Campaign; done: number; onBegin: () => void }) {
  return (
    <section aria-label="Campaign map" className="space-y-3 rounded-xl border border-stone-200 bg-white p-4">
      <h2 className="text-lg font-bold text-stone-900">{campaign.name}</h2>
      <p>{campaign.about}</p>
      <ol className="space-y-2">
        {campaign.steps.map((step, index) => (
          <li key={step.id} className="rounded-lg border border-stone-200 p-3">
            <strong><span aria-hidden="true">{step.icon}</span> {step.name}</strong>
            {index < done ? <span> · Finished</span> : index === done
              ? <button onClick={onBegin} className="mt-2 block rounded-lg bg-emerald-700 px-3 py-2 font-medium text-white hover:bg-emerald-800">Begin {step.name}</button>
              : <span> · Locked until the previous patch is finished</span>}
          </li>
        ))}
      </ol>
      {done >= campaign.steps.length && <p>{campaign.end}</p>}
    </section>
  );
}
