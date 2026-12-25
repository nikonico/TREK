/** The URL a story embeds for a journey photo. */
export function storyPhotoSrc(photoId: number): string {
  return `/api/photos/${photoId}/original`;
}

// A markdown image whose source is a local preview. Linear: neither bracket class
// can match the delimiter that ends it, so nothing backtracks.
const LOCAL_IMAGE = /!\[[^\]]*\]\(blob:[^)\s]*\)/g;

/** A story with each uploaded preview pointed at its photo; other previews are kept. */
export function replaceStoryPreviews(story: string, uploaded: ReadonlyMap<string, number>): string {
  let out = story;
  for (const [previewUrl, photoId] of uploaded)
    out = out.split(`](${previewUrl})`).join(`](${storyPhotoSrc(photoId)})`);
  return out;
}

/**
 * A story whose images point at photos not uploaded yet, made fit to store: each
 * preview with an uploaded photo takes that photo's URL, and any preview left over
 * (not uploaded, or the upload failed) is taken out, since a blob URL means nothing
 * once this tab is gone.
 */
export function resolveStoryImages(story: string, uploaded: ReadonlyMap<string, number>): string {
  return replaceStoryPreviews(story, uploaded)
    .replace(LOCAL_IMAGE, '')
    .replace(/\n{3,}/g, '\n\n');
}

/** Whether a story embeds a local preview that has to be resolved before it is stored. */
export function hasLocalStoryImages(story: string): boolean {
  return story.includes('](blob:');
}
