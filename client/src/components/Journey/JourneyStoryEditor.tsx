import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';
import { Markdown } from '@tiptap/markdown';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import {
  Bold,
  Heading1,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Minus,
  Pilcrow,
  Quote,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import '../../styles/journalStory.css';
import { storyPhotoSrc } from '../../utils/storyImages';

type StoryPhoto = { photo_id: number; caption?: string | null; media_type?: string | null };

interface Props {
  value: string;
  onChange: (value: string) => void;
  photos?: StoryPhoto[];
  /** Preview URLs of the stills queued on the entry and not uploaded yet; saving points them at the photos. */
  pendingImages?: string[];
  placeholder?: string;
  compact?: boolean;
}

function ToolButton({
  title,
  active,
  onClick,
  children,
}: {
  title: string;
  active?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      aria-pressed={active}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      style={{
        width: 34,
        height: 34,
        flex: '0 0 auto',
        display: 'grid',
        placeItems: 'center',
        border: 0,
        borderRadius: 7,
        background: active ? 'var(--surface-tertiary, rgba(128,128,128,.17))' : 'transparent',
        color: 'var(--content-muted, #777)',
        cursor: 'pointer',
      }}
    >
      {children}
    </button>
  );
}

function stillImages(list: StoryPhoto[]): StoryPhoto[] {
  return list.filter((photo) => photo.media_type !== 'video');
}

export default function JourneyStoryEditor({
  value,
  onChange,
  photos = [],
  pendingImages = [],
  placeholder,
  compact = false,
}: Props) {
  const [showImages, setShowImages] = useState(false);
  // Only the entry's own photos, saved or queued: the whole journey gallery would bury them.
  const images = [
    ...stillImages(photos).map((photo) => ({
      key: `photo-${photo.photo_id}`,
      src: storyPhotoSrc(photo.photo_id),
      thumb: `/api/photos/${photo.photo_id}/thumbnail`,
      alt: photo.caption || '',
    })),
    ...pendingImages.map((url) => ({ key: url, src: url, thumb: url, alt: '' })),
  ];
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ link: false }),
      Link.configure({ openOnClick: false }),
      Image.configure({ inline: false, allowBase64: false }),
      Markdown,
    ],
    content: value,
    contentType: 'markdown',
    editorProps: {
      attributes: {
        class: 'journey-story-prose',
        'aria-label': 'Journey story',
        dir: 'auto',
        'data-keeps-ctrl-enter': '',
        ...(placeholder ? { 'data-placeholder': placeholder } : {}),
      },
    },
    onUpdate: ({ editor: current }) => onChange(current.getMarkdown()),
  });

  // The form can rewrite the story itself (a save points queued previews at the
  // uploaded photos), and the editor only reads its value when it mounts.
  useEffect(() => {
    if (editor && value !== editor.getMarkdown())
      editor.commands.setContent(value, { contentType: 'markdown', emitUpdate: false });
  }, [editor, value]);

  if (!editor) return <div className="min-h-36 animate-pulse rounded-lg bg-surface-secondary" aria-hidden="true" />;

  const button = (title: string, Icon: typeof Bold, active: boolean, action: () => void) => (
    <ToolButton key={title} title={title} active={active} onClick={action}>
      <Icon size={16} />
    </ToolButton>
  );

  return (
    <div className="journey-rich-editor trek-field-focus flex min-h-0 flex-1 flex-col overflow-hidden rounded-[10px] border border-edge bg-surface-input">
      <style>{`
        .journey-story-prose { min-height: ${compact ? '110px' : '190px'}; padding: 12px; outline: none; color: var(--content, inherit); font-size: 14px; line-height: 1.65; }
        .journey-story-prose > *:first-child { margin-top: 0; }
        .journey-story-prose p { margin: 0 0 8px; }
        .journey-story-prose blockquote { margin: 12px 0; padding-inline-start: 14px; border-inline-start: 3px solid var(--accent); color: var(--content-muted); font-style: italic; }
        .journey-story-prose ul, .journey-story-prose ol { margin: 8px 0; padding-inline-start: 22px; }
        .journey-story-prose img { display: block; max-width: 100%; max-height: 560px; margin: 14px auto; border-radius: 12px; object-fit: contain; }
        .journey-story-prose a { color: var(--accent); text-decoration: underline; text-underline-offset: 2px; }
        .journey-story-prose.is-editor-empty::before { content: attr(data-placeholder); float: inline-start; height: 0; color: var(--content-faint, #999); pointer-events: none; }
      `}</style>
      <div
        className="relative flex flex-none items-center gap-0.5 overflow-x-auto border-b border-edge px-1 py-1"
        role="toolbar"
        aria-label="Story formatting"
      >
        {button('Paragraph', Pilcrow, editor.isActive('paragraph'), () => editor.chain().focus().setParagraph().run())}
        {button('Title', Heading1, editor.isActive('heading', { level: 1 }), () =>
          editor.chain().focus().toggleHeading({ level: 1 }).run()
        )}
        {button('Heading', Heading2, editor.isActive('heading', { level: 2 }), () =>
          editor.chain().focus().toggleHeading({ level: 2 }).run()
        )}
        {button('Subheading', Heading3, editor.isActive('heading', { level: 3 }), () =>
          editor.chain().focus().toggleHeading({ level: 3 }).run()
        )}
        {button('Bold', Bold, editor.isActive('bold'), () => editor.chain().focus().toggleBold().run())}
        {button('Italic', Italic, editor.isActive('italic'), () => editor.chain().focus().toggleItalic().run())}
        {button('Quote', Quote, editor.isActive('blockquote'), () => editor.chain().focus().toggleBlockquote().run())}
        {button('List', List, editor.isActive('bulletList'), () => editor.chain().focus().toggleBulletList().run())}
        {button('Ordered list', ListOrdered, editor.isActive('orderedList'), () =>
          editor.chain().focus().toggleOrderedList().run()
        )}
        {button('Divider', Minus, false, () => editor.chain().focus().setHorizontalRule().run())}
        {button('Link', LinkIcon, editor.isActive('link'), () => {
          const current = editor.getAttributes('link').href as string | undefined;
          const href = window.prompt('Link URL', current || 'https://');
          if (href === null) return;
          if (href.trim()) editor.chain().focus().extendMarkRange('link').setLink({ href: href.trim() }).run();
          else editor.chain().focus().extendMarkRange('link').unsetLink().run();
        })}
        {images.length > 0 && (
          <ToolButton
            title="Insert image"
            active={showImages}
            onClick={() => {
              editor.commands.focus();
              setShowImages((open) => !open);
            }}
          >
            <ImagePlus size={16} />
          </ToolButton>
        )}
      </div>
      {/* Below the toolbar rather than inside it: the toolbar scrolls sideways and would clip a dropdown. */}
      {showImages && images.length > 0 && (
        <div
          role="dialog"
          aria-label="Choose an image"
          className="flex max-h-60 flex-none flex-wrap gap-1.5 overflow-y-auto border-b border-edge bg-surface-card p-2"
        >
          {images.map((image) => (
            <button
              key={image.key}
              type="button"
              title={image.alt || 'Insert image'}
              aria-label={image.alt || 'Insert image'}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                editor.chain().focus().setImage({ src: image.src, alt: image.alt }).run();
                setShowImages(false);
              }}
              className="h-16 w-16 overflow-hidden rounded-lg border-0 bg-surface-secondary p-0 hover:ring-2 hover:ring-accent"
            >
              <img src={image.thumb} alt={image.alt} loading="lazy" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
      <div className="min-h-0 flex-1 overflow-y-auto">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
