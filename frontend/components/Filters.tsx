import type { FiltersSearch } from '../lib/searchParams';
import type { Difficulty } from '../lib/types';

interface FiltersProps {
  filters: FiltersSearch;
  availableTags: string[];
  availableCategories: string[];
  onChange: (updates: Partial<FiltersSearch>) => void;
}

const difficultyOptions: Difficulty[] = ['easy', 'medium', 'hard'];

export const Filters = ({ filters, availableTags, availableCategories, onChange }: FiltersProps) => {
  const toggleTag = (tag: string) => {
    const current = new Set(filters.tags ?? []);
    if (current.has(tag)) {
      current.delete(tag);
    } else {
      current.add(tag);
    }
    onChange({ tags: Array.from(current) });
  };

  return (
    <div className="mx-auto mt-6 flex w-full max-w-4xl flex-wrap items-center gap-4 rounded-lg border border-slate-800 bg-slate-900/60 p-4 text-sm text-slate-200">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs uppercase text-slate-400">Difficulty</span>
        <select
          className="rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-slate-100"
          value={filters.difficulty ?? ''}
          onChange={(event) => onChange({ difficulty: (event.target.value || undefined) as Difficulty | undefined })}
        >
          <option value="">All</option>
          {difficultyOptions.map((difficulty) => (
            <option key={difficulty} value={difficulty}>
              {difficulty}
            </option>
          ))}
        </select>
      </div>
      {availableCategories.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs uppercase text-slate-400">Category</span>
          <select
            className="rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-slate-100"
            value={filters.category ?? ''}
            onChange={(event) => onChange({ category: event.target.value || undefined })}
          >
            <option value="">All</option>
            {availableCategories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <label className="flex items-center gap-2 text-xs uppercase text-slate-400">
          <input
            type="checkbox"
            checked={filters.onlyKnown ?? false}
            onChange={(event) => onChange({ onlyKnown: event.target.checked })}
            className="h-4 w-4 rounded border-slate-600 bg-slate-900"
          />
          Only known
        </label>
        <label className="flex items-center gap-2 text-xs uppercase text-slate-400">
          <input
            type="checkbox"
            checked={filters.onlyReview ?? false}
            onChange={(event) => onChange({ onlyReview: event.target.checked })}
            className="h-4 w-4 rounded border-slate-600 bg-slate-900"
          />
          Review later
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs uppercase text-slate-400">Order</span>
        <select
          className="rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-slate-100"
          value={filters.order ?? 'random'}
          onChange={(event) => onChange({ order: event.target.value as FiltersSearch['order'] })}
        >
          <option value="random">Random</option>
          <option value="smart">Smart</option>
          <option value="createdAt">Newest</option>
        </select>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs uppercase text-slate-400">Tags</span>
        <div className="flex flex-wrap gap-2">
          {availableTags.map((tag) => {
            const active = filters.tags?.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                onClick={() => toggleTag(tag)}
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  active ? 'bg-sky-600 text-white' : 'bg-slate-800 text-slate-200'
                }`}
              >
                #{tag}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
