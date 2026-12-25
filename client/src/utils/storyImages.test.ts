import { describe, expect, it } from 'vitest';
import { hasLocalStoryImages, resolveStoryImages, storyPhotoSrc } from './storyImages';

describe('storyImages', () => {
  const preview = 'blob:http://localhost:5173/0b6d1c2e-aaaa';

  it('points an uploaded preview at its photo', () => {
    const story = `Before\n\n![](${preview})\n\nAfter`;
    expect(resolveStoryImages(story, new Map([[preview, 42]]))).toBe(`Before\n\n![](${storyPhotoSrc(42)})\n\nAfter`);
  });

  it('drops a preview that was not uploaded', () => {
    const story = `Before\n\n![city](${preview})\n\nAfter`;
    expect(resolveStoryImages(story, new Map())).toBe('Before\n\nAfter');
  });

  it('leaves stored photos and other images alone', () => {
    const story = '![](/api/photos/3/original) and ![x](https://example.com/a.png)';
    expect(resolveStoryImages(story, new Map())).toBe(story);
    expect(hasLocalStoryImages(story)).toBe(false);
  });

  it('tells a story with a local preview', () => {
    expect(hasLocalStoryImages(`![](${preview})`)).toBe(true);
  });
});
