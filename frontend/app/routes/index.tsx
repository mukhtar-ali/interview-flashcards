import { createFileRoute } from '@tanstack/router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';

import { ControlsBar } from '../../components/ControlsBar';
import { Filters } from '../../components/Filters';
import { FlashCard } from '../../components/FlashCard';
import { Progress } from '../../components/Progress';
import { fetchQuestions, markQuestion } from '../../lib/api';
import { filtersSearchSchema, type FiltersSearch } from '../../lib/searchParams';
import type { PaginatedQuestions, Question, QuestionFilters } from '../../lib/types';

export const mapFiltersToQuery = (filters: FiltersSearch): QuestionFilters => ({
  tags: filters.tags && filters.tags.length > 0 ? filters.tags : undefined,
  difficulty: filters.difficulty ?? undefined,
  category: filters.category ?? undefined,
  onlyKnown: filters.onlyKnown ? true : undefined,
  onlyReview: filters.onlyReview ? true : undefined,
  order: filters.order,
  limit: filters.limit,
  offset: filters.offset
});

export const Route = createFileRoute('/')({
  validateSearch: filtersSearchSchema,
  loader: async ({ context, search }) => {
    const filters = filtersSearchSchema.parse(search ?? {});
    const queryFilters = mapFiltersToQuery(filters);
    const data = await context.queryClient.ensureQueryData({
      queryKey: ['questions', queryFilters],
      queryFn: () => fetchQuestions(queryFilters)
    });
    const availableTags = Array.from(new Set(data.data.flatMap((question) => question.tags))).sort();
    const availableCategories = Array.from(new Set(data.data.map((question) => question.category))).sort();
    return {
      questions: data.data,
      total: data.total,
      availableTags,
      availableCategories,
      queryFilters
    };
  },
  component: FlashRoute
});

export function FlashRoute() {
  const { questions, availableTags, availableCategories, queryFilters } = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <FlashRouteView
      questions={questions}
      availableTags={availableTags}
      availableCategories={availableCategories}
      queryFilters={queryFilters}
      search={search}
      navigate={navigate}
    />
  );
}

interface FlashRouteViewProps {
  questions: Question[];
  availableTags: string[];
  availableCategories: string[];
  queryFilters: QuestionFilters;
  search: FiltersSearch;
  navigate: (options: { search: (prev: FiltersSearch) => FiltersSearch }) => void;
}

