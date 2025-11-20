import { createFileRoute } from '@tanstack/router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { z } from 'zod';

import { QuestionCard } from '../../components/QuestionCard';
import { Modal } from '../../components/ui/Modal';
import { createQuestion, deleteQuestion, fetchQuestions, updateQuestion } from '../../lib/api';
import type { PaginatedQuestions, Question, QuestionFilters } from '../../lib/types';

const formSchema = z.object({
  prompt: z.string().min(1, 'Prompt is required'),
  answer: z.string().min(1, 'Answer is required'),
  category: z.string().min(1, 'Category is required'),
  tags: z.string().optional(),
  difficulty: z.enum(['easy', 'medium', 'hard'])
});

const defaultFilters: QuestionFilters = {
  limit: 50,
  order: 'createdAt'
};

export const Route = createFileRoute('/manage')({
  loader: async ({ context }) => {
    const data = await context.queryClient.ensureQueryData({
      queryKey: ['questions', defaultFilters],
      queryFn: () => fetchQuestions(defaultFilters)
    });
    return data;
  },
  component: ManageRoute
});

type FormState = z.infer<typeof formSchema>;

type Mode =
  | { type: 'create' }
  | { type: 'edit'; question: Question };

function ManageRoute() {
  const initialData = Route.useLoaderData();
  const queryClient = useQueryClient();
  const [mode, setMode] = useState<Mode | null>(null);
  const [form, setForm] = useState<FormState>({ prompt: '', answer: '', category: '', tags: '', difficulty: 'medium' });

  const closeModal = () => {
    setMode(null);
    setForm({ prompt: '', answer: '', category: '', tags: '', difficulty: 'medium' });
  };

  const openCreate = () => {
    setMode({ type: 'create' });
  };

  const openEdit = (question: Question) => {
    setMode({ type: 'edit', question });
    setForm({
      prompt: question.prompt,
      answer: question.answer,
      category: question.category,
      tags: question.tags.join(', '),
      difficulty: question.difficulty
    });
  };

  const upsertMutation = useMutation({
    mutationFn: async () => {
      const parsed = formSchema.parse(form);
      const payload = {
        prompt: parsed.prompt,
        answer: parsed.answer,
        category: parsed.category,
        tags: parsed.tags ? parsed.tags.split(',').map((tag) => tag.trim()).filter(Boolean) : [],
        difficulty: parsed.difficulty
      };
      if (mode?.type === 'edit') {
        const response = await updateQuestion(mode.question.id, payload);
        return response.data;
      }
      const response = await createQuestion(payload);
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData<PaginatedQuestions | undefined>(['questions', defaultFilters], (old) => {
        if (!old) return old;
        const exists = old.data.some((question) => question.id === data.id);
        const updatedData = exists
          ? old.data.map((question) => (question.id === data.id ? data : question))
          : [data, ...old.data].slice(0, defaultFilters.limit ?? 50);
        return { ...old, data: updatedData };
      });
      toast.success(mode?.type === 'edit' ? 'Question updated' : 'Question created');
      closeModal();
    },
    onError: (error) => {
      if (error instanceof z.ZodError) {
        toast.error(error.errors[0]?.message ?? 'Validation failed');
      } else {
        toast.error('Failed to save question');
      }
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (question: Question) => {
      await deleteQuestion(question.id);
      return question.id;
    },
    onSuccess: (id) => {
      queryClient.setQueryData<PaginatedQuestions | undefined>(['questions', defaultFilters], (old) => {
        if (!old) return old;
        return { ...old, data: old.data.filter((question) => question.id !== id) };
      });
      toast.success('Question deleted');
    },
    onError: () => {
      toast.error('Failed to delete question');
    }
  });

  const questions = queryClient.getQueryData<PaginatedQuestions>(['questions', defaultFilters])?.data ?? initialData.data;

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-slate-50">Manage Questions</h1>
        <button
          type="button"
          onClick={openCreate}
          className="rounded-md bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-500"
        >
          New Question
        </button>
      </div>
      <p className="text-sm text-slate-300">
        Maintain your interview questions. Edit existing entries or add new ones. Assign a study plan category, provide tags
        (comma-separated), and use Markdown in both prompt and answer fields.
      </p>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {questions.map((question) => (
          <QuestionCard key={question.id} question={question} onEdit={openEdit} onDelete={(q) => deleteMutation.mutate(q)} />
        ))}
      </div>
      <Modal open={mode !== null} onClose={closeModal} title={mode?.type === 'edit' ? 'Edit Question' : 'New Question'}>
        <form
          className="mt-4 flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            upsertMutation.mutate();
          }}
        >
          <label className="flex flex-col gap-2 text-sm text-slate-200">
            <span>Prompt</span>
            <textarea
              required
              rows={3}
              value={form.prompt}
              onChange={(event) => setForm((prev) => ({ ...prev, prompt: event.target.value }))}
              className="w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100"
            />
          </label>
          <label className="flex flex-col gap-2 text-sm text-slate-200">
            <span>Answer</span>
            <textarea
              required
              rows={6}
              value={form.answer}
              onChange={(event) => setForm((prev) => ({ ...prev, answer: event.target.value }))}
              className="w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100"
            />
          </label>
          <label className="flex flex-col gap-2 text-sm text-slate-200">
            <span>Category</span>
            <input
              required
              type="text"
              value={form.category}
              onChange={(event) => setForm((prev) => ({ ...prev, category: event.target.value }))}
              className="w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100"
            />
          </label>
          <label className="flex flex-col gap-2 text-sm text-slate-200">
            <span>Tags (comma separated)</span>
            <input
              type="text"
              value={form.tags ?? ''}
              onChange={(event) => setForm((prev) => ({ ...prev, tags: event.target.value }))}
              className="w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100"
            />
          </label>
          <label className="flex flex-col gap-2 text-sm text-slate-200">
            <span>Difficulty</span>
            <select
              value={form.difficulty}
              onChange={(event) => setForm((prev) => ({ ...prev, difficulty: event.target.value as FormState['difficulty'] }))}
              className="w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100"
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </label>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={closeModal}
              className="rounded-md bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-100 hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-md bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-500"
            >
              {mode?.type === 'edit' ? 'Save changes' : 'Create question'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
