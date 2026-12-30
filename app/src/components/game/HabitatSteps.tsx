import type { Board, GameState } from '../../lib/board';
import { fitWords, helpFor, nextStep, stepsOf } from '../../lib/habitatSteps';

type Props = { board: Board; state: GameState };

export function HabitatSteps({ board, state, id }: Props & { id: string }) {
  const info = fitWords(board, state, id);
  if (!info) return null;
  const { steps, fits, now, title, cost } = info;
  const help = helpFor(board, state, fits, now);
  return <section aria-label={title} className="space-y-1 rounded-lg bg-stone-100 p-2 text-xs">
    <h3 className="font-semibold">{title}</h3>
    <ol className="flex gap-1 text-center">
      {steps.map(({ name }, i) => <li key={name} aria-current={i === now ? 'step' : undefined}
        className={`flex flex-1 flex-col justify-between rounded py-1 ${i === now ? 'ring-2 ring-stone-900' : ''} ${fits[i] === 'full' ? 'bg-emerald-800 text-white' : 'bg-white text-stone-800'}`}>
        <strong>{i === now ? '▼ Now' : i + 1}</strong>
        <span>{name}</span>
        <span>{fits[i] === 'full' ? '✓ Best' : fits[i] === 'less' ? 'Less room' : '× No'}</span>
      </li>)}
    </ol>
    {cost && <p>{cost}</p>}
    {help && <p className="font-semibold">{help}</p>}
  </section>;
}

/** Side view of the current field or canopy. Water has its own cross section. */
export function LandProfile({ board, state }: Props) {
  const land = stepsOf(state)!;
  const next = nextStep(board, state);
  const field = state.woody !== undefined;
  const n = land.now;
  const trees = field ? [0, 0, 0, 6, 6][n] : [6, 4, 2][n];
  return <div className="space-y-1">
    <svg viewBox="0 0 180 64" role="img" aria-label={land.title + ' · ' + land.steps[n].name} className="w-full rounded-md">
      <path fill="#d5effb" d="M0 0H180V64H0Z" />
      <circle cx="88" cy="12" r="8" fill="#f5bc42" />
      <path fill="#adc89c" d="M0 34Q30 12 90 36T180 28V60H0Z" />
      <path fill="#865737" d="M0 49Q70 44 180 50V64H0Z" />
      <path fill="#b5ca66" d="M0 46Q70 41 180 47V51Q70 46 0 50Z" />
      {[12,168,44,136,76,104].slice(0,trees).map((x,i) => <g key={x} transform={`translate(${x},47) scale(${field ? 0.83 : 1})`}>
        <ellipse cy="1" rx="20" ry="3" fill="#453d24" opacity=".35" />
        <path d="M-3 0L-1 -31L3 -31L3 0M0 -12L-13 -28L0 -18L10 -28Z" fill="#68442e" />
        <circle cy="-34" r="18" fill={i%3 ? '#256449' : '#164e40'} />
        <circle cx="-5" cy="-40" r="13" fill="#52844f" />
      </g>)}
      {[21,141,48,163,73,119,98].slice(0,field ? [0,2,7,4,2][n] : n).map(x => <g key={x} transform={`translate(${x} 46)`}>
        <circle cy="-8" r="11" fill="#49733c" /><circle cx="-8" cy="-7" r="8" fill="#799d40" />
        <path d="M0 2L-4 -12L0 -5L5 -14Z" fill="#674c25"/>
      </g>)}
      {Array.from({length: 24},(_,i)=><path key={i} transform={`translate(${7.6*i} ${47+i%3})`} fill={i%2?'#54752b':'#98b33d'} d="M0 2l-3 -8 4 4 1 -9 2 10 4 -5 -3 8Z" />)}
    </svg>
    {next && <details><summary className="cursor-pointer font-semibold">{next.name} in {next.turns} {next.turns === 1 ? 'turn' : 'turns'}</summary>{next.effects}.</details>}
  </div>;
}
