export interface HierarchyNode {
  key: string;
  children: HierarchyNode[];
}

/** The two levels of a word list: groups, and the words that name one of them. */
export function hierarchyOf(groups: readonly string[], words: Record<string, { group?: string }>) {
  const childrenOf = (group: string) => Object.keys(words).filter(word => words[word].group === group);
  const nodes: HierarchyNode[] = groups.map(key => ({ key, children: childrenOf(key).map(child => ({ key: child, children: [] })) }));
  return { nodes, childrenOf, topLevel: () => [...groups] };
}
