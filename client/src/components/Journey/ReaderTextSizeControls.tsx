import type { ReaderTextSize } from '../../hooks/useReaderTextSize';
import { useTranslation } from '../../i18n';

const BUTTON =
  'grid h-7 min-w-7 place-items-center px-2 font-semibold text-content-muted hover:bg-surface-secondary disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent';

/** A− / A+ for the reader: changes the story text size, nothing else on the page. */
export default function ReaderTextSizeControls({ size }: { size: ReaderTextSize }) {
  const { t } = useTranslation();
  return (
    <div
      role="group"
      aria-label={t('journey.public.textSize')}
      className="inline-flex overflow-hidden rounded-full border border-edge"
    >
      <button
        type="button"
        onClick={size.decrease}
        disabled={!size.canDecrease}
        title={t('journey.public.textSmaller')}
        aria-label={t('journey.public.textSmaller')}
        className={`${BUTTON} text-caption`}
      >
        A−
      </button>
      <span className="w-px self-stretch bg-edge" aria-hidden="true" />
      <button
        type="button"
        onClick={size.increase}
        disabled={!size.canIncrease}
        title={t('journey.public.textLarger')}
        aria-label={t('journey.public.textLarger')}
        className={`${BUTTON} text-subtitle`}
      >
        A+
      </button>
    </div>
  );
}
