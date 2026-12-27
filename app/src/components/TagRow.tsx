import { Link } from 'react-router-dom';
import type { Species } from '../types';
import {
  formLabel,
  habitatLabel,
  dietLabel,
  behaviorLabel,
  monthsLabel,
} from '../lib/labels';
import { KeystoneBadge } from './KeystoneBadge';
import { ConservationBadge } from './ConservationBadge';
import { EcologicalStatusBadge } from './EcologicalStatusBadge';

function TagLink({ to, children }: { to?: string; children: React.ReactNode }) {
  if (!to) return <>{children}</>;
  return (
    <Link to={to} className="hover:opacity-75 transition-opacity rounded-full">
      {children}
    </Link>
  );
}

interface TagProps {
  label: string;
  variant?: 'form' | 'habitat' | 'diet' | 'behavior' | 'season';
}

function Tag({ label, variant = 'season' }: TagProps) {
  const variantStyles = {
    form: 'bg-amber-100 text-amber-800',
    habitat: 'bg-emerald-100 text-emerald-700',
    diet: 'bg-orange-100 text-orange-700',
    behavior: 'bg-cyan-100 text-cyan-700',
    season: 'bg-stone-100 text-stone-600',
  };

  return (
    <span className={`inline-block text-xs ${variantStyles[variant]} px-2 py-0.5 rounded-full`}>
      {label}
    </span>
  );
}

interface FormTagProps {
  form: string;
}

export function FormTag({ form }: FormTagProps) {
  return <Tag label={formLabel(form)} variant="form" />;
}

interface TagRowProps {
  species: Species;
  linkable?: boolean;
  /** How many other species it is linked to */
  links?: number;
}

export function TagRow({ species, linkable, links = 0 }: TagRowProps) {
  const seasonChip = monthsLabel(species.active_months);

  return (
    <div className="flex flex-wrap gap-1.5 items-center">
      <TagLink to={linkable ? `/species?form=${species.form}` : undefined}>
        <FormTag form={species.form} />
      </TagLink>
      {species.is_keystone && (
        <TagLink
          to={linkable && species.keystone_type ? `/species?keystone_type=${species.keystone_type}` : undefined}
        >
          <KeystoneBadge type={species.keystone_type} />
        </TagLink>
      )}
      {links > 0 && (
        <TagLink to={linkable ? '/?sort=links' : undefined}>
          <span className="inline-block text-xs bg-emerald-700 text-white px-2 py-0.5 rounded-full font-medium">
            Linked to {links} species
          </span>
        </TagLink>
      )}
      {species.conservation_status && (
        <TagLink
          to={linkable ? `/species?conservation_status=${species.conservation_status}` : undefined}
        >
          <ConservationBadge status={species.conservation_status} />
        </TagLink>
      )}
      {species.status && (
        <TagLink to={linkable ? `/species?ecological_status=${species.status}` : undefined}>
          <EcologicalStatusBadge status={species.status} />
        </TagLink>
      )}
      {(species.habitat ?? []).map(h => (
        <TagLink key={h} to={linkable ? `/species?habitat=${h}` : undefined}>
          <Tag label={habitatLabel(h)} variant="habitat" />
        </TagLink>
      ))}
      {(species.diet ?? []).map(d => (
        <Tag key={d} label={dietLabel(d)} variant="diet" />
      ))}
      {(species.behavior ?? []).map(b => (
        <Tag key={b} label={behaviorLabel(b)} variant="behavior" />
      ))}
      {seasonChip && <Tag label={seasonChip} variant="season" />}
    </div>
  );
}
