import { Difficulty } from '@prisma/client';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { prisma } from '../lib/prisma.js';
import { createApp } from '../server.js';

const app = createApp();

describe('questions routes', () => {
  beforeAll(async () => {
    await prisma.question.deleteMany();
    await prisma.question.createMany({
      data: [
        {
          id: 'q1',
          prompt: 'Prompt 1',
          answer: 'Answer 1',
          category: 'Testing Strategy',
          tags: ['react'],
          difficulty: Difficulty.EASY
        },
        {
          id: 'q2',
          prompt: 'Prompt 2',
          answer: 'Answer 2',
          category: 'React Deep Dives',
          tags: ['react', 'tanstack-query'],
          difficulty: Difficulty.MEDIUM
        }
      ]
    });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('lists questions', async () => {
    const response = await request(app).get('/api/questions').expect(200);
    expect(response.body.data).toHaveLength(2);
  });

  it('filters by category', async () => {
    const response = await request(app).get('/api/questions').query({ category: 'Testing Strategy' }).expect(200);
    expect(response.body.data).toHaveLength(1);
    expect(response.body.data[0].category).toBe('Testing Strategy');
  });

  it('creates a question', async () => {
    const response = await request(app)
      .post('/api/questions')
      .send({ prompt: 'Prompt 3', answer: 'Answer 3', category: 'Security Fundamentals', tags: [], difficulty: 'easy' })
      .expect(201);
    expect(response.body.data.prompt).toBe('Prompt 3');
  });

  it('marks a question', async () => {
    const response = await request(app)
      .post('/api/questions/q1/mark')
      .send({ known: true, deltaScore: 1 })
      .expect(200);
    expect(response.body.data.known).toBe(true);
    expect(response.body.data.score).toBeGreaterThan(0);
  });
});
