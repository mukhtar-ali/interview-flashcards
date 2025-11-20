import { z } from 'zod';

export const filtersSearchSchema = z.object({
  tags: z
    .string()
    .optional()
    .transform((value) => (value ? value.split(',').filter(Boolean) : [])),
  difficulty: z.enum(['easy', 'medium', 'hard']).nullish(),
  category: z
    .string()
    .optional()
    .transform((value) => (value && value.length > 0 ? value : undefined)),
  onlyKnown: z
    .enum(['true', 'false'])
    .optional()
    .transform((value) => value === 'true'),
  onlyReview: z
    .enum(['true', 'false'])
    .optional()
    .transform((value) => value === 'true'),
  order: z.enum(['random', 'smart', 'createdAt']).default('random'),
  limit: z
    .string()
    .optional()
    .transform((value) => (value ? Number.parseInt(value, 10) : 20)),
  offset: z
    .string()
    .optional()
    .transform((value) => (value ? Number.parseInt(value, 10) : 0))
});

export type FiltersSearch = z.infer<typeof filtersSearchSchema>;

export const serializeFilters = (filters: FiltersSearch) => {
  const params = new URLSearchParams();
  if (filters.tags?.length) params.set('tags', filters.tags.join(','));
  if (filters.difficulty) params.set('difficulty', filters.difficulty);
  if (filters.category) params.set('category', filters.category);
  if (filters.onlyKnown) params.set('onlyKnown', 'true');
  if (filters.onlyReview) params.set('onlyReview', 'true');
  if (filters.order && filters.order !== 'random') params.set('order', filters.order);
  if (filters.limit && filters.limit !== 20) params.set('limit', filters.limit.toString());
  if (filters.offset) params.set('offset', filters.offset.toString());
  return params;
};
