import { Link } from 'react-router-dom';
import { credits, dataLicenses, silhouettes } from '../../../pack-tools/lib/credits';
import { shapes } from '../lib/silhouettes';

const link = 'text-emerald-800 underline underline-offset-2';
const card = 'space-y-2 rounded-xl border border-stone-200 bg-white p-4';

export default function CreditsPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-5 px-3 py-5 text-stone-800">
      <Link className={link} to="/learn">Learn</Link>
      <h1 className="text-3xl font-bold text-emerald-900">Credits</h1>
      <section className={card}>
        <h2 className="text-xl font-semibold">Photos</h2>
        <p>Open a species in the guide or in a game to find the photographer and license below the photo.
          The name links to the file on <a className={link} href="https://commons.wikimedia.org/">Wikimedia Commons</a>.</p>
        <p>We crop photos on screen only. The original files stay unchanged.</p>
      </section>
      <section className={card}>
        <h2 className="text-xl font-semibold">Species and places</h2>
        <p>LivingPatch contributors wrote the guides and game rules. You can follow the evidence links beside individual relationships.</p>
        <p>We checked common names and conservation codes against <a className={link} href="https://en.wikipedia.org/">Wikipedia</a>.
          The codes refer to the <a className={link} href="https://www.iucnredlist.org/">IUCN Red List</a>.</p>
      </section>
      <h2 className="text-2xl font-bold">Data and illustrations</h2>
      <p>When a photo is missing, the game shows a silhouette from PhyloPic or one drawn by LivingPatch contributors.</p>
      {credits.map(item => (
        <section key={item.id} className={card}>
          <h3 className="text-lg font-semibold"><a className={link} href={item.source}>{item.name}</a></h3>
          <p>{item.authors} · {item.version}</p>
          <p>{item.use} {item.changes}</p>
          <p><a className={link} href={dataLicenses[item.license]}>{item.license}</a></p>
          {Object.values(silhouettes).some(s => s.dataset === item.id) && (
            <details>
              <summary className="cursor-pointer py-2 font-semibold">Shapes and contributors</summary>
              <ul className="divide-y divide-stone-200">
                {Object.entries(shapes).map(([kind, { from }]) => from && silhouettes[from].dataset === item.id && (
                  <li key={kind} className="py-2">
                    <a className={link} href={'https://www.phylopic.org/images/' + from}>{kind.replaceAll('_', ' ')}</a>
                    {' · '}{silhouettes[from].author}
                  </li>
                ))}
              </ul>
            </details>
          )}
        </section>
      ))}
    </div>
  );
}
