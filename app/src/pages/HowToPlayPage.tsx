import { ADDS_A_TURN, GROWS_OTHER, GROWS_SHRUB, GROWS_TREE } from '../lib/slow';
import { CLOSES_EVERY, CROWNS_CLOSE_AFTER, DAILY_CLOSES_EVERY, GIRDLED_FALLS_AFTER, MEADOW_CROWD, TREES_CUT, VOLES_HOLD } from '../lib/land';
import { LEVELS, LEVEL_IDS } from '../lib/level';
import type { ReactNode } from 'react';
import { HANDS_OFF, STILL_HERE } from '../lib/chapters';
import { Link } from 'react-router-dom';
import { BITE, CULL_SIZE, HERD_EATS, HUNT_KEEPS } from '../lib/herd';
import { AT_RISK_ROOM, VARIED_DIET, AWAY_COST, COMES_AT, COMES_AT_AWAY, COME_AT_ONCE, COST_PER_STEP, COVER_POINTS, CULL_COST, DECK_SIZE, DRIVES_PEST_OUT, EATERS_PER_MEAL, EFFORT_PER_TURN, FENCE_COST, FOOD_EACH, HEDGE_KINDS, HELD_BONUS, HUNT_COST, KEYSTONE_LINKS, LADDER_COST, LASTING_COST, LIVING_BANK, MIX_KINDS, LONG_DECK_SIZE, LONG_INVADER_EVERY, LONG_SETBACK_EVERY, LONG_WISH_EFFORT, BOX_COST, BEAVERS_DAM, MOST_SEEDS, MOW_COST, MOW_PART_COST, MOW_PLAN_COST, STORY_MOW_PLAN_COST, GIRDLE_COST, FELL_COST, GAP_PLAN_COST, OPEN_COST, CORRIDOR_COST, SHARE_COST, STOCK_PLANTS, SEED_COST, DAM_COST, ROOM_TOO_WET, HOLES_HOLD, CHAPTER_POND_COST, CREW_COST, DEER_FENCE_COST, NURSERY_COST, NURSERY_GROWS, NEW_WISH_COST, MIN_CHOICES, MOST_COVER, NEARBY, NEW_ANIMALS, NEW_PLANTS, PILLAR_BONUS, PILLAR_LINKS, PROTECT_COST, REGROWS_AFTER, ROOM, ROOM_AWAY, ROW_SIZE, RUNAWAY_AT, RUNAWAY_BITE, STARTING_EFFORT, STEP_POINTS, SWAP_COST, THREATENED_BONUS, THRIVING_AT, THRIVING_BONUS, TURNS, VOLUNTEER_COST, WALL_COST, WALL_TURNS, WILD_EFFORT_PER_TURN, WISH_BONUS, SMOTHERS_FROM, COVER_UNDER_TREES, COVER_IN_OPEN } from '../lib/numbers';
import { SETBACKS } from '../lib/setbacks';
import { MOST_COMING_WILD, MOST_STOCK, MOST_WALKING } from '../lib/patches';
import { LESSONS } from '../lib/lessons';
import type { LessonId } from '../lib/lessons';
import { Crumbs } from '../components/game/Crumbs';
import { useDataset } from '../hooks/useDataset';
import { lastPath } from '../lib/playPaths';
import { LearnMore } from '../components/game/LearnMore';
import { ACTION_STYLE } from '../components/game/actionStyle';

const PARTS = [
  ['goal', 'The goal'], ['modes', 'Ways to play'], ['turn', 'A turn'], ['species', 'Bringing species in'], ['cards', 'Your cards'], ['wishes', 'Wishes'],
  ['numbers', 'How the land lives'], ['water', 'Water'], ['trouble', 'Trouble and answers'], ['points', 'Points'], ['real', 'What is real'],
] as const;
type PartId = (typeof PARTS)[number][0];

function Part({ id, children }: { id: PartId; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-16 space-y-2 rounded-lg border border-stone-200 bg-white p-4">
      <h2 id={`${id}-title`} className="text-lg font-semibold text-emerald-900">{PARTS.find(p => p[0] === id)![1]}</h2>
      {children}
    </section>
  );
}

