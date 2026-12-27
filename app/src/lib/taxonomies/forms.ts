import type { Species } from '../../types';
import { FORMS, FORM_GROUPS, keysOf } from '../../../../pack-tools/lib/vocabulary';
import type { Form } from '../../../../pack-tools/lib/vocabulary';
import { hierarchyOf } from './hierarchy';

/** What each kind is, for the Learn page. The words themselves are in pack-tools/lib/vocabulary.ts. */
export const FORM_DESCRIPTIONS: Record<Form, string> = {
  bird:
    'Feathered vertebrates with wings, beaks, and hollow bones. Birds fill diverse ecological roles from apex predators to seed dispersers, pollinators, and cavity creators.',
  mammal:
    'Warm-blooded vertebrates with fur or hair. Include herbivores, predators, and omnivores. Create habitats, control populations, and disperse seeds.',
  plant:
    'Photosynthetic organisms that form the foundation of food webs, provide shelter and nesting sites, produce oxygen, stabilize soil, and cycle nutrients.',
  insect:
    'Six-legged arthropods with incredible diversity. Essential pollinators, decomposers, and food sources for birds and other animals. Indicators of ecosystem health.',
  invertebrate:
    'Animals without a backbone, other than insects: spiders, crabs, snails, worms and more.',
  amphibian:
    'Cold-blooded vertebrates that live both in water and on land. Include frogs, toads, and salamanders. Highly sensitive to environmental change; key indicators of ecosystem health.',
  reptile:
    'Cold-blooded vertebrates with scales. Include turtles, snakes, and lizards. Important predators and prey in aquatic and terrestrial ecosystems.',
  fish:
    'Animals that live in water and breathe with gills. Food for herons, kingfishers, otters and ospreys.',
  fungus:
    'Decomposers and mutualists that play essential roles in ecosystems. Break down dead organic matter, recycle nutrients, and form symbiotic relationships with plants. Include mushrooms, molds, and yeasts.',
  woodpecker:
    'Large, powerful-beaked birds that drum on wood to find insects and communicate. Important cavity creators that provide nesting sites for owls, kestrels, wood ducks, and flying squirrels.',
  raptor:
    'Birds of prey with sharp talons and hooked beaks. Hunt from open perches and while soaring. Control populations of small mammals, rodents, and other birds.',
  owl:
    'Night-hunting raptors with forward-facing eyes and silent flight. Hunt small mammals, rodents, and insects under cover of darkness. Depend on cavities created by other species.',
  vulture:
    'Large soaring birds that eat dead animals, which cleans up carcasses.',
  duck:
    'Waterfowl that dabble or dive for food in wetlands. Play important roles in aquatic food webs and nutrient cycling. Migrate seasonally.',
  wading_bird:
    'Long-legged birds that hunt in shallow water and wetlands. Feed on fish, amphibians, and invertebrates. Depend on healthy wetland ecosystems.',
  shorebird:
    'Birds of beaches, mudflats and bare ground, such as plovers and sandpipers. Many migrate very long distances.',
  galliforme:
    'Ground-dwelling birds such as turkeys, grouse and quail. They eat seeds, buds and insects.',
  songbird:
    'Small perching birds, such as robins, wrens and sparrows. Many eat insects in summer and seeds or fruit later on.',
  warbler:
    'Small songbirds with intricate songs and patterns. Most are spring and fall migrants passing through our region. Important insect controllers during breeding season.',
  hummingbird:
    'Tiny birds with rapid wing beats and needle-like beaks. Feed on nectar and small insects. Important pollinators for wildflowers and gardens.',
  corvid:
    'Crows, ravens and jays. Clever birds that eat almost anything, and hide food for later.',
  dove:
    'Plump seed-eating birds that feed on the ground.',
  kingfisher:
    'Birds that dive for fish from a perch, and nest in burrows in earth banks.',
  nightjar:
    'Birds that catch flying insects at dusk and at night, and rest by day, well hidden.',
  bat:
    'Flying mammals that hunt insects at night using echolocation. Essential pest controllers; eat thousands of insects per night. Important pollinators for some plants.',
  rodent:
    'Gnawing mammals such as squirrels, mice and beavers. Food for many hunters, and important carriers of seeds.',
  rabbit:
    'Rabbits and hares. They eat grass, herbs, buds and bark, and feed many predators.',
  shrew:
    'Tiny, very active hunters of insects and worms, most often under leaf litter.',
  canid:
    'The dog family: foxes, coyotes and wolves.',
  felid:
    'The cat family: bobcats and lynx here. They hunt by stealth.',
  mustelid:
    'Weasels, mink, otters, fishers and martens, along with skunks and badgers in this app. Most are hunters.',
  tree:
    'Woody plants that provide food, shelter, and structure for hundreds of other species. Root systems stabilize soil; canopies provide nesting and foraging sites.',
  shrub:
    'Woody plants smaller than trees that provide dense cover, nesting sites, and food (berries, seeds). Create layered habitat structure.',
  vine:
    'Plants that climb over others or up supports. Some feed wildlife, and some invasive ones smother trees.',
  wildflower:
    'Native flowering plants that attract pollinators and provide nectar and seeds. Color and diversity of the meadow; foundation of food webs.',
  grass:
    'Grasses and grass-like plants. They hold the soil, and shelter insects and ground-nesting birds.',
  algae:
    'Simple green life without roots, stems or leaves. The base of the food chain in ponds and lakes.',
  butterfly:
    'Winged insects with complete life cycles (egg, caterpillar, chrysalis, adult). Adults pollinate flowers; caterpillars are food for birds. Indicators of ecosystem health.',
  moth:
    'Winged insects closely related to butterflies. Many are nocturnal pollinators. Caterpillars are important food source for birds.',
  bee:
    'Flying insects vital for pollination. Transfer pollen between flowers, allowing fruits and seeds to develop. Support entire food webs through pollination.',
  ant:
    'Insects that live in colonies. They turn the soil, spread some wildflower seeds and feed woodpeckers.',
  beetle:
    'Diverse insects that live in soil, wood, and vegetation. Include predators and herbivores. Food for birds and other animals; decompose dead wood.',
  bug:
    'Insects with piercing-sucking mouthparts (aphids, true bugs). Feed on plant sap and are prey for birds, spiders, and beneficial insects.',
  dragonfly:
    'Large predatory insects with two pairs of wings. Hunt flying insects over water and wetlands. Aquatic nymphs are indicators of water quality.',
  grasshopper:
    'Jumping insects found in grasslands and meadows. Important herbivores; food for birds, spiders, and small mammals.',
  spider:
    'Eight-legged arachnids that hunt insects. Essential predators that control insect populations. Build webs or actively hunt.',
  crustacean:
    'Animals with a hard outer shell and jointed legs, such as crayfish, crabs and lobsters.',
  mollusk:
    'Soft-bodied animals, most with a shell, such as mussels, oysters and snails. Mussels and oysters filter the water.',
  frog:
    'Amphibians that live partly in water, partly on land. Tadpoles eat algae; adults eat insects. Indicators of water quality; vulnerable to habitat loss.',
  toad:
    'Amphibians with dry, bumpy skin that live mostly on land and breed in water.',
  salamander:
    'Small amphibians that live in moist habitats. Predators of insects and other invertebrates. Indicators of forest health and water quality.',
  turtle:
    'Reptiles with hard shells that live in water or on land. Play important roles in aquatic and terrestrial ecosystems. Long-lived and slow to reproduce.',
  snake:
    'Legless reptiles that swallow their prey whole. Many eat rodents.',
  lizard:
    'Scaly reptiles, most of them with four legs. They warm up in the sun and mostly eat insects.',
};

export const FORM_HIERARCHY = hierarchyOf(keysOf(FORM_GROUPS), FORMS);

export const getTopLevelForms = FORM_HIERARCHY.topLevel;
export const getChildForms = FORM_HIERARCHY.childrenOf;

export function getFormExamples(form: string, speciesById: Map<string, Species>, taxonomicGroupIds?: Set<string>): Species[] {
  const groupIds = taxonomicGroupIds || new Set<string>();
  const examples: Species[] = [];
  speciesById.forEach((species) => {
    if (species.form === form && !groupIds.has(species.id) && examples.length < 3) {
      examples.push(species);
    }
  });
  return examples;
}
