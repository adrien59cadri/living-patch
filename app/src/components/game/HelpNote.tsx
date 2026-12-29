import type { Help } from '../../lib/board';
import { giversOf } from '../../lib/givers';
import { STOCK_PLANTS } from '../../lib/numbers';
import { listed } from '../../lib/points';

/** What each patch next door gives a new game. `most` shortens long lists */
export function HelpNote({ help, nameOf, title, most = Infinity }: { help: Help; nameOf: (id: string) => string; title: string; most?: number }) {
  const names = (ids: string[]) => listed(ids.map(nameOf), most);
  return (
    <section aria-label={title} className="rounded-lg border border-emerald-700 bg-white p-3 text-sm text-stone-800">
      <h2 className="font-semibold">🤝 {title}</h2>
      <ul className="mt-1 space-y-1">
        {giversOf(help).map(({ place, name, gives }) => {
          const [coming, seeds, stock] = [help.species, help.seeds, help.stock ?? []].map(list => list.filter(id => gives.includes(id)));
          return (
            <li key={place}>
              <strong>From your {name}:</strong> {coming.length > 0 && <>{names(coming)} can come over. </>}
              {seeds.length > 0 && <>Seed of {names(seeds)} grows from the start. </>}
              {stock.length > 0 && <>Its nursery raises {names(stock)}: free cards, with {STOCK_PLANTS} plants each.</>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
