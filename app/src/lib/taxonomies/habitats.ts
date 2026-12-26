import type { Species } from '../../types';
import { HABITATS, HABITAT_GROUPS, keysOf } from '../../../../pack-tools/lib/vocabulary';
import type { Habitat, HabitatGroup } from '../../../../pack-tools/lib/vocabulary';
import { hierarchyOf } from './hierarchy';

/** What each habitat is, for the Learn page. The words themselves are in pack-tools/lib/vocabulary.ts. */
export const HABITAT_DESCRIPTIONS: Record<Habitat | HabitatGroup, string> = {
  wooded:
    'Canopy-covered habitats ranging from dense deciduous and mixed forests to more open woodlands and forest edges. Support species dependent on shade, leaf litter, cavities, and layered structure.',
  aquatic:
    'Water-influenced habitats from open ponds and streams to marshes, beaver ponds, and vernal pools. Critical for waterfowl, amphibians, aquatic insects, and riparian species.',
  open:
    'Grasslands, fields, and meadows with little or no woody cover. Support grassland-nesting birds, pollinators, and large herbivores. Increasingly rare due to land use change.',
  scrub:
    'Shrubby thickets, rocky outcrops, slopes, and disturbed or transitional areas. Provide refugia for edge-adapted species, reptiles, and early-successional insects.',
  coastal:
    'Beaches, dunes, salt marshes, rocky shores and the sea itself. Shaped by salt, tides and storms.',
  urban:
    'Human-managed green spaces including gardens, parks, and suburban greenways. Increasingly important refugia for urban-adapted wildlife and pollinator corridors.',
  forest:
    'Continuous canopy forest dominated by mature trees. High structural diversity with distinct canopy, understory, and ground layers.',
  deciduous_forest:
    'Forest of trees that drop their leaves in fall, such as oak, hickory and beech. Spring wildflowers bloom before the canopy closes.',
  mixed_forest:
    'Broadleaf trees and conifers growing together, as on cool slopes where hemlock mixes with beech and birch.',
  coniferous_forest:
    'Forest of pine, spruce or hemlock. Evergreen shade keeps it cool in summer and sheltered in winter.',
  pine_savanna:
    'Open, grassy pine woods kept clear by regular fires, as in the longleaf pine country of the Southeast.',
  woodland:
    'More open tree-covered habitat with grassy or shrubby understory. Transition zone between forest and open land.',
  forest_edge:
    'Boundary between forest and open habitat. High biodiversity zone where forest and field species overlap.',
  wetland:
    'Saturated soil habitat supporting water-adapted vegetation. Provides water filtration, flood control, and habitat for amphibians and waterfowl.',
  marsh:
    'Shallow wetland dominated by emergent vegetation like cattails and sedges. Productive breeding habitat for waterfowl and amphibians.',
  swamp:
    'Wetland with trees or shrubs, such as red maple or Atlantic white cedar standing in wet ground.',
  bog:
    'Wet, acidic and poor in nutrients, built up from peat moss. Few plants can grow here, and some of them trap insects.',
  vernal_pool:
    'Woodland pool that fills in spring and dries by summer. With no fish in it, it is where wood frogs and spotted salamanders breed.',
  pond:
    'Standing water body with littoral vegetation. Key habitat for amphibians, aquatic insects, and waterfowl.',
  lake:
    'Large, deep standing water. Loons, eagles and big fish need the space.',
  stream:
    'Small running water. Cold, clean streams hold trout, crayfish and stream insects.',
  river:
    'Flowing water from mountain rivers to wide tidal reaches. Route for eels, shad and salmon between the sea and fresh water.',
  streamside:
    'The banks of streams and rivers. Many species drink, feed and travel along them, and their plants shade and protect the water.',
  meadow:
    'Diverse grassland rich in wildflowers and grasses. Supports pollinators, grasshoppers, and meadow-nesting birds.',
  wet_meadow:
    'Low-lying grassy area with seasonally high water table. Hosts sedges, rushes, and wetland-dependent birds.',
  grassland:
    'Wide open land under grass. Home to ground-nesting birds that avoid trees.',
  field:
    'Open farmed or fallow ground and its margins. Used by foraging raptors, seed-eating birds, and small mammals.',
  farmland:
    'Agricultural fields and pastures. Important winter foraging habitat for many species adapted to open disturbed land.',
  shrubland:
    'Dense shrubby vegetation in early-successional or disturbed habitats. Nesting cover for thrashers, towhees, and cottontails.',
  rocky_slope:
    'Exposed rock faces and talus. Warm microhabitats used by reptiles, rock-dwelling invertebrates, and cliff-nesting raptors.',
  cave:
    'Dark, damp shelter with a steady temperature. Bats spend the winter here.',
  beach:
    'Open sand between the tide line and the dunes. Shorebirds and sea turtles nest here, and horseshoe crabs come to spawn.',
  dune:
    'Sand hills held in place by beachgrass and shrubs. Shelter the land behind them from storms.',
  salt_marsh:
    'Grassy wetland flooded by the tide. Nursery for fish and crabs, and home to birds found nowhere else.',
  estuary:
    'Where rivers meet the sea and fresh water mixes with salt, as in Chesapeake Bay. Oysters, eelgrass and young fish thrive here.',
  rocky_shore:
    'Rock and tide pools washed by waves, typical of Maine. Mussels, crabs and seaweeds cling on between the tides.',
  ocean:
    'Open salt water beyond the shore. Feeding ground of whales, seals, seabirds and schools of fish.',
  garden:
    'Cultivated domestic and community gardens. High use by pollinators, songbirds, and small mammals when planted with native species.',
  town:
    'Streets, yards and parks. Home to species that put up with people, and a stopover for migrating birds.',
  roadside:
    'Verges and other broken ground. Quickly taken over by pioneers and by invasive plants.',
};

export const HABITAT_HIERARCHY = hierarchyOf(keysOf(HABITAT_GROUPS), HABITATS);

export const getTopLevelHabitats = HABITAT_HIERARCHY.topLevel;
export const getChildHabitats = HABITAT_HIERARCHY.childrenOf;

export function getHabitatExamples(habitatKey: string, speciesById: Map<string, Species>): Species[] {
  return Array.from(speciesById.values())
    .filter(s => s.habitat?.some(h => h === habitatKey))
    .slice(0, 3);
}
