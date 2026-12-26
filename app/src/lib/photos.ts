/** Wikimedia only makes a few widths. This one is sharp for photos of up to about 80 px on a phone */
const SMALL = 250;

/** The small version of a Wikimedia photo. Any other address is returned as it is. */
export function smallPhoto(url: string): string {
  const [, thumb, path, name, file] = url.match(/^https:\/\/(?:upload|thumb)\.wikimedia\.org\/wikipedia\/commons\/(thumb\/)?(\w\/\w\w\/)([^/?]+)(?:\/([^/?]+))?/) ?? [];
  if (!name || !/\.(jpe?g|png)$/i.test(name) || !!thumb !== !!file) return url;
  return `https://upload.wikimedia.org/wikipedia/commons/thumb/${path}${name}/${SMALL}px-${name}`;
}
