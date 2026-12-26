import { describe, expect, it } from 'vitest';
import { smallPhoto } from '../photos';

const commons = 'https://upload.wikimedia.org/wikipedia/commons';

describe('smallPhoto', () => {
  it('asks for the small version of a photo, whatever size is in the data', () => {
    const small = `${commons}/thumb/6/6b/American_Beaver.jpg/250px-American_Beaver.jpg`;
    expect(smallPhoto(`${commons}/6/6b/American_Beaver.jpg`)).toBe(small);
    expect(smallPhoto(`${commons}/thumb/6/6b/American_Beaver.jpg/960px-American_Beaver.jpg`)).toBe(small);
    expect(smallPhoto('https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6b/American_Beaver.jpg/960px-American_Beaver.jpg')).toBe(small);
  });

  it('leaves other addresses alone', () => {
    for (const url of ['https://example.org/a.jpg', `${commons}/a/ab/Drawing.svg`, `${commons}/a/ab/Scan.tif`]) expect(smallPhoto(url)).toBe(url);
  });
});
