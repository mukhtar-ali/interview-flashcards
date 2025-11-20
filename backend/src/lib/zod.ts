import { z } from 'zod';

export const difficultyEnum = z.enum(['easy', 'medium', 'hard']);

export const questionInputSchema = z.object({
  prompt: z.string().min(1, 'Prompt is required'),
  answer: z.string().min(1, 'Answer is required'),
  category: z.string().trim().min(1, 'Category is required'),
  tags: z.array(z.string().trim().min(1)).default([]),
  difficulty: difficultyEnum.default('medium'),
  score: z.number().int().min(0).optional(),
  known: z.boolean().optional(),
  reviewLater: z.boolean().optional(),
  lastReviewedAt: z.string().datetime().optional()
});

export const markSchema = z.object({
  known: z.boolean().optional(),
  reviewLater: z.boolean().optional(),
  deltaScore: z.number().int().optional()
});

export const querySchema = z.object({
  tags: z
    .string()
    .transform((value) => (value ? value.split(',').filter(Boolean) : []))
    .optional(),
  difficulty: difficultyEnum.optional(),
  category: z
    .string()
    .optional()
    .transform((value) => (value && value.length > 0 ? value : undefined)),
  onlyKnown: z
    .string()
    .optional()
    .transform((value) => value === 'true'),
  onlyReview: z
    .string()
    .optional()
    .transform((value) => value === 'true'),
  order: z.enum(['random', 'smart', 'createdAt']).default('random'),
  limit: z
    .string()
    .optional()
    .transform((value) => (value ? Number.parseInt(value, 10) : 50))
    .pipe(z.number().int().min(1).max(200)),
  offset: z
    .string()
    .optional()
    .transform((value) => (value ? Number.parseInt(value, 10) : 0))
    .pipe(z.number().int().min(0))
});

export type QuestionInput = z.infer<typeof questionInputSchema>;
export type QuestionQuery = z.infer<typeof querySchema>;
