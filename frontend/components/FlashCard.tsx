import ReactMarkdown from 'react-markdown';
import rehypeSanitize from 'rehype-sanitize';

import type { Question } from '../lib/types';

interface FlashCardProps {
  question: Question;
  showAnswer: boolean;
}

export const FlashCard = ({ question, showAnswer }: FlashCardProps) => {
  return (
    <div className="w-full max-w-3xl rounded-xl border border-slate-800 bg-slate-900/80 p-8 shadow-xl">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs uppercase tracking-wide text-slate-400">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-slate-800 px-3 py-1 font-semibold text-slate-200">{question.category}</span>
          <span className="rounded-full bg-slate-800 px-3 py-1 font-semibold text-slate-200">{question.difficulty}</span>
        </div>
        <span className="flex flex-wrap gap-2">
          {question.tags.map((tag) => (
            <span key={tag} className="rounded-full bg-slate-800 px-2 py-1 text-slate-300">
              #{tag}
            </span>
          ))}
        </span>
      </div>
      <h2 className="text-2xl font-semibold text-slate-50">{question.prompt}</h2>
      <div className="mt-6 text-left text-lg leading-relaxed text-slate-200">
        {showAnswer ? (
          <ReactMarkdown rehypePlugins={[rehypeSanitize]} className="prose prose-invert max-w-none">
            {question.answer}
          </ReactMarkdown>
        ) : (
          <p className="italic text-slate-400">Press space or click “Show Answer” to reveal.</p>
        )}
      </div>
    </div>
  );
};