export function FlashRouteView({ questions, availableTags, availableCategories, queryFilters, search, navigate }: FlashRouteViewProps) {
  const queryClient = useQueryClient();
  const [deck, setDeck] = useState<Question[]>(questions);
  const [index, setIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);

  useEffect(() => {
    setDeck(questions);
    setIndex(0);
    setShowAnswer(false);
  }, [questions]);

  const currentQuestion = deck[index];
  const total = deck.length;

  const mutation = useMutation<Question, Error, { id: string; payload: { known?: boolean; reviewLater?: boolean; deltaScore?: number } }, { previous?: PaginatedQuestions }>({
    mutationFn: ({ id, payload }) =>
      markQuestion(id, payload),
    onMutate: async ({ id, payload }) => {
      await queryClient.cancelQueries({ queryKey: ['questions', queryFilters] });
      const previous = queryClient.getQueryData<PaginatedQuestions>(['questions', queryFilters]);
      const current = previous?.data.find((question) => question.id === id) ?? deck.find((question) => question.id === id);
      const optimisticUpdates: Partial<Question> = {
        ...(typeof payload.known === 'boolean' ? { known: payload.known } : {}),
        ...(typeof payload.reviewLater === 'boolean' ? { reviewLater: payload.reviewLater } : {}),
        ...(typeof payload.deltaScore === 'number' && current
          ? { score: current.score + payload.deltaScore }
          : {}),
        lastReviewedAt: new Date().toISOString()
      };
      queryClient.setQueryData<PaginatedQuestions | undefined>(['questions', queryFilters], (old) => {
        if (!old) return old;
        return {
          ...old,
          data: old.data.map((question) => (question.id === id ? { ...question, ...optimisticUpdates } : question))
        };
      });
      setDeck((prev) => prev.map((question) => (question.id === id ? { ...question, ...optimisticUpdates } : question)));
      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(['questions', queryFilters], context.previous);
        setDeck(context.previous.data);
      }
      toast.error('Failed to update question');
    },
    onSuccess: (data) => {
      queryClient.setQueryData<PaginatedQuestions | undefined>(['questions', queryFilters], (old) => {
        if (!old) return old;
        return {
          ...old,
          data: old.data.map((question) => (question.id === data.id ? data : question))
        };
      });
      setDeck((prev) => prev.map((question) => (question.id === data.id ? data : question)));
      toast.success('Progress saved');
    }
  });

  const handleNavigate = useCallback(
    (updates: Partial<FiltersSearch>) => {
      navigate({
        search: (prev) => ({
          ...prev,
          ...updates
        })
      });
    },
    [navigate]
  );

  const handlePrev = useCallback(() => {
    if (!total) return;
    setIndex((prev) => (prev - 1 + total) % total);
    setShowAnswer(false);
  }, [total]);

  const handleNext = useCallback(() => {
    if (!total) return;
    setIndex((prev) => (prev + 1) % total);
    setShowAnswer(false);
  }, [total]);

  const handleShuffle = useCallback(() => {
    if (!total) return;
    setDeck((prev) => [...prev].sort(() => Math.random() - 0.5));
    setIndex(0);
    setShowAnswer(false);
  }, [total]);

  const toggleKnown = useCallback(() => {
    if (!currentQuestion) return;
    mutation.mutate({
      id: currentQuestion.id,
      payload: { known: !currentQuestion.known, deltaScore: currentQuestion.known ? -1 : 1 }
    });
  }, [currentQuestion, mutation]);

  const toggleReview = useCallback(() => {
    if (!currentQuestion) return;
    mutation.mutate({
      id: currentQuestion.id,
      payload: { reviewLater: !currentQuestion.reviewLater }
    });
  }, [currentQuestion, mutation]);

  useEffect(() => {
    const listener = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(event.target.tagName)) {
        return;
      }
      switch (event.key) {
        case 'ArrowLeft':
          event.preventDefault();
          handlePrev();
          break;
        case 'ArrowRight':
          event.preventDefault();
          handleNext();
          break;
        case 's':
        case 'S':
          event.preventDefault();
          handleShuffle();
          break;
        case ' ':
          event.preventDefault();
          setShowAnswer((value) => !value);
          break;
        case 'k':
        case 'K':
          event.preventDefault();
          toggleKnown();
          break;
        case 'r':
        case 'R':
          event.preventDefault();
          toggleReview();
          break;
        default:
          break;
      }
    };
    window.addEventListener('keydown', listener);
    return () => {
      window.removeEventListener('keydown', listener);
    };
  }, [handlePrev, handleNext, handleShuffle, toggleKnown, toggleReview]);

  const tags = useMemo(() => availableTags, [availableTags]);
  const categories = useMemo(() => availableCategories, [availableCategories]);

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <Filters
        filters={search}
        availableTags={tags}
        availableCategories={categories}
        onChange={handleNavigate}
      />
      {currentQuestion ? (
        <>
          <FlashCard question={currentQuestion} showAnswer={showAnswer} />
          <Progress current={index + 1} total={total} />
          <ControlsBar
            onPrev={handlePrev}
            onNext={handleNext}
            onShuffle={handleShuffle}
            onToggleAnswer={() => setShowAnswer((value) => !value)}
            onMarkKnown={toggleKnown}
            onMarkReview={toggleReview}
            showAnswer={showAnswer}
            disabled={total === 0}
          />
        </>
      ) : (
        <div className="mt-12 text-center text-slate-300">
          <p className="text-lg font-semibold">No questions match your filters yet.</p>
          <p className="mt-2 text-sm">Try adjusting filters or import more questions.</p>
        </div>
      )}
    </div>
  );
}
