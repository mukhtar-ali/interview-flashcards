import type { Question } from '@prisma/client';

export type OrderMode = 'random' | 'smart' | 'createdAt';

const randomComparator = () => Math.random() - 0.5;

export const orderQuestions = (questions: Question[], mode: OrderMode): Question[] => {
  if (mode === 'createdAt') {
    return [...questions].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  if (mode === 'smart') {
    return [...questions]
      .map((question) => ({ ...question, random: Math.random() }))
      .sort((a, b) => {
        if (a.score !== b.score) {
          return a.score - b.score;
        }
        if (a.lastReviewedAt && b.lastReviewedAt) {
          if (a.lastReviewedAt.getTime() !== b.lastReviewedAt.getTime()) {
            return a.lastReviewedAt.getTime() - b.lastReviewedAt.getTime();
          }
        } else if (a.lastReviewedAt && !b.lastReviewedAt) {
          return 1;
        } else if (!a.lastReviewedAt && b.lastReviewedAt) {
          return -1;
        }
        return a.random - b.random;
      })
      .map(({ random: _random, ...question }) => question);
  }

  return [...questions].sort(randomComparator);
};
