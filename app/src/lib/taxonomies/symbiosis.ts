import type { InteractionCategory, Symbiosis } from '../../types';

export interface SymbiosisDefinition {
  label: string;
  description: string;
  explanation: string;
}

export const SYMBIOSIS_DEFINITIONS: Record<InteractionCategory, SymbiosisDefinition> = {
  mutualism: {
    label: 'Mutualism — both benefit',
    description: 'Both species benefit from the relationship.',
    explanation:
      'In mutualism, both partners gain advantages. Bees pollinate flowers while gathering nectar. Hummingbirds feed on flower nectar while pollinating wildflowers. These relationships strengthen when both partners thrive.',
  },
  herbivory: {
    label: 'Herbivory — one feeds on a plant',
    description: 'An animal feeds on part of a plant: leaves, sap, seeds, fruit or nectar.',
    explanation:
      'The animal gains food; the plant usually survives. Monarch caterpillars eat milkweed leaves, deer browse twigs, and birds take seeds and fruit. Many insects can only raise young on one family of plants, so losing the plant means losing the insect.',
  },
  parasitism: {
    label: 'Parasitism — one lives at another\'s expense',
    description: 'One species benefits, the other is harmed.',
    explanation:
      'The parasite lives on or in its host and takes what it needs without giving anything back. Bear corn has no chlorophyll of its own and draws all its food from oak roots.',
  },
  predation: {
    label: 'Predation — one hunts another',
    description: 'A predator hunts and eats prey.',
    explanation:
      'The predator benefits by obtaining food; the prey is harmed or killed. Hawks hunt voles, and foxes hunt rabbits. Predation controls prey populations, preventing overgrazing or overconsumption of resources.',
  },
  competition: {
    label: 'Competition — rivals for the same resource',
    description: 'Species compete for the same resources.',
    explanation:
      'Both species are harmed when competing for limited food, water, or space. Dense plants compete for sunlight. When resources are scarce, one species may exclude another.',
  },
  commensalism: {
    label: 'Commensalism — one benefits, other unaffected',
    description: 'One species benefits, the other is unaffected.',
    explanation:
      'One partner gains while the other neither benefits nor is harmed. Epiphytes (plants growing on trees) use trees for support without damaging them. Remora fish attach to sharks for transport without harming the shark.',
  },
  amensalism: {
    label: 'Amensalism — one suppresses another',
    description: 'One species harms another without competing for the same resource.',
    explanation:
      'One species is suppressed or harmed while the other is unaffected or gains indirectly. Unlike competition, the two parties are not vying for the same resource — the harm is one-sided and often chemical or structural. Garlic mustard releases allelopathic compounds that destroy mycorrhizal fungal networks, starving native trees without competing with them directly. Invasive vines that smother native shrubs follow the same pattern.',
  },
};

export function getSymbiosisByType(
  type: InteractionCategory,
  symbiosis: Symbiosis[],
): Symbiosis[] {
  return symbiosis.filter((s) => s.type === type);
}

export function getSymbiosisExample(
  type: InteractionCategory,
  symbiosis: Symbiosis[],
): Symbiosis | undefined {
  const matches = getSymbiosisByType(type, symbiosis);
  return matches.length > 0 ? matches[0] : undefined;
}
