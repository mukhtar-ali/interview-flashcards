import type { Question } from '../lib/types';

interface QuestionCardProps {
  question: Question;
  onEdit: (question: Question) => void;
  onDelete: (question: Question) => void;
}

export const QuestionCard = ({ question, onEdit, onDelete }: QuestionCardProps) => {
  return (
    <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-4 text-sm text-slate-200">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-slate-50">{question.prompt}</h3>
          <p className="mt-2 max-h-24 overflow-hidden text-ellipsis text-slate-300">{question.answer}</p>
          <div className="mt-3 flex flex-wrap gap-2 text-xs uppercase tracking-wide text-slate-400">
            <span className="rounded-full bg-slate-800 px-2 py-1">{question.category}</span>
            <span className="rounded-full bg-slate-800 px-2 py-1">{question.difficulty}</span>
            {question.tags.map((tag) => (
              <span key={tag} className="rounded-full bg-slate-800 px-2 py-1">
                #{tag}
              </span>
            ))}
          </div>
        </div>
        <div className="flex flex-shrink-0 gap-2">
          <button
            type="button"
            className="rounded-md bg-slate-800 px-3 py-1 text-xs font-semibold text-slate-100 hover:bg-slate-700"
            onClick={() => onEdit(question)}
          >
            Edit
          </button>
          <button
            type="button"
            className="rounded-md bg-rose-600 px-3 py-1 text-xs font-semibold text-white hover:bg-rose-500"
            onClick={() => onDelete(question)}
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};