function List({ children }: { children: ReactNode }) {
  return <ul className="list-disc space-y-1.5 pl-5">{children}</ul>;
}

function Mode({ name, goal, children }: { name: ReactNode; goal: string; children: ReactNode }) {
  return (
    <div className="rounded-lg bg-stone-100 p-3">
      <h3 className="font-semibold text-stone-900">{name}</h3>
      <p><strong>Goal:</strong> {goal}</p>
      <div className="mt-1">{children}</div>
    </div>
  );
}

/** The rules of Build a Patch in one place. Every number comes from the rules themselves. */
export default function HowToPlayPage() {
  const { decks } = useDataset();
  // The address holds the page, so an ordinary #link would leave it
  const jump = (id: PartId) => document.getElementById(id)?.scrollIntoView();
  return (
    <div className="space-y-4 text-sm leading-6 text-stone-700">
      <div>
        <Crumbs />
        <h1 className="mt-1 text-2xl font-bold text-stone-800">How to play</h1>
        <p>New here? Start with the campaign. The guided game teaches Skirmish basics in about a minute.</p>
        <Link to="/play/today?guide=1" className={`${ACTION_STYLE} mt-2 inline-block px-3 py-1.5`}>Play the guided game</Link>
      </div>

      <section aria-label="Game modes" className="space-y-2 rounded-lg border border-stone-200 bg-white p-4">
        <p><Link to="/play/story-map" className="font-semibold text-emerald-700 underline">Campaign</Link> is a story told through the land, one place at a time. Finish both creeks, then choose the meadow or fishing pond first.</p>
        <p><Link to="/play" className="font-semibold text-emerald-700 underline">Skirmish</Link> is played for its own sake: Today's patch, Practice and the Long game.</p>
        <p>New Long and Practice games keep the story tools you have already used. A lock names the patch where you can learn one. Start another game to use new tools. Today’s patch stays open to everyone. Tools outside the story, like a nursery, still open as usual.</p>
        <p>The <Link to="/play/world" className="font-semibold text-emerald-700 underline">Archive</Link> is the old world map, where patches help each other. It can still be played, but is no longer developed.</p>
        <p>Turns advance one at a time when you choose <strong>End turn</strong>.</p>
      </section>

      <nav aria-label="On this page" className="flex flex-wrap gap-2">
        {PARTS.map(([id, title]) => (
          <button key={id} onClick={() => jump(id)} className="rounded-full border border-stone-300 bg-white px-3 py-1.5 text-stone-800 hover:bg-stone-50">{title}</button>
        ))}
      </nav>

      <Part id="goal">
        <p>
          <strong>Build a piece of land where species keep each other alive.</strong> Plants feed animals, and those feed hunters. The longer
          the food chains and the more links between species, the more points.
        </p>
        <p>An animal that loses what it needs leaves, which can make others leave too. So the best patch is not the biggest one, but one where every animal has more than one thing to live on.</p>
      </Part>

      <Part id="modes">
        <p>
          <Link to="/play/story-map" className="font-semibold text-emerald-700 underline">Campaign</Link> is a story told through the land, one place at a time. Finish both creeks, then choose the meadow or fishing pond first.{' '}
          <Link to="/play" className="font-semibold text-emerald-700 underline">Skirmish</Link> is played for its own sake: Today's patch, Practice and the Long game.
          {' '}The <Link to="/play/world" className="font-semibold text-emerald-700 underline">Archive</Link> is the old world map, where patches help each other. It can still be played, but is no longer developed.
        </p>
        <p>New Long and Practice games keep the story tools you have already used. A lock names the patch where you can learn one. Start another game to use new tools. Today’s patch stays open to everyone. Tools outside the story, like a nursery, still open as usual.</p>
        <p>In the story campaign, each patch offers its own work. From turn one, you can spend effort to pull weeds or reduce the herd without volunteers. The dry creek allows only one hunt. Invite volunteers to mow, train a crew after pulling a weed or arrange a yearly hunt after reducing the herd. Techniques you use stay known in later new patches, but volunteers must be invited in each patch.</p>
        <p>At the first creek, bring the herd down to two, keep weeds from staying for three turns and grow three kinds that hold the bank. Then keep eight animal kinds for five quiet turns, with no species lost, no weed spreading and the herd at two or fewer. In new games at either creek, a weed arriving at the end of a turn does not interrupt these counts; pull it before the next turn ends. A weed that spreads before a crew pulls it interrupts quiet turns. Older games keep their original rules.</p>
        <p>At the dry creek, mow one third at a time and plant a bank tree before the opening closes after four turns. Grow willow, silver maple and river birch; fences or one hunt can protect them. When all three thrive, beavers can come. Four raise the water every third turn; without them it falls. Rising water can kill a bank tree, leaving nesting holes. Finish with four beavers, marsh or pond, four kinds that need water, and five turns without a loss or weed spreading. New games include the available water-dependent kinds, but they still need a suitable home and food. Older games keep their original deal.</p>
        <p>At the fishing pond, invite volunteers. Cut fertilizer runoff for 6 effort and grow two kinds of plants that hold the bank. Together they clear one of four sections per turn. Skimming for 2 effort opens up to two sections immediately but leaves the source. Open a fishing spot for 4 effort. Keep three sections open, the buffer and four animal kinds for five turns. The inlet gauge tracks stream water separately from surface algae. Fish and brook crayfish can join the food web when food is available.</p>
        <p>At the story meadow, invite volunteers and mow left, middle and right for {MOW_PART_COST} effort each. Try spacing cuts two turns apart. If hunting and pulling weeds leave no effort for planting on Hard, save for the yearly hunt and a weed crew. After one rotation you can pay {STORY_MOW_PLAN_COST} once for automatic cuts every two turns. Keep three open-ground plants including a wildflower, four animal kinds and at least one uncut refuge aged 3–7 turns for six turns running. At eight turns a third closes and the run resets. These ages and costs are game choices.</p>
        <Mode name="Today's patch" goal={`the most points in ${TURNS} turns.`}>
          <p>
            A new puzzle each day, the same for everyone. Stars show how close you came to the best game the computer found. A wish, such as bringing
            back one animal, is worth {WISH_BONUS} if it is true at the end. Every other day, a goal replaces the wish for the same bonus. Start with four deer and finish with at most two and at least ten plant kinds, clear spreading weeds and keep eight animal kinds, or grow from one plant to twenty species without a loss in the final four turns.
          </p>
        </Mode>
        <Mode name="Long game" goal="keep one patch alive, until it stands on its own. Then go on, or stop there.">
          <p>
            No last turn. Something new invades every {LONG_INVADER_EVERY} turns, and a setback strikes every {LONG_SETBACK_EVERY}. Each wish that comes true brings {LONG_WISH_EFFORT} effort
            and a harder one. Species you lose can come back.
          </p>
          <p>
            <strong>It has chapters.</strong> Each is a different job with goals listed under the score. When all are met at the end of a turn, the chapter is complete and
            the next one opens up new species and things to do.
          </p>
          <List>
            <li><strong>Chapter 1, Take root:</strong> plants, and the first animals. Give animals a second food or home, so that losing one species does not cost you another.</li>
            <li><strong>Chapter 2</strong> is about what troubles the place. In Lower Pennypack you hold the banks of the creek, and in Upper Pennypack you fill the floor that deer ate bare. A long game in the Pennypack Creek valley can also be about woods that deer ate bare, or about keeping invaders out of a meadow. In Tinicum and at the Beaver pond it is about hunters, in the Meadow about keeping it open, in the Backyard wood about letting light in, and in the Élorn valley about joining up the hedges.</li>
            <li><strong>Chapter 3, Make it whole:</strong> hunters from the top of the food chain, many pillars, and a setback that costs no animal though you paid nothing to stop it.</li>
            <li><strong>Chapter 4, Let it go:</strong> set up what works without you, then only end turns, {HANDS_OFF} in a row. Train volunteers to handle weeds, or let enough native plants smother them. Where there is a herd, arrange a yearly hunt or put up a deer fence too. At least {Math.round(STILL_HERE * 100)}% as many species have to be here as when the chapter began.</li>
            <li><strong>After that</strong> the place is finished: it gets a ✓ on the map and keeps it, whatever is lost later. The land is yours to shape.</li>
          </List>
          <p>In new games, chapters 3 and 4 of a beaver pond need four beavers, at least marsh water, and four kinds that depend on water. Old fields need three turns without thicket and ten kinds of grasses or wildflowers. If the pond dries or the field closes in, the turn's news tells you how to bring it back. Smaller decks ask for fewer kinds. These numbers are game choices.</p>
          <p>In new games, a goal for turns when no invader stays counts a new arrival as clear. Pull it before ending the next turn; if an invader or pest stays through a turn, the count starts again. One that grows back counts as a new arrival.</p>
          <p>
            From chapter 2 on you can dig a pond for {CHAPTER_POND_COST} effort where the ground allows it, arrange a yearly hunt, and train your volunteers for {CREW_COST} effort: they then pull out one invasive plant a turn, once it has been here for a turn.
            From chapter 3 on a deer fence ({DEER_FENCE_COST}) keeps deer out for good, and a plant nursery ({NURSERY_COST}) adds {NURSERY_GROWS} a turn to the plant you have the fewest of, or to one you pick on the volunteers tile. Picking costs nothing, but it counts as doing something, so quiet turns start again.
            From chapter {SMOTHERS_FROM} on native plants can smother weeds: they then shrink every turn, and none comes back. In woods and along creeks it takes {COVER_UNDER_TREES.shade} kinds of trees, shrubs or vines that shade and {COVER_UNDER_TREES.ground} other plants that cover the ground, elsewhere {COVER_IN_OPEN.ground} that cover the ground, each with {THRIVING_AT} or more. Real land needs years of care first, and these numbers are ours.
            If a wish does not suit you, ask for another for {NEW_WISH_COST} effort.
          </p>
          <p className="text-stone-600">Saved games keep the rules they started with.</p>
          <p>
            <strong>Dams</strong> make the ground wet. Life of wet ground then feels at home and wet plants survive drought, but plants of dry ground have room for only {ROOM_TOO_WET}. {BEAVERS_DAM} beavers
            build a dam by themselves and keep it up. In chapter 2 you can build one for {DAM_COST} effort. Mend it before it washes out, or let beavers maintain it.
          </p>
          <p>
            <strong>The Beaver pond</strong> starts behind an old dam. In long games, repair the dam or adjust the outlet. The water changes when the turn ends.
          </p>
          <p>
            <strong>The Meadow</strong> starts open, and shrubs and trees close in a step every {CLOSES_EVERY} turns, or {DAILY_CLOSES_EVERY} in a daily patch. In new games, {MEADOW_CROWD} thriving native meadow plants slow this to half speed, but cannot stop it. Once a thicket forms, one kind of open-land plant goes each turn; the food web follows. The warning names the next losses, and mowing back stops them. Older games keep their original rules. {VOLES_HOLD} meadow voles
            eat enough seedlings to make it take twice as long. You can mow a third for {MOW_PART_COST} effort, or all of it for {MOW_COST}, which halves the insects and what lives in the grass. From chapter 2 a third
            can be mown each year for good, for {MOW_PLAN_COST}.
          </p>
          <p>
            <strong>The Backyard wood</strong> starts the other way round: the tall trees, woodpeckers and a hawk are there, and the floor is full of weeds. Little grows in deep shade, so let light in a step at a time.
            Kill a tree and leave it standing for {GIRDLE_COST} effort: it takes {GIRDLED_FALLS_AFTER} turns, and birds nest in its holes. Or cut one down for {FELL_COST}, and the light is there at once. Each takes {TREES_CUT} of one kind of tree.
            The crowns close a step after {CROWNS_CLOSE_AFTER} turns, and what needs sun goes when it is dark again. In sunny gaps weeds spread twice as fast. From chapter 2 the gaps can be kept open for good, for {GAP_PLAN_COST}.
          </p>
          <p>
            <strong>How hard it is</strong> is up to you, in Settings, for each new long game. A world has one difficulty: that of its first patch, until you restart the world. The cards are the same at every level. {LEVEL_IDS.map(id => `${LEVELS[id].name}: ${LEVELS[id].about}`).join(' ')} A place may have its own invasion rate, with difficulty making it slower or faster. Your best patches and maps, and what you did for the first time, are kept under
            Achievements on the game page, also when you start over.
          </p>
          <p>
            <strong>Next door</strong> to the Beaver pond are a creek and other ponds. In a long game algae, water insects, snails and small fish come over from there by themselves: one a turn, free and
            without a card, once there is water and food for them. Those you lose can come back later. Everything else you bring yourself, with cards.
          </p>
        </Mode>
        <Mode name="Let them come" goal="make a place animals choose. Wishes count here too.">
          <p>
            A long game in which you only plant and care for the land. {NEARBY} animals wait nearby, each saying what it still lacks. Up to {COME_AT_ONCE} come at the end of a
            turn, once what they need is here and there are {COMES_AT} or more of all they can eat, or {COMES_AT_AWAY} for an animal of other land.
            That is enough for the two that come, not for young: those take {(NEW_ANIMALS + 1) * FOOD_EACH}. “Settling in” shows who is here but raises none yet. You
            gain {WILD_EFFORT_PER_TURN} effort a turn, as animals cost nothing. After a turn in which nobody came, one that can't come makes way for one that can. You can also
            look for other animals yourself, for {SWAP_COST} effort. It has the same four chapters as the long game, but you can arrange a yearly hunt from the start.
            Open the <Link to="/play/world" className="text-emerald-700 underline">Archive</Link>, choose a region, then tap a place to play. A map begins with a choice, in Pennsylvania between the Beaver pond and the Backyard wood. Finish chapter 1 in one, and the other opens. What you do next opens more. Places marked 🔒 wait for something that grows elsewhere, such as trees that hold the bank: tap one to see what. An opened place stays open until you restart the map, and Settings can open them all. Restart this map clears only that region’s Let them come patches, connections and lessons. Restart the world clears them across all regions, including disabled maps. Both keep Long games, daily games, campaigns, achievements and your Life List.
          </p>
          <p>
            <strong>Work for the whole map.</strong> From chapter 2, Tinicum can remove the old mill dams on Darby Creek for {OPEN_COST} effort, reconnecting the creek above the marsh. This does not send fish from Pennypack or add fish to the marsh. Older games keep their original stream openings and fish ladders ({LADDER_COST} effort). A patch with a nursery can share it for {SHARE_COST}: a new game next to it gets up to {MOST_STOCK} kinds of its plants as free cards, with {STOCK_PLANTS} plants each.
            A wildlife corridor for {CORRIDOR_COST} takes a road out of the way: up to {MOST_WALKING} kinds of frogs, turtles, foxes and others then walk to a new game next door. A corridor can only lead to a place you have played in. Each of these must be learned first, by doing something in a patch. The tech tree on the map says what.
            You see what comes over from a neighbor under “From next door”.
          </p>
          <p>
            <strong>Patches help each other.</strong> Only “Let them come” is played on the map. A long game with cards stands alone, unless you began it before that rule. Once a patch on the map has finished its first chapter, a new one in a place connected to it gets help from it. If several can help, they all do, and take turns. Together they send up to {MOST_COMING_WILD} species that thrive there
            and can fly, swim or drift over by themselves, and seed you collected there ({SEED_COST} effort a plant, {MOST_SEEDS} kinds at most) grows from the start. The game asks nothing: a new patch says at its start who gives what.
          </p>
        </Mode>
        <p>In <Link to="/settings" className="text-emerald-700 underline">Settings</Link> you can try two experiments.</p>
        <Mode name="Slower pace" goal="plan ahead for animals that need mature plants.">
          <p>Choose this pace when starting a new long game or Let them come. You can play up to {ADDS_A_TURN} species cards a turn.
            Trees take {GROWS_TREE} turns to support animals, shrubs and vines {GROWS_SHRUB}, and other plants {GROWS_OTHER}.
            You can still spend effort caring for the land while you wait.</p>
        </Mode>
        <Mode name="Bring the creek back" goal="complete six missions over a year in the valley.">
          <p>Return to the same places in this campaign. Animals come on their own, and your choices between missions can change what happens on your next visit.
            Campaign patches are saved separately from your map games.</p>
        </Mode>
        <details className="space-y-2">
          <summary className="cursor-pointer pt-2 font-semibold text-stone-900">Optional: details of the campaign and the experiments</summary>
          <p>In the story campaign, each patch offers its own work. From turn one, you can spend effort to pull weeds or reduce the herd without volunteers. The dry creek allows only one hunt. Invite volunteers to mow, train a crew after pulling a weed or arrange a yearly hunt after reducing the herd. Techniques you use stay known in later new patches, but volunteers must be invited in each patch.</p>
          <p>In the optional Valley without us trial, start a new Let them come game at the Beaver pond. After chapter four, Step back over six turns or longer. Leave one group for follow-up. Thriving plants, variety and a planted wet margin resist weeds. After the last payment, keep weeds out for ten turns without pulling any or losing a species. A setback restarts the count.</p>
          <p>On the Pennsylvania map, choose Oyster reef and show the place in development. The tide comes and goes, but the reef stays wet. Lay shell for wild young to settle on. Once shell is down, bringing three young helps after losses but restarts the count without a boat.</p>
          <p>Survey on ten turns with wild young. Lay more shell to keep older oysters and young together. Later, keep the colony alive without deliveries and support hunters with prey. Earn 12 points by keeping oysters alive for three turns without deliveries and finding wild young in two separate surveys during that run. A poor settlement turn brings no wild young. These numbers are game choices.</p>
        </details>
      </Part>

      <Part id="turn">
        <p>First you act, then the land does.</p>
        <ol className="list-decimal space-y-1.5 pl-5">
          <li><strong>Spend effort</strong> on cards and actions. You start with {STARTING_EFFORT}. Each turn brings {EFFORT_PER_TURN} more, or {WILD_EFFORT_PER_TURN} in Let them come, plus help from volunteers. What you don't spend is kept.</li>
          <li><strong>End the turn.</strong> Invaders and deer take from plants, and what can't live here any more leaves.</li>
          <li><strong>Every species breeds</strong>, then animals eat.</li>
          <li><strong>Trouble moves on</strong>: invaders spread or arrive, deer breed, and the setback strikes when its turn has come.</li>
          <li>In <em>Let them come</em>, new animals move in last.</li>
        </ol>
        <p>Before you end a turn, the game warns you how many species would go. <strong>Undo</strong> takes back as many moves as you like, <strong>Redo</strong> makes them again, and <strong>Watch replay</strong> plays your game back for you to watch. You can play on from any move in it. In a long game, <strong>New game</strong> lets you restart the same patch, with the same land and cards, or get a new one. In some single patches you can also choose how it begins, such as after a flood. Map patches use the usual start.</p>
      </Part>

      <Part id="species">
        <List>
          <li>An animal can go in once your patch has one thing it eats, and anything it can't live without, such as a tree hole. Until then its card is gray and says what is missing.</li>
          <li>
            <strong>⚠️ At risk.</strong> In a long game an animal can come before all is ready for it: with a single kind of food that it is not closely tied to, or without
            its usual home. Then there is room for {AT_RISK_ROOM} at most, and it leaves first when a setback comes that nothing holds off. {VARIED_DIET} kinds of food, a home or a nest box
            settle it. So it is a bet: can you settle it in time?
          </li>
          <li>A plant costs 1 effort, an animal that eats plants {1 + COST_PER_STEP}, one that hunts it {1 + 2 * COST_PER_STEP}. A threatened species costs 1 more.</li>
          <li>An animal costs 1 less for each extra food your patch has for it, so plant what it eats first.</li>
          <li>Each patch is one kind of land. A plant that belongs elsewhere costs {AWAY_COST.plant} more, an animal {AWAY_COST.animal} more.</li>
          <li>
            🪺 In a long game, some birds stop at {HOLES_HOLD} of their kind, because they nest in holes they can't dig. <strong>Nest boxes</strong> cost {BOX_COST}, once per
            species, and then only food limits them. They also give a wood duck a home without a woodpecker.
          </li>
          <li><strong>Read more</strong> is free.</li>
        </List>
      </Part>

      <Part id="cards">
        <List>
          <li>Each game has its own pile, drawn from the species recorded in that place: about {DECK_SIZE} for a daily patch, {LONG_DECK_SIZE} for a long game. Every animal in it has something in the pile to live on.</li>
          <li>Plants and plant eaters tend to come first, hunters later. Most are well known, with a few to discover.</li>
          <li>You see {ROW_SIZE} cards. When you add one, the next from the pile takes its place. If you could add fewer than {MIN_CHOICES}, the game looks further down the pile for one you can.</li>
          <li>In a long game, one of them is always a plant while any are left in the pile. In the Meadow, grasses and wildflowers come before trees and shrubs.</li>
          <li>When the first two cards can be added and one further along can't yet, that one is shown second, so you see it coming.</li>
          <li><strong>What could come</strong>, above the cards, shows what is left in the pile of this chapter. Ready species are counted; those still waiting are shown by kind, without their names. One step away also shows what they need: tap a row to mark cards that help. Further off shows only their kind. The order of the pile stays hidden.</li>
          <li><strong>Swap all</strong> costs {SWAP_COST} and replaces the whole row. The old cards go under the pile and come round again.</li>
          <li><strong>Help is near.</strong> In a long game, the next cards hold a hunter for what runs wild, if one can live here. At the Beaver pond they also hold a beaver, and food for it until it has three kinds.</li>
          <li><strong>🎯 Counts for a goal</strong> on a card means it brings a goal of this chapter closer.</li>
          <li>In a long game, one card, usually the one there longest, makes way for a new one after each turn in which you add nothing. The card says so. A species you lose goes back under the pile.</li>
        </List>
      </Part>

      <Part id="wishes">
        <p>
          A wish is an extra goal, shown above your patch. In a long game it brings {LONG_WISH_EFFORT} effort when it comes true, and then a new one appears. There is
          no time limit, and nothing is lost if you ignore it. A daily patch has a wish or a goal, worth {WISH_BONUS} points if it is true at the end. Tap a wish to see what counts.
        </p>
      </Part>

      <Part id="numbers">
        <p>The number on each species is how many there are. The land runs by itself from these rules:</p>
        <List>
          <li><strong>More breed more.</strong> A few have few young, more have more, and it slows down as room runs out.</li>
          <li><strong>Room.</strong> A new plant starts as {NEW_PLANTS} and has room for {ROOM}, or {ROOM_AWAY} in the wrong kind of land. A new animal starts as {NEW_ANIMALS}, and there is food for one of them per {FOOD_EACH} of what it eats.</li>
          <li><strong>Eating uses things up.</strong> An animal takes one of what there is most of, for every {EATERS_PER_MEAL} of its own. It leaves a few. Taking nectar, seeds or fruit does no harm.</li>
          <li><strong>Without hunters, some run wild.</strong> A few plant eaters multiply when nothing here hunts them. From {RUNAWAY_AT} on they strip {RUNAWAY_BITE} of a plant a turn, down to the last, and then starve. One hunter is enough.</li>
          <li><strong>Losses spread.</strong> When a species goes, whatever had nothing else to live on goes with it.</li>
        </List>
      </Part>

      <Part id="water">
        <p>In the meadow, open means few shrubs or trees. In the shady wood, gaps let sunlight reach the ground. Tap a card to see which steps suit it. The water box here shows moisture in the soil and dry spells.</p>
        <p>In Long and Let them come, tap the weather row for this turn and the next two. The blue box shows what the land holds now. Rain and incoming water fill it. Evaporation and water running out empty it. Tap How this works for the sum.</p>
        <p>Water moves at End turn. Check each job’s forecast before paying. A hollow fills from new water and empties last. A creek dam gives the banks extra room. The tide keeps the marsh wet.</p>
        <p>Empty soil slows growth. A second empty turn can cost wet plants. Look for their names in the warning. Graphs shows the water level and the limit by turn.</p>
      </Part>

      <Part id="trouble">
        <List>
          <li>
            🦌 <strong>Deer</strong> breed faster the more there are, and much slower in a daily patch. From {HERD_EATS[0]} they eat {BITE} of a plant each turn, from {HERD_EATS[1]} from two plants, starting with those
            they like best. Reduce the herd by {CULL_SIZE} for {CULL_COST}, or tap a plant to fence it for {FENCE_COST}. In a daily patch a brush wall ({WALL_COST}) keeps them off everything
            for {WALL_TURNS} turns. In a long game a coyote, black bear or bobcat eats fawns, and the herd grows half as fast. A yearly hunt ({HUNT_COST}) takes deer every turn until {HUNT_KEEPS} are left. In a long game it waits for chapter 2, unless animals come by themselves.
          </li>
          <li>
            🌿 <strong>Invasive plants</strong> smother certain plants and spread each turn, up to {MOST_COVER} steps. The longer you wait, the more it takes to pull them out. A pulled plant is back
            after {REGROWS_AFTER} turns, unless you add a plant to take its place. With {HERD_EATS[0]} deer or more it takes two.
          </li>
          <li>
            🐛 <strong>Pests</strong> are insects that kill certain trees. They can't be pulled out. They spread each turn unless an animal here eats them: one holds
            them, {DRIVES_PEST_OUT} drive them out. The emerald ash borer is harder: each kind of bird only makes it spread less often, and it stays while an ash is left. Without their tree they never settle.
          </li>
          <li>
            <strong>Setbacks</strong> are announced from the start. You can get ready for a flood, a drought or a dam break for {PROTECT_COST}, one time. In a long game it costs {LASTING_COST} and lasts for good.
            In new long games, floods wash away vulnerable plants planted this turn or down to one cover. Others at risk lose half their cover, rounded up. {MIX_KINDS} kinds of plants or more also halve what a blight takes. Against a flood you can instead plant a living
            bank: {LIVING_BANK} kinds of streamside trees or shrubs, such as black willow or buttonbush. The first story creek also asks for a mix of rush, shrub and tree as a separate goal; that mix alone does not stop a flood.
            In the Élorn valley in France, {HEDGE_KINDS} kinds of hedge trees and shrubs keep mud out of the stream and prevent evaporation on the first turn of a drought.
            <ul className="mt-1 space-y-1">
              {Object.values(SETBACKS).map(({ id, icon, name, does }) => <li key={id}>{icon} <strong>{name}</strong>: {does}.</li>)}
            </ul>
          </li>
          <li>🙋 <strong>Volunteers</strong> bring 1 more effort every turn. The first group costs {VOLUNTEER_COST}.</li>
        </List>
      </Part>

      <Part id="points">
        <table className="w-full text-left">
          <thead className="sr-only"><tr><th>What</th><th>Points</th></tr></thead>
          <tbody>
            {([
              ['An animal that eats plants', STEP_POINTS[1]],
              ['One that eats that animal', STEP_POINTS[2]],
              ['The next one up', STEP_POINTS[3]],
              ['Each link between two species', 1],
              [`A pillar: ${PILLAR_LINKS} links, or ${KEYSTONE_LINKS} for a keystone species`, PILLAR_BONUS],
              ['A threatened species', THREATENED_BONUS],
              [`A thriving animal, with ${THRIVING_AT} or more`, THRIVING_BONUS],
              ['The setback strikes and no animal leaves, without paying to stop it', HELD_BONUS],
              ['Daily wish or goal, at the end', WISH_BONUS],
              ['Each step an invader has spread', -COVER_POINTS],
            ] as const).map(([what, points]) => (
              <tr key={what} className="border-t border-stone-200 first:border-t-0">
                <td className="py-1.5 pr-3">{what}</td>
                <td className="whitespace-nowrap py-1.5 text-right font-semibold text-stone-900">{points > 0 ? `+${points}` : `−${-points}`}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>Plants earn nothing alone, but everything needs them. When a species goes, its points and links go too. After each move, tap a score line to see it in your patch.</p>
      </Part>

      <Part id="real">
        <p>Who eats, shelters in or pollinates whom comes from this app's data. Numbers, speeds and prices are game rules. <Link to="/real" className="inline-block py-1 font-medium text-emerald-700 underline">Read about the real places</Link>, or more on each part:</p>
        <ul>
          {(Object.keys(LESSONS) as LessonId[]).map(id => <li key={id}><LearnMore lesson={id} labelled /></li>)}
        </ul>
      </Part>

      <Link to={lastPath(decks)} className="sticky bottom-3 z-[5] block rounded-lg bg-emerald-700 py-2.5 text-center font-medium text-white shadow-lg hover:bg-emerald-800">Back to your patch</Link>
    </div>
  );
}
