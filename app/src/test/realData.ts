/** The real data, joined the way the build does it. */
import { bundlePack } from '../../../pack-tools/lib/bundle';
import type { Interaction, Pack, Taxon } from '../../../pack-tools/lib/schema';
import taxaFile from '../../../pack-tools/taxa.json';
import linksFile from '../../../pack-tools/interactions.json';
import baseFile from '../../../pack-tools/packs/0-base.json';
import coastFile from '../../../pack-tools/packs/3-maryland-to-maine.json';

const bundle = (file: unknown) => bundlePack(file as Pack, taxaFile.taxa as Taxon[], linksFile.interactions as Interaction[]);

export const basePack = bundle(baseFile);
export const coastPack = bundle(coastFile);
