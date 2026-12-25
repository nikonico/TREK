import userEvent from '@testing-library/user-event';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '../../../tests/helpers/render';
import JourneyStoryEditor from './JourneyStoryEditor';

// ProseMirror measures the cursor to scroll it into view; jsdom lays nothing out.
const noRects = () =>
  ({ length: 0, item: () => null, [Symbol.iterator]: [][Symbol.iterator] }) as unknown as DOMRectList;
const emptyRect = () => new DOMRect();
beforeAll(() => {
  Range.prototype.getClientRects ??= noRects;
  Range.prototype.getBoundingClientRect ??= emptyRect;
});

const entryPhotos = [
  { photo_id: 1, caption: 'Harbour' },
  { photo_id: 2, caption: 'Lighthouse' },
  { photo_id: 9, caption: 'Clip', media_type: 'video' },
];
const queued = 'blob:http://localhost/queued-1';

async function openPicker() {
  const user = userEvent.setup();
  await user.click(await screen.findByRole('button', { name: 'Insert image' }));
  return { user, dialog: screen.getByRole('dialog', { name: 'Choose an image' }) };
}

function lastMarkdown(onChange: ReturnType<typeof vi.fn>): string {
  const calls = onChange.mock.calls;
  return String(calls[calls.length - 1]?.[0] ?? '');
}

describe('JourneyStoryEditor', () => {
  it('FE-JRN-STORY-001: loads the markdown story into the editor', async () => {
    render(<JourneyStoryEditor value={'## Day one\n\nWe **arrived**.'} onChange={vi.fn()} />);
    const editor = await screen.findByLabelText('Journey story');
    expect(editor.querySelector('h2')?.textContent).toBe('Day one');
    expect(editor.querySelector('strong')?.textContent).toBe('arrived');
  });

  it('FE-JRN-STORY-002: hides the image button when there is no still photo to offer', async () => {
    render(<JourneyStoryEditor value="" onChange={vi.fn()} photos={[entryPhotos[2]]} />);
    await screen.findByLabelText('Journey story');
    expect(screen.queryByRole('button', { name: 'Insert image' })).not.toBeInTheDocument();
  });

  it('FE-JRN-STORY-003: offers the entry stills, then the queued ones, without videos', async () => {
    render(<JourneyStoryEditor value="" onChange={vi.fn()} photos={entryPhotos} pendingImages={[queued]} />);
    const { dialog } = await openPicker();
    const choices = Array.from(dialog.querySelectorAll('img')).map((img) => img.getAttribute('src'));
    expect(choices).toEqual(['/api/photos/1/thumbnail', '/api/photos/2/thumbnail', queued]);
  });

  it('FE-JRN-STORY-004: offers a photo queued before the entry is saved', async () => {
    const onChange = vi.fn();
    render(<JourneyStoryEditor value="Hello" onChange={onChange} pendingImages={[queued]} />);
    const { user, dialog } = await openPicker();
    await user.click(within(dialog).getByRole('button', { name: 'Insert image' }));
    await waitFor(() => expect(lastMarkdown(onChange)).toContain(`](${queued})`));
  });

  it('FE-JRN-STORY-005: inserts an entry photo into the story and closes the picker', async () => {
    const onChange = vi.fn();
    render(<JourneyStoryEditor value="Hello" onChange={onChange} photos={entryPhotos} />);
    const { user, dialog } = await openPicker();
    await user.click(within(dialog).getByRole('button', { name: 'Lighthouse' }));
    await waitFor(() => expect(lastMarkdown(onChange)).toContain('![Lighthouse](/api/photos/2/original)'));
    expect(screen.queryByRole('dialog', { name: 'Choose an image' })).not.toBeInTheDocument();
  });

  it('FE-JRN-STORY-006: follows a story the form rewrites', async () => {
    const { rerender } = render(<JourneyStoryEditor value="First" onChange={vi.fn()} />);
    const editor = await screen.findByLabelText('Journey story');
    rerender(<JourneyStoryEditor value="Second" onChange={vi.fn()} />);
    await waitFor(() => expect(editor.textContent).toBe('Second'));
  });
});
