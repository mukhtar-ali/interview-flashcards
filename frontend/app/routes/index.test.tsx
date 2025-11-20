import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { FlashRouteView, mapFiltersToQuery } from './index';
import { filtersSearchSchema } from '../../lib/searchParams';
import type { Question, QuestionFilters } from '../../lib/types';

vi.mock('react-hot-toast', () => ({
  __esModule: true,
  default: Object.assign(() => undefined, {
    success: vi.fn(),
    error: vi.fn()
  })
}));

vi.mock('../../lib/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../lib/api')>();
  return {
    ...actual,
    markQuestion: vi.fn()
  };
});

const { markQuestion } = await import('../../lib/api');

const sampleQuestions: Question[] = [
  {
    id: 'q1',
    prompt: 'What is React?',
    answer: 'A library for building UIs.',
    category: 'React Deep Dives',
    tags: ['react'],
    difficulty: 'easy',
    score: 0,
    known: false,
    reviewLater: false,
    lastReviewedAt: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'q2',
    prompt: 'Explain TanStack Query.',
    answer: 'A toolkit for data fetching.',
    category: 'Frontend Architecture & State Management',
    tags: ['tanstack-query'],
    difficulty: 'medium',
    score: 2,
    known: false,
    reviewLater: false,
    lastReviewedAt: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

const renderFlash = (questions = sampleQuestions, searchOverrides: Partial<QuestionFilters> = {}) => {
  const queryFilters: QuestionFilters = { order: 'random', limit: 20, offset: 0, ...searchOverrides };
  const search = filtersSearchSchema.parse({});
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } }
  });
  client.setQueryData(['questions', queryFilters], { data: questions, total: questions.length });
  const navigate = vi.fn();
  const result = render(
    <QueryClientProvider client={client}>
      <FlashRouteView
        questions={questions}
        availableTags={[...new Set(questions.flatMap((question) => question.tags))]}
        availableCategories={[...new Set(questions.map((question) => question.category))]}
        queryFilters={queryFilters}
        search={search}
        navigate={navigate}
      />
    </QueryClientProvider>
  );
  return { navigate, client, queryFilters, ...result };
};

describe('FlashRouteView', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the first question prompt', () => {
    renderFlash();
    expect(screen.getByText('What is React?')).toBeInTheDocument();
  });

  it('responds to keyboard navigation shortcuts', () => {
    renderFlash();
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(screen.getByText('Explain TanStack Query.')).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(screen.getByText('What is React?')).toBeInTheDocument();
  });

  it('performs optimistic updates when marking known', async () => {
    const { client, queryFilters } = renderFlash();
    const updated: Question = {
      ...sampleQuestions[0],
      known: true,
      score: 1,
      lastReviewedAt: new Date().toISOString()
    };
    vi.mocked(markQuestion).mockResolvedValue(updated);

    fireEvent.click(screen.getByRole('button', { name: /mark known/i }));

    await waitFor(() => {
      const cached = client.getQueryData<{ data: Question[] }>(['questions', queryFilters]);
      expect(cached?.data[0].known).toBe(true);
    });

    expect(markQuestion).toHaveBeenCalledWith('q1', {
      known: true,
      deltaScore: 1
    });
  });
});

describe('mapFiltersToQuery', () => {
  it('maps parsed search filters to API filters', () => {
    const parsed = filtersSearchSchema.parse({
      tags: 'react,nextjs',
      difficulty: 'hard',
      category: 'React Deep Dives',
      onlyKnown: 'true',
      order: 'smart',
      limit: '10'
    });
    expect(mapFiltersToQuery(parsed)).toEqual({
      tags: ['react', 'nextjs'],
      difficulty: 'hard',
      category: 'React Deep Dives',
      onlyKnown: true,
      order: 'smart',
      limit: 10,
      offset: 0
    });
  });
});
