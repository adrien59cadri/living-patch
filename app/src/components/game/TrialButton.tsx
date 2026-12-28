import type { TrialKey } from '../../lib/trials';
import { useNavigate } from 'react-router-dom';
import { useUserPreferences } from '../../hooks/useUserPreferences';

export function TrialButton({ trial, to, label = 'Turn it on and play' }: {
  trial: 'betaReef' | TrialKey;
  to?: string;
  label?: string;
}) {
  const { preferences, setPreferences } = useUserPreferences();
  const navigate = useNavigate();
  return <button className="my-2 rounded-lg bg-emerald-700 px-4 py-3 font-semibold text-white" onClick={() => {
    if (!preferences[trial]) setPreferences({ ...preferences, [trial]: true });
    if (to) navigate(to);
  }}>{label}</button>;
}
