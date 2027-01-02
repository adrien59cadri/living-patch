/**
 * What is real behind each part of the game, for those who want to know. Every fact has a source that was
 * checked, and every lesson says what the game makes up. Shown only when asked for.
 */
export type LessonId = 'fishing' | 'poor_settlement' | 'deer' | 'invasive' | 'pest' | 'runaway' | 'flood' | 'drought' | 'dam_break' | 'dry_year' | 'runoff' | 'blight' | 'volunteers' | 'neighbors' | 'patches' | 'open_stream' | 'corridor' | 'meadow' | 'light' | 'pond' | 'dam' | 'boxes' | 'keystone' | 'foodweb';

export interface Lesson {
  icon: string;
  title: string;
  real: string[];
  /** What the game simplifies */
  game: string;
  sources: { title: string; url: string }[];
}

export const LESSONS: Record<LessonId, Lesson> = {
  fishing: {
    icon: '🎣', title: 'Keeping the pond fishable',
    real: ['Fertilizer runoff can feed algae. Reducing inputs and planting a buffer can help.'],
    game: 'The four water sections, clearing speed, effort and fishing spot are invented. The brook crayfish lives in the feeder stream in this story. Local populations and stocking are unknown.',
    sources: [{ title: 'Penn State pond management', url: 'https://extension.psu.edu/management-of-fish-ponds-in-pennsylvania' }],
  },
  deer: {
    icon: '🦌',
    title: 'Why deer matter',
    real: [
      'Deer eat some plants far more than others. Where there are many deer, young oaks and wildflowers struggle to grow back.',
      'In the Pennypack valley, the Pennypack Trust fences deer out of gaps in the woods and old fields. Pennsylvania also allows extra hunting where forests can\'t grow back.',
      'Coyotes do eat fawns, but in the East they do not lower deer numbers by themselves.',
      'Foresters pile logging brush into tall walls that keep deer out while young trees grow, an idea developed at Cornell.',
      'Some parks arrange a hunt every year. Philadelphia has run one that included Pennypack Park.',
    ],
    game: 'How many deer there are, how fast they increase and what they cost you are game rules, not measurements. In a long game a coyote, black bear or bobcat slows the herd by half, though no study gives that number.',
    sources: [
      { title: 'USGS: what kills fawns in Pennsylvania', url: 'https://pubs.usgs.gov/publication/70027090' },
      { title: 'Pennsylvania Game Commission: predators and the deer population', url: 'https://www.pa.gov/agencies/pgc/wildlife/discover-pa-wildlife/white-tailed-deer/predation-and-deer-population' },
      { title: 'Pennypack Trust story map', url: 'https://storymaps.arcgis.com/stories/93717060116148d58b0f277366603ce2' },
      { title: 'Pennsylvania DCNR: deer management', url: 'https://www.pa.gov/agencies/dcnr/conservation/wildlife-biodiversity/biodiversity-managament/deer-management.html' },
      { title: 'Rutgers: plants rated by deer resistance', url: 'https://extension.rutgers.edu/deer-resistant-plants' },
      { title: 'Penn State: coyotes and deer', url: 'https://www.psu.edu/news/research/story/research-indicates-coyote-predation-deer-east-manageable' },
      { title: 'Cornell: slash walls', url: 'https://cals.cornell.edu/news/2025/10/slash-walls-prevent-deer-impacts-forest-regeneration' },
      { title: 'Northeast Times, 2015: deer management in city parks', url: 'https://northeasttimes.com/2015/04/24/deer-management-program-helps-control-overpopulation' },
    ],
  },
  invasive: {
    icon: '🌿',
    title: 'Why invasive plants are pulled out',
    real: [
      'An invasive plant comes from elsewhere, spreads fast and crowds out the plants that local animals live on.',
      'Deer make it harder. In a five-year study in Maryland and Virginia, young oaks increased only where invasive plants were removed and deer were kept out.',
      'Pulling once is rarely the end of it. In a wood at Penn State, invasive shrubs were removed again and again for seven years. Native plants then came back in greater numbers than in parts that were hardly invaded.',
    ],
    game: 'One or two new plants are enough to keep an invasive plant out, and it returns after a set number of turns. Real restoration takes years of repeated work.',
    sources: [
      { title: 'Penn State: native plants rebound', url: 'https://www.psu.edu/news/research/story/native-forest-plants-rebound-when-invasive-shrubs-are-removed' },
      { title: 'Bourg and others, 2017: deer and invasive plants', url: 'https://doi.org/10.1093/aobpla/plx046' },
    ],
  },
  pest: {
    icon: '🐛',
    title: 'Insects that kill trees',
    real: [
      'Some insects brought from abroad kill trees here. Emerald ash borer kills ashes, woolly adelgid kills hemlocks, and spongy moth caterpillars can kill oaks after two or three bad years.',
      'Woodpeckers dig out many ash borer larvae, but are not thought to stop it by themselves.',
      'Birds and small mammals help keep spongy moth numbers low. Once an outbreak begins, they no longer make much difference.',
      'Pennsylvania releases beetles from abroad that eat only woolly adelgids.',
    ],
    game: 'One kind of animal that eats a pest keeps it from spreading, and two drive it out. The emerald ash borer is only slowed: it spreads less often with each kind of bird, and stays while an ash is left. Real outbreaks are harder to stop, and real trees take years to die.',
    sources: [
      { title: 'Penn State Extension: spongy moth and oaks', url: 'https://extension.psu.edu/spongy-moth-impacts-to-oak-forests-in-pennsylvania' },
      { title: 'Pennsylvania DCNR: hemlock woolly adelgid', url: 'https://www.pa.gov/agencies/dcnr/conservation/forests-and-tree/insects-and-diseases/hemlock-woolly-adelgid.html' },
      { title: 'Jennings and others, 2013: woodpeckers and ash borers', url: 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC3857315/' },
      { title: 'US Forest Service, 1995: what eats spongy moths', url: 'https://webarchive.library.unt.edu/web/20130216084233/http:/na.fs.fed.us/wv/eis/info_bulletins/info_bull3.pdf' },
    ],
  },
  runaway: {
    icon: '🍽️',
    title: 'Too many plant eaters',
    real: [
      'Small plant eaters can multiply fast. Meadow voles reach a peak every 2 to 5 years, and eat bark and crops when there are many.',
      'Hawks, owls, snakes, weasels and foxes all hunt voles. They can help keep numbers low, but often can\'t stop a boom, because voles breed faster than they do.',
      'Birds that eat caterpillars can help trees. In one study white oaks grew more where birds could reach them. In another, birds made no clear difference to young oaks.',
    ],
    game: 'One hunter is enough to settle a plant eater, and without one it always runs wild. Real numbers also follow food, weather and disease. Only eating leaves, bark, sap or prey uses anything up here, not taking nectar, seeds or fruit.',
    sources: [
      { title: 'Penn State Extension: voles', url: 'https://extension.psu.edu/voles' },
      { title: 'Marquis and Whelan, 1994: birds and white oak', url: 'https://doi.org/10.2307/1941605' },
      { title: 'USGS, 2002: weak effects of birds on young oaks', url: 'https://pubs.usgs.gov/publication/70024205' },
    ],
  },
  flood: {
    icon: '🌊',
    title: 'Floods and bare banks',
    real: [
      'Flooding and eroding banks are known problems along Pennypack Creek.',
      'Plants that belong by the water cope with floods better than others.',
      'Cuttings of black willow and dogwood root into the bank and help stop it washing away. On a bank that is eroding badly, plants may not be enough on their own.',
      'Trees and shrubs along streams also slow water running off the land.',
    ],
    game: 'A real flood spares some dry-land plants and harms some creekside ones. Here it goes by where each plant grows. Three kinds of bank-holding trees or shrubs stop any flood at once; real roots take years, and the list of which plants count is the game\'s own.',
    sources: [
      { title: 'Missouri Department of Conservation · Tree revetments', url: 'https://mdc.mo.gov/your-property/improve-your-property/habitat-management/pond-stream-management/streams-tree' },
      { title: 'Pennypack Creek study, Temple University', url: 'https://tyler.temple.edu/sites/tyler/files/p/PPCreek_ExecSum.pdf' },
      { title: 'Penn State Extension: live staking', url: 'https://extension.psu.edu/live-staking-a-how-to-guide' },
      { title: 'Penn State Extension: streambank stabilization', url: 'https://extension.psu.edu/streambank-stabilization' },
      { title: 'Pennsylvania DCNR: streamside buffers', url: 'https://www.dcnr.pa.gov/GoodNatured/Pages/Article.aspx?post=79' },
    ],
  },
  runoff: {
    icon: '🟤',
    title: 'Hedges and clear rivers',
    real: [
      'Hedges in Brittany often stand on banks of earth. They slow the rain that runs off the fields and catch the soil it carries.',
      'More than 40,000 km of them were torn out in Brittany when fields were made bigger after the war.',
      'Soil that reaches a stream settles between the stones. Young pearl mussels then get no oxygen and die. Salmon and trout bury their eggs in the same clean gravel.',
      'Hedges also keep water in the land. One guide for farmers says a metre of hedge can hold 7,000 litres of rain.',
      'Bats such as the greater horseshoe bat follow hedges on their way to feed.',
    ],
    game: 'How many kinds of trees and shrubs join up the hedges is a game rule. A real hedge works by where it stands: across the slope, and without gaps. It does little against very big floods, and on granite its effect may be smaller. Mud also comes from other places than fields.',
    sources: [
      { title: 'Eau & Rivières de Bretagne: Le bocage (in French)', url: 'https://bretagne-environnement.fr/sites/default/files/imports/Brochure/bocage.pdf' },
      { title: 'Le bocage en Bretagne, 2018 (in French)', url: 'https://bretagne-environnement.fr/sites/default/files/imports/dossier_le_bocage_en_bretagne_2018_web.pdf' },
      { title: 'USDA · Filter strips', url: 'https://www.nrcs.usda.gov/conservation-basics/land/forests/agroforestry-systems/filter-strip' },
      { title: 'Merot, 1999: hedges and water in Brittany', url: 'https://hal.science/hal-00885959' },
      { title: 'Eau & Rivières de Bretagne: hedges for farmers (in French)', url: 'https://eau-et-rivieres.org/sites/erb.fr/files/pdf/22/Livret%20bocage%20OFB%20agriculteurs%20A4.pdf' },
      { title: 'Wikipedia: freshwater pearl mussel', url: 'https://en.wikipedia.org/wiki/Freshwater_pearl_mussel' },
    ],
  },
  drought: {
    icon: '☀️',
    title: 'Drought',
    real: ['Covering bare soil around plants with leaves or straw reduces evaporation. Real mulch breaks down and needs replacing.', 'It happens near Philadelphia too: southeastern Pennsylvania was under a drought watch in autumn 2024.', 'Plants that only grow on wet ground have the most to lose.'],
    game: 'In long games, a second turn with empty soil can kill wet plants. Mulching prevents that loss and stops evaporation on the first turn of every drought. Empty soil still slows growth. The exact timing and lasting protection are game choices.',
    sources: [{ title: 'University of Minnesota Extension · Mulching for soil and garden health', url: 'https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/mulching-for-soil-and-garden-health' }, { title: 'National Weather Service: drought statement, November 2024', url: 'https://www.weather.gov/media/phi/DGT/DGT_PHI_11012024.pdf' }],
  },
  dam_break: {
    icon: '🌧️',
    title: 'When a beaver dam gives way',
    real: [
      'Beavers mend their dam all the time. The Pennsylvania Game Commission says an abandoned one may last several years, until it gives way in the spring thaw or after long, hard rain.',
      'Most of the water then drains off. Grass grows in the rich soil first, and berry bushes and shrubs later.',
      'At a beaver pond in Alabama, a meadow of soft rush covered the whole pond within a year of the last break. Alders moved in after it.',
      'In time it can turn back into woodland, until beavers return.',
    ],
    game: 'In Long and Let them come, damage can open a leak or lower an already leaking dam. Beavers get their repair turn before you choose a job. At End any water above the new limit runs out. In a daily game an unprotected break can drain the pond in one turn.',
    sources: [
      { title: 'Pennsylvania Game Commission: beaver', url: 'https://www.pa.gov/agencies/pgc/wildlife/discover-pa-wildlife/beaver' },
      { title: 'Penn State: the life of a pond', url: 'https://www.psu.edu/news/research/story/life-pond' },
      { title: 'University of Alabama: a wetland after its beaver dam failed', url: 'https://twe.as.ua.edu/?p=15' },
    ],
  },
  dry_year: {
    icon: '☀️',
    title: 'A dry year at a beaver pond',
    real: [
      'In a national park in Alberta, ponds where beavers worked held water through 2002, the driest year on record there. Ponds without them were visibly drier, and some turned to mud.',
      'Over 54 years there, drought explained most of the change in open water, and with beavers there was far more of it.',
      'The same authors warn that beavers can\'t withstand every drought: long or repeated ones could end their colonies.',
      'Southeastern Pennsylvania was under a drought watch in autumn 2024.',
    ],
    game: 'At a beaver pond in Long and Let them come, three dry turns alternate with three steady ones, starting dry. Four or more beavers prevent evaporation on alternate dry turns counted since the last rain. Water can still run out through the outlet.',
    sources: [
      { title: 'Hood and Bayley, 2008: beaver and open water', url: 'https://doi.org/10.1016/j.biocon.2007.12.003' },
      { title: 'National Weather Service: drought statement, November 2024', url: 'https://www.weather.gov/media/phi/DGT/DGT_PHI_11012024.pdf' },
    ],
  },
  poor_settlement: {
    icon: '🦪', title: 'Young oysters on shell',
    real: ['At Soundview, surveyors found oysters on structures left unseeded. Larvae may have drifted in from elsewhere. Poor visibility can hide them.'],
    game: 'Lay shell to give drifting young a place to settle. Deliveries add young immediately. Survey after turns without a delivery to document settlement. A survey never adds oysters. The rates, prices and exact counts are game choices. Plankton renews with the tide and counts as no species.',
    sources: [{ title: 'Billion Oyster Project, 2025, pp. 79–86', url: 'https://www.billionoysterproject.org/media/reports/nyc-oyster-monitoring-report-2025' }],
  },
  blight: {
    icon: '🍂',
    title: 'When a disease takes a key tree',
    real: [
      'It has happened here. A fungus from abroad, chestnut blight, was killing the chestnut trees of Philadelphia by 1911.',
      'American chestnut wood is thought to have made up nearly half the value of Pennsylvania\'s forests. The tree had no natural resistance.',
      'Animals with more than one source of food are better placed when one of them goes.',
      'In a grassland experiment, leaf fungi infected almost three times as much in plots of one kind of plant as in plots of 24.',
    ],
    game: 'A real disease attacks certain species. Here it takes whichever plant your animals rely on most. In a long game a mix of many plants halves the loss. The study was of leaf fungi in grassland, not of trees.',
    sources: [{ title: 'Mitchell and others, 2002: plant diversity and fungal disease', url: 'https://doi.org/10.1890/0012-9658(2002)083[1713:EOGPSD]2.0.CO;2' }, { title: 'Penn State Extension: American chestnut', url: 'https://extension.psu.edu/from-the-woods-american-chestnut' }],
  },
  volunteers: {
    icon: '🙋',
    title: 'Volunteers in the valley',
    real: ['People really do this: volunteers clear invasive plants and look after trees along the Pennypack.'],
    game: 'Effort stands for time, money and hands. The numbers are game rules.',
    sources: [{ title: '6abc: volunteers on the Pennypack', url: 'https://6abc.com/post/earth-day-trees-nature-forest/10495848/' }],
  },
  patches: {
    icon: '🤝',
    title: 'Patches that help each other',
    real: [
      'In South Carolina, researchers linked some restored patches of pine savanna with strips of the same habitat and left others alone. After 18 years the linked ones had 24 more kinds of plants on average.',
      'Each year 5% more new species arrived in the linked patches, and 2% fewer disappeared.',
      'Seed for restoration is collected in the wild with care. The federal Seeds of Success program takes no more than 20% of the ripe seed of a population in a day.',
    ],
    game: 'The study was of plants, over years. Here birds, bats, butterflies, moths, bees and dragonflies fly between nearby places, and a few others go the way a source says they travel. Which places are linked, and that only what thrives sends some over, are game rules.',
    sources: [
      { title: 'University of Wisconsin: habitat corridors over 18 years', url: 'https://news.wisc.edu/?p=64037' },
      { title: 'Bureau of Land Management: Seeds of Success, quick guide', url: 'https://www.blm.gov/sites/default/files/docs/2026-03/SOS_Protocol_Quick_Guide_And_Glossary_2026.pdf' },
    ],
  },
  open_stream: {
    icon: '🐟',
    title: 'Why open a blocked stream',
    real: [
      'Eels grow up in fresh water and spawn in the ocean, so a dam far downstream matters. After a large dam came out of a Virginia river in 2004, eels became more common in streams far above it.',
      'In 2012 and 2013 three old mill dams were taken out of Darby Creek, which runs through Tinicum Marsh, to let eels, herring and other fish pass.',
      'A ladder helps a few kinds past a dam that stays. On the Patapsco River in Maryland, fewer than 40 eels a year climbed one until 2018. Then the dam further down came out, and 36,683 climbed it in 2022.',
      'It works less well for others. On three East Coast rivers with ways past their dams, fewer than 3 in 100 American shad got past them all.',
      'A pipe under a road can be as bad as a dam when it hangs above the water. In a stream in Kansas no fish got up past one. In each of the 3 years after it came out, creek chubs did.',
    ],
    game: 'What a stream or a ladder costs, which fish come, and that they come with each new game are game rules. That the dams at Tinicum still stand when you begin is made up.',
    sources: [
      { title: 'Hitt and others, 2012: dam removal and eels', url: 'https://pubs.usgs.gov/publication/70039369' },
      { title: 'NOAA: three dams out of Darby Creek', url: 'https://response.restoration.noaa.gov/node/1216' },
      { title: 'Maryland: the eel ladder at Daniels Dam', url: 'https://news.maryland.gov/dnr/?p=42711' },
      { title: 'Yale e360: fish ladders and shad', url: 'https://e360.yale.edu/features/blocked_migration_fish_ladders_on_us_dams_are_not_effective' },
      { title: 'Fish and a perched culvert, 2023', url: 'https://pubs.usgs.gov/publication/70256633' },
    ],
  },
  corridor: {
    icon: '🐾',
    title: 'Why make a wildlife corridor',
    real: [
      'Animals that go on foot are cut off by roads. Taking 35 studies together, about half as many again moved between places joined by a strip of habitat as between places that were not.',
      'Cameras in 265 culverts under Maryland roads saw raccoons, opossums, groundhogs, red and gray foxes, gray squirrels and white-footed mice go through.',
      'In Vermont, two tunnels with low walls that lead to them cut deaths of frogs, toads and salamanders on the road by about 80%.',
      'It does not work for all. Next to a highway in Ontario most painted turtles would not go in, and the fence that led to the passages had gaps. So how it is built matters.',
    ],
    game: 'The roads between these places are made up. So are the price, and that a corridor lasts for good. Only animals that a study saw at such a passage walk over here, or frogs, toads and newts of kinds found at the Vermont tunnels.',
    sources: [
      { title: 'Gilbert-Norton and others, 2010: corridors increase movement', url: 'https://digitalcommons.usu.edu/wild_facpub/777' },
      { title: 'Sparks and Gates, 2017: culverts in Maryland', url: 'https://www.conservationevidence.com/individual-study/8161' },
      { title: 'University of Vermont, 2025: tunnels for amphibians', url: 'https://www.uvm.edu/uvmnews/news/amphibian-road-mortality-drops-over-80-wildlife-underpasses-study-shows' },
      { title: 'Baxter-Gilbert and others, 2015: reptiles at a highway', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4373904/' },
    ],
  },
  light: {
    icon: '🌤️',
    title: 'Why light matters in a wood',
    real: [
      'Under closed trees little grows on the ground. In oak woods at Gettysburg, plants covered 38% of the ground under closed trees, 50% where half of them were cut, and 75% where all were.',
      'Light helps weeds too. In New York, places where beavers had felled trees had more light, and more invasive plants.',
      'A tree does not have to come down. Cut through the bark all around, it dies standing. Holes in live or dead trees are used by 35 kinds of birds and 20 of mammals in Pennsylvania.',
      'Which plant grows in how much light comes from the plant database of NC State University, which is written for gardeners in North Carolina.',
    ],
    game: 'Three steps of light stand in for a wood that has a gap here and shade there. How fast a gap closes, and how much faster weeds spread in it, are game rules. So is how fast a killed tree loses its leaves.',
    sources: [
      { title: 'Bowersox and others, 1995: canopy openings at Gettysburg', url: 'https://research.fs.usda.gov/treesearch/12758' },
      { title: 'Beavers, gaps and invasive plants in New York, 2024', url: 'https://doi.org/10.47761/sqli6534' },
      { title: 'Penn State Extension: dead wood for wildlife', url: 'https://extension.psu.edu/dead-wood-for-wildlife' },
      { title: 'NC State plant database', url: 'https://plants.ces.ncsu.edu/' },
    ],
  },
  meadow: {
    icon: '🌾',
    title: 'Why a meadow does not stay a meadow',
    real: [
      'Without mowing or another disturbance, shrubs and trees take over grassland in Pennsylvania, and its wildlife makes way for that of the woods.',
      'The Pennsylvania Game Commission advises to mow a third of a field each year, so that each part is cut every third year, and to wait until mid August, after the nesting season. Mowing earlier destroys nests and kills young animals.',
      'Voles hold trees back too. In a study with fenced plots, nearly all tree seedlings were eaten where meadow voles were many. In small clearings without grass over them, they ate few.',
      'Deer also slow the trees down, but in a study at Cornell they ate the native plants with them.',
    ],
    game: 'In the story meadow, mow every two turns. Leave cover aged 3–7 turns and avoid closure at 8. The timing and effort are game choices. Elsewhere a few turns stand for years. Six voles for half the speed is a game rule, and so is what mowing everything at once costs. Fire also keeps meadows open, but is left out here.',
    sources: [
      { title: 'Pennsylvania Game Commission: mowing and wildlife', url: 'https://www.pa.gov/agencies/pgc/habitat-management/landowner-assistance/improving-habitat-for-wildlife/mowing-and-wildlife' },
      { title: 'Ostfeld and Canham, 1993: voles and tree seedlings', url: 'https://doi.org/10.2307/1939937' },
      { title: 'DiTommaso and others, 2014: deer delay succession', url: 'https://doi.org/10.1371/journal.pone.0091155' },
    ],
  },
  neighbors: {
    icon: '🏞️',
    title: 'Life that comes by itself',
    real: [
      'In new ponds in Virginia, midges came first. Beetles, mayflies and dragonflies followed. Nobody put them there.',
      'Water birds carry duckweed from pond to pond between their feathers. They may carry snails and the eggs of water fleas too, though how often is not known.',
      'Fish need a way in. At beaver ponds in Minnesota there were fewer fish, of fewer kinds, where rock kept them from swimming up from the lake.',
      'So a place depends on what lives next door. What no neighbor has must be brought.',
    ],
    game: 'One species comes at the end of a turn, as soon as there is water and food for it. That pace, and how many come, are game rules. Which species live next door is our choice for this place, not a survey.',
    sources: [
      { title: 'Virginia Tech: small animals in new ponds', url: 'https://vtechworks.lib.vt.edu/items/97208e3c-ba12-4ef2-bed1-369fa603392e' },
      { title: 'Penn State Extension: duckweed and watermeal', url: 'https://extension.psu.edu/duckweed-and-watermeal' },
      { title: 'USGS: fish across land shaped by beavers', url: 'https://pubs.usgs.gov/publication/70022221' },
      { title: 'Hessen and others, 2019: zooplankton and birds', url: 'https://www.frontiersin.org/journals/ecology-and-evolution/articles/10.3389/fevo.2019.00074/full' },
      { title: 'Planorbella snails in the western United States, 2020', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7390334/' },
    ],
  },
  boxes: {
    icon: '🪺',
    title: 'Holes and nest boxes',
    real: [
      'Many birds nest in holes they cannot dig themselves. They use old woodpecker holes and hollow trees, which are lost when dead trees are cleared away.',
      'In pine forests in the South, more hole-nesting birds bred where boxes were put up. It helped great crested flycatchers most, bluebirds and titmice a little, and Carolina wrens not at all.',
      'Only 9% of those boxes were used for nests, so the land around a box matters too.',
      'Pennsylvania\'s state parks put up and watch nest boxes, a programme that began with the eastern bluebird.',
    ],
    game: 'Every bird gets the same help from a box here, and the numbers are game rules. Real boxes also need cleaning, and a guard against predators.',
    sources: [
      { title: 'Study of nest boxes in southern pine forests, 2010', url: 'https://doi.org/10.1676/07-130.1' },
      { title: 'Connecticut DEEP: nest boxes', url: 'https://portal.ct.gov/deep/wildlife/fact-sheets/nest-boxes-and-structures-for-wildlife' },
      { title: 'Pennsylvania DCNR: cavity-nesting trails', url: 'https://www.pa.gov/agencies/dcnr/education/land-conservation-and-stewardship/cavity-nesting-trails-program.html' },
    ],
  },
  dam: {
    icon: '🦫',
    title: 'Beavers and dams',
    real: [
      'Beavers change land more than any animal except people. Their dams hold back mud and make wetland.',
      'Maryland is putting small dams like a beaver\'s in streams near Baltimore, so that beavers settle there and take them over.',
      'Not everything gains. Around beaver ponds in West Virginia, wetland plants took the place of others.',
      'In South Carolina, the number of kinds of amphibians was no higher at beaver ponds than along open streams. Old ponds did have more kinds of reptiles.',
    ],
    game: 'In Long and Let them come, four beavers can dam a creek. Its banks hold an extra step of water while the dam holds. At a beaver pond, four or more beavers check the dam every third turn. They seal a leak first, otherwise they raise a low dam one step.',
    sources: [
      { title: 'Maryland DNR: Leave it to beavers', url: 'https://news.maryland.gov/dnr/2021/01/01/leave-it-to-beavers-keystone-species-provides-nature-based-restoration' },
      { title: 'Study of plants at beaver ponds, West Virginia, 2005', url: 'https://doi.org/10.33915/etd.2299' },
      { title: 'Amphibians and reptiles at beaver ponds, South Carolina, 1999', url: 'https://doi.org/10.1080/02705060.1999.9663666' },
    ],
  },
  pond: {
    icon: '🐸',
    title: 'Digging a pond',
    real: [
      'Made ponds and wetlands work for frogs and salamanders. In a review of published studies, 89% found as many or more of them there than in natural wetlands.',
      'Which species come depends on the water, on the land around it, and on how far away they live now.',
      'Fish eat the eggs of frogs and toads. Penn State advises a pond without fish for those who want amphibians.',
    ],
    game: 'Digging adds pond species to the cards and room for two steps of water. The hollow fills from incoming water and empties last. Pond life needs water to settle and can be lost if the hollow dries up.',
    sources: [
      { title: 'Brown and others, 2012: amphibians in created wetlands', url: 'https://doi.org/10.1155/2012/989872' },
      { title: 'Penn State Extension: backyard ponds', url: 'https://extension.psu.edu/water-for-wildlife-bird-baths-and-backyard-ponds' },
    ],
  },
  keystone: {
    icon: '🌳',
    title: 'Keystones and pillars',
    real: [
      'A keystone species changes a lot for many others, for better or worse.',
      'Plants are a good example. About 14% of native plant groups, such as oaks and cherries, feed over 90% of moth and butterfly species.',
      'Having many links is not quite the same. Some well connected species matter less than their links suggest.',
    ],
    game: 'Links are easy to count, so they make a pillar. Species marked as keystones in this app need fewer.',
    sources: [
      { title: 'Narango and others, 2020: few keystone plants', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7666120/' },
      { title: 'Study of keystones in 20 food webs', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5008267/' },
    ],
  },
  foodweb: {
    icon: '🕸️',
    title: 'Food chains and links',
    real: [
      'Plants make the food. Animals eat plants, other animals eat them, and each step depends on the one below.',
      'Lose a plant that only a few animals can replace, and the loss travels up the chain.',
    ],
    game: 'The links come from this app\'s data, where most have a source on the species page. In the game an animal leaves at once when its food is gone. Real animals may move, switch food or decline slowly.',
    sources: [],
  },
};
