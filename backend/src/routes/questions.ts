import { Difficulty, Prisma } from '@prisma/client';
import type { Request, Response, Router } from 'express';
import { z } from 'zod';

import { prisma } from '../lib/prisma.js';
import { orderQuestions } from '../lib/order.js';
import {
  markSchema,
  questionInputSchema,
  querySchema,
  type QuestionInput,
  type QuestionQuery
} from '../lib/zod.js';

const difficultyMap: Record<QuestionInput['difficulty'], Difficulty> = {
  easy: Difficulty.EASY,
  medium: Difficulty.MEDIUM,
  hard: Difficulty.HARD
};

const toApiQuestion = (question: Prisma.QuestionGetPayload<{ select: typeof selectFields }>) => ({
  ...question,
  difficulty: question.difficulty.toLowerCase()
});

const selectFields = {
  id: true,
  prompt: true,
  answer: true,
  category: true,
  tags: true,
  difficulty: true,
  score: true,
  known: true,
  reviewLater: true,
  lastReviewedAt: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.QuestionSelect;

type SafeSelectQuestion = Prisma.QuestionGetPayload<{ select: typeof selectFields }>;

const parseBody = async <T>(schema: z.ZodSchema<T>, body: unknown) => {
  const result = await schema.safeParseAsync(body);
  if (!result.success) {
    const error = {
      error: {
        message: 'Validation failed',
        code: 'VALIDATION_ERROR',
        issues: result.error.issues
      }
    } as const;
    throw Object.assign(new Error('Validation failed'), { status: 400, payload: error });
  }
  return result.data;
};

const handleError = (res: Response, error: unknown) => {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
    res.status(404).json({ error: { message: 'Question not found' } });
    return;
  }
  if (error instanceof Error && 'status' in error) {
    const status = Number((error as { status: number }).status) || 500;
    const payload = (error as { payload?: unknown }).payload ?? {
      error: { message: error.message || 'Unexpected error' }
    };
    res.status(status).json(payload);
    return;
  }

  console.error(error);
  res.status(500).json({ error: { message: 'Unexpected error' } });
};

const buildWhere = (query: QuestionQuery): Prisma.QuestionWhereInput => {
  const where: Prisma.QuestionWhereInput = {};
  if (query.tags && query.tags.length > 0) {
    where.tags = {
      hasEvery: query.tags
    };
  }
  if (query.difficulty) {
    where.difficulty = difficultyMap[query.difficulty];
  }
  if (query.category) {
    where.category = query.category;
  }
  if (query.onlyKnown) {
    where.known = true;
  }
  if (query.onlyReview) {
    where.reviewLater = true;
  }
  return where;
};

export const registerQuestionRoutes = (router: Router) => {
  router.get('/questions', async (req: Request, res: Response) => {
    try {
      const params = await querySchema.parseAsync(req.query);
      const where = buildWhere(params);

      const questions = await prisma.question.findMany({
        where,
        select: selectFields,
        skip: params.offset,
        take: params.limit,
        orderBy: params.order === 'createdAt' ? { createdAt: 'desc' } : undefined
      });

      const ordered =
        params.order === 'createdAt' ? questions : orderQuestions(questions as SafeSelectQuestion[], params.order);

      res.json({ data: ordered.map(toApiQuestion), total: ordered.length });
    } catch (error) {
      handleError(res, error);
    }
  });

  router.get('/questions/export', async (_req: Request, res: Response) => {
    try {
      const questions = await prisma.question.findMany({ select: selectFields });
      res.json({ data: questions.map(toApiQuestion) });
    } catch (error) {
      handleError(res, error);
    }
  });

  router.get('/questions/:id', async (req: Request, res: Response) => {
    try {
      const question = await prisma.question.findUnique({
        where: { id: req.params.id },
        select: selectFields
      });

      if (!question) {
        res.status(404).json({ error: { message: 'Question not found' } });
        return;
      }

      res.json({ data: toApiQuestion(question) });
    } catch (error) {
      handleError(res, error);
    }
  });

  router.post('/questions', async (req: Request, res: Response) => {
    try {
      const data = await parseBody(questionInputSchema, req.body);
      const created = await prisma.question.create({
        data: {
          prompt: data.prompt,
          answer: data.answer,
          category: data.category,
          tags: data.tags ?? [],
          difficulty: difficultyMap[data.difficulty],
          known: data.known ?? false,
          reviewLater: data.reviewLater ?? false,
          score: data.score ?? 0
        },
        select: selectFields
      });
      res.status(201).json({ data: toApiQuestion(created) });
    } catch (error) {
      handleError(res, error);
    }
  });

  router.put('/questions/:id', async (req: Request, res: Response) => {
    try {
      const data = await parseBody(questionInputSchema.partial(), req.body);
      const updated = await prisma.question.update({
        where: { id: req.params.id },
        data: {
          ...('prompt' in data ? { prompt: data.prompt } : {}),
          ...('answer' in data ? { answer: data.answer } : {}),
          ...('category' in data ? { category: data.category } : {}),
          ...('tags' in data ? { tags: data.tags } : {}),
          ...('difficulty' in data ? { difficulty: difficultyMap[data.difficulty!] } : {}),
          ...('known' in data ? { known: data.known } : {}),
          ...('reviewLater' in data ? { reviewLater: data.reviewLater } : {}),
          ...('score' in data ? { score: data.score } : {})
        },
        select: selectFields
      });
      res.json({ data: toApiQuestion(updated) });
    } catch (error) {
      handleError(res, error);
    }
  });

  router.delete('/questions/:id', async (req: Request, res: Response) => {
    try {
      await prisma.question.delete({ where: { id: req.params.id } });
      res.status(204).end();
    } catch (error) {
      handleError(res, error);
    }
  });

  router.post('/questions/import', async (req: Request, res: Response) => {
    try {
      const body = await parseBody(z.array(questionInputSchema), req.body);
      const operations = body.map((question) =>
        prisma.question.upsert({
          where: { prompt: question.prompt },
          update: {
            answer: question.answer,
            category: question.category,
            tags: question.tags ?? [],
            difficulty: difficultyMap[question.difficulty],
            known: question.known ?? false,
            reviewLater: question.reviewLater ?? false,
            score: question.score ?? 0
          },
          create: {
            prompt: question.prompt,
            answer: question.answer,
            category: question.category,
            tags: question.tags ?? [],
            difficulty: difficultyMap[question.difficulty],
            known: question.known ?? false,
            reviewLater: question.reviewLater ?? false,
            score: question.score ?? 0
          }
        })
      );

      await prisma.$transaction(operations);
      res.status(201).json({ ok: true });
    } catch (error) {
      handleError(res, error);
    }
  });

  router.post('/questions/:id/mark', async (req: Request, res: Response) => {
    try {
      const data = await parseBody(markSchema, req.body);
      const question = await prisma.question.update({
        where: { id: req.params.id },
        data: {
          ...(typeof data.known === 'boolean' ? { known: data.known } : {}),
          ...(typeof data.reviewLater === 'boolean' ? { reviewLater: data.reviewLater } : {}),
          ...(typeof data.deltaScore === 'number' ? { score: { increment: data.deltaScore } } : {}),
          lastReviewedAt: new Date()
        },
        select: selectFields
      });
      res.json({ data: toApiQuestion(question) });
    } catch (error) {
      handleError(res, error);
    }
  });
};
