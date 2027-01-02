import { Link } from 'react-router-dom';

export default function BankGuidePage() {
  return <article className="space-y-4 text-sm leading-6 text-stone-700">
    <header>
      <Link to="/play/story-map" className="font-medium text-emerald-700 underline">Campaign</Link>
      <h2 className="mt-2 text-2xl font-bold text-stone-900">Roots hold a stream bank</h2>
    </header>
    <p>Rain and flowing water can carry exposed soil away. Roots help hold soil together. Stems and leaves can slow water and catch sediment. A living bank needs time to grow.</p>
    <section className="space-y-2">
      <h2 className="text-lg font-semibold text-stone-900">Look for a mix</h2>
      <p>Grasses, sedges and rushes can form dense networks close to the ground. Shrubs and trees add woody roots and cover. Choose plants that can live in the wetness and light where they grow: a plant suited to a dry slope may not thrive at the water’s edge.</p>
      <p>At the first creek, look for soft rush with its deep fibrous roots, a shrub such as buttonbush or American elderberry, and a tree such as black willow or river birch. Willow roots are shallow and spreading, not deep.</p>
      <p>Real roots differ in depth and spread. A mix is a useful game goal, not a guarantee that any bank will withstand every flood.</p>
      <p><strong>In the game</strong> · One rush, one bank shrub and one bank tree complete the first creek mix. Flood protection takes three kinds of bank-holding trees or shrubs.</p>
      <p>At the dry creek, invite volunteers to mow a third. Plant a bank tree in the opening within four turns. Fence it against deer. Repeat for black willow, silver maple and river birch.</p>
    </section>
    <section className="space-y-2">
      <h2 className="text-lg font-semibold text-stone-900">In real life</h2>
      <p>Streams move and banks erode naturally. A badly eroded or fast-flowing bank may need a different approach. Get local advice and check permissions before working in or beside a stream.</p>
      <ul className="list-disc space-y-1 pl-5">
        <li><a href="https://extension.psu.edu/riparian-stabilization-on-an-acre-or-less" target="_blank" rel="noreferrer" className="font-medium text-emerald-700 underline">Penn State: stabilizing a small stream bank</a></li>
        <li><a href="https://extension.psu.edu/multifunctional-riparian-forest-buffers-more-than-just-trees" target="_blank" rel="noreferrer" className="font-medium text-emerald-700 underline">Penn State: a mix of streamside plants</a></li>
        <li><a href="https://plants.sc.egov.usda.gov/DocumentLibrary/plantguide/pdf/cs_juef.pdf" target="_blank" rel="noreferrer" className="font-medium text-emerald-700 underline">USDA: soft rush and its roots</a></li>
        <li><a href="https://extension.psu.edu/common-live-stake-species-for-residential-stream-repair" target="_blank" rel="noreferrer" className="font-medium text-emerald-700 underline">Penn State: streamside shrubs</a></li>
        <li><a href="https://plants.sc.egov.usda.gov/DocumentLibrary/plantguide/pdf/pg_sani.pdf" target="_blank" rel="noreferrer" className="font-medium text-emerald-700 underline">USDA: black willow</a></li>
        <li><a href="https://www.ars.usda.gov/research/publications/publication/?seqNo115=177560" target="_blank" rel="noreferrer" className="font-medium text-emerald-700 underline">USDA: river birch roots</a></li>
      </ul>
    </section>
  </article>;
}
