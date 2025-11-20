import { describe, expect, it } from 'vitest';

import { orderQuestions } from './order.js';

const baseQuestions = [
  {
    id: '1',
    prompt: 'a',
    answer: 'a',
    category: 'Testing Strategy',
    tags: [],
    difficulty: 'MEDIUM',
    score: 0,
    known: false,
    reviewLater: false,
    lastReviewedAt: null,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  },
  {
    id: '2',
    prompt: 'b',
    answer: 'b',
    category: 'Testing Strategy',
    tags: [],
    difficulty: 'MEDIUM',
    score: 5,
    known: false,
    reviewLater: false,
    lastReviewedAt: new Date('2024-01-02'),
    createdAt: new Date('2024-01-02'),
    updatedAt: new Date('2024-01-02')
  }
] as const;

describe('orderQuestions', () => {
  it('sorts by createdAt descending when mode is createdAt', () => {
    const ordered = orderQuestions([...baseQuestions], 'createdAt');
    expect(ordered[0].id).toBe('2');
  });

  it('prioritizes low score and oldest review when smart ordering', () => {
    const questions = [
      {
        ...baseQuestions[0],
        id: '3',
        score: 0,
        lastReviewedAt: new Date('2024-01-01')
      },
      {
        ...baseQuestions[0],
        id: '4',
        score: 1,
        lastReviewedAt: new Date('2024-01-01')
      }
    ];
    const ordered = orderQuestions(questions as unknown as typeof baseQuestions, 'smart');
    expect(ordered[0].id).toBe('3');
  });

  it('sorts null lastReviewedAt before dated entries', () => {
    const questions = [
      {
        ...baseQuestions[0],
        id: '5',
        score: 0,
        lastReviewedAt: null
      },
      {
        ...baseQuestions[0],
        id: '6',
        score: 0,
        lastReviewedAt: new Date('2024-01-01')
      }
    ];
    const ordered = orderQuestions(questions as unknown as typeof baseQuestions, 'smart');
    expect(ordered[0].id).toBe('5');
  });
});
