import { shapeFor, shapes } from '../../lib/silhouettes';

/** A flat shape of this kind of species. It looks the same on every phone, unlike an emoji. */
export function Silhouette({ form }: { form: string }) {
  const { box, d } = shapes[shapeFor(form)];
  return <svg viewBox={box} aria-hidden="true" className="h-[70%] w-[70%] fill-emerald-800"><path d={d} /></svg>;
}
