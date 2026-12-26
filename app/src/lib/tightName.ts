/** Kinds whose name is two words. "Lily" alone would not say that it is a trout lily */
const TWO_WORDS = /(Bumble Bees?|Carpenter Bee|Pond Lily|Trout Lily|Spring Beauty|Red Cedar|Box Turtle|Musk Turtle|Snapping Turtle|Poison Ivy|Ash Borer|Tent Caterpillar|Milkweed Bug|Milkweed Beetle|Gray Squirrel|Red Oak|White Pine)$/;
/** A name of two words with no more letters than this fits on two short lines */
const FITS = 18;

/** Splits a long name into what it is and which one: "Common Eastern Bumble Bee" is a bumble bee, the common eastern one. Null when it is short enough, or can't be split */
export function splitName(name: string): { kind: string; which: string } | null {
  const words = name.split(' ');
  if (words.length < 2 || (words.length === 2 && name.length <= FITS) || / of |[(]/.test(name)) return null;
  const kind = TWO_WORDS.exec(name)?.[0] ?? words[words.length - 1];
  const which = name.slice(0, -kind.length).trim();
  return which ? { kind, which } : null;
}
