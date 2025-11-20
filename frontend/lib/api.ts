import { z } from 'zod';

import type { Question, QuestionFilters, QuestionInput } from './types';

const API_BASE = import.meta.env.VITE_API_BASE ?? 'http://localhost:4000/api';

const errorSchema = z.object({
  error: z.object({
    message: z.string(),
    code: z.string().optional(),
    issues: z.array(z.any()).optional()
  })
});

const questionSchema = z.object({
  id: z.string(),
  prompt: z.string(),
  answer: z.string(),
  category: z.string(),
  tags: z.array(z.string()),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  score: z.number(),
  known: z.boolean(),
  reviewLater: z.boolean(),
  lastReviewedAt: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string()
});

const paginatedSchema = z.object({
  data: z.array(questionSchema),
  total: z.number()
});

const exportSchema = z.object({
  data: z.array(questionSchema)
});

const querySchema = z.object({
  tags: z.array(z.string()).optional(),
  difficulty: z.enum(['easy', 'medium', 'hard']).optional(),
  category: z.string().optional(),
  onlyKnown: z.boolean().optional(),
  onlyReview: z.boolean().optional(),
  order: z.enum(['random', 'smart', 'createdAt']).optional(),
  limit: z.number().optional(),
  offset: z.number().optional()
});

const toQueryString = (filters?: QuestionFilters) => {
  if (!filters) return '';
  const parsed = querySchema.parse(filters);
  const params = new URLSearchParams();
  if (parsed.tags?.length) {
    params.set('tags', parsed.tags.join(','));
  }
  if (parsed.difficulty) params.set('difficulty', parsed.difficulty);
  if (parsed.category) params.set('category', parsed.category);
  if (parsed.onlyKnown) params.set('onlyKnown', 'true');
  if (parsed.onlyReview) params.set('onlyReview', 'true');
  if (parsed.order) params.set('order', parsed.order);
  if (parsed.limit) params.set('limit', parsed.limit.toString());
  if (parsed.offset) params.set('offset', parsed.offset.toString());
  const qs = params.toString();
  return qs ? `?${qs}` : '';
};

const apiFetch = async <T>(path: string, init?: RequestInit, schema?: z.Schema<T>): Promise<T> => {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json'
    },
    ...init
  });

  const contentType = response.headers.get('content-type') ?? '';
  const isJson = contentType.includes('application/json');
  const data = isJson ? await response.json() : null;

  if (!response.ok) {
    const parsed = data && errorSchema.safeParse(data);
    if (parsed?.success) {
      throw new Error(parsed.data.error.message);
    }
    throw new Error(`Request failed with status ${response.status}`);
  }

  if (schema) {
    const result = schema.safeParse(data);
    if (!result.success) {
      throw new Error('Failed to parse response');
    }
    return result.data;
  }

  return data as T;
};

export const fetchQuestions = async (filters?: QuestionFilters) => {
  return apiFetch('/questions' + toQueryString(filters), { method: 'GET' }, paginatedSchema);
};

export const fetchQuestion = async (id: string) => {
  return apiFetch(`/questions/${id}`, { method: 'GET' }, z.object({ data: questionSchema }));
};

export const createQuestion = async (input: QuestionInput) => {
  return apiFetch('/questions', { method: 'POST', body: JSON.stringify(input) }, z.object({ data: questionSchema }));
};

export const updateQuestion = async (id: string, input: Partial<QuestionInput>) => {
  return apiFetch(`/questions/${id}`, { method: 'PUT', body: JSON.stringify(input) }, z.object({ data: questionSchema }));
};

export const deleteQuestion = async (id: string) => {
  await apiFetch(`/questions/${id}`, { method: 'DELETE' });
};

export const importQuestions = async (questions: QuestionInput[]) => {
  await apiFetch('/questions/import', { method: 'POST', body: JSON.stringify(questions) });
};

export const exportQuestions = async () => {
  const result = await apiFetch('/questions/export', { method: 'GET' }, exportSchema);
  return result.data;
};

export const markQuestion = async (
  id: string,
  payload: { known?: boolean; reviewLater?: boolean; deltaScore?: number }
): Promise<Question> => {
  const result = await apiFetch(`/questions/${id}/mark`, { method: 'POST', body: JSON.stringify(payload) }, z.object({ data: questionSchema }));
  return result.data;
};
