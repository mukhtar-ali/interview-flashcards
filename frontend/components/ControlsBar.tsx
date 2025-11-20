interface ControlsBarProps {
  onPrev: () => void;
  onNext: () => void;
  onShuffle: () => void;
  onToggleAnswer: () => void;
  onMarkKnown: () => void;
  onMarkReview: () => void;
  showAnswer: boolean;
  disabled?: boolean;
}

const buttonBase =
  'rounded-md bg-slate-800 px-3 py-2 text-sm font-semibold text-slate-100 hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-slate-800';

export const ControlsBar = ({
  onPrev,
  onNext,
  onShuffle,
  onToggleAnswer,
  onMarkKnown,
  onMarkReview,
  showAnswer,
  disabled
}: ControlsBarProps) => {
  return (
    <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
      <button type="button" className={buttonBase} onClick={onPrev} aria-label="Previous question" disabled={disabled}>
        ← Prev
      </button>
      <button type="button" className={buttonBase} onClick={onNext} aria-label="Next question" disabled={disabled}>
        Next →
      </button>
      <button type="button" className={buttonBase} onClick={onShuffle} aria-label="Shuffle questions" disabled={disabled}>
        Shuffle (S)
      </button>
      <button
        type="button"
        className={buttonBase}
        onClick={onToggleAnswer}
        aria-pressed={showAnswer}
        aria-label="Toggle answer visibility"
        disabled={disabled}
      >
        {showAnswer ? 'Hide Answer (Space)' : 'Show Answer (Space)'}
      </button>
      <button type="button" className={buttonBase} onClick={onMarkKnown} aria-label="Mark known" disabled={disabled}>
        Mark Known (K)
      </button>
      <button type="button" className={buttonBase} onClick={onMarkReview} aria-label="Mark to review later" disabled={disabled}>
        Review Later (R)
      </button>
    </div>
  );
};
