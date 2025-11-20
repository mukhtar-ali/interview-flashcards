export type Difficulty = 'easy' | 'medium' | 'hard';

export interface Question {
  id: string;
  prompt: string;
  answer: string;
  category: string;
  tags: string[];
  difficulty: Difficulty;
  score: number;
  known: boolean;
  reviewLater: boolean;
  lastReviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface QuestionFilters {
  tags?: string[];
  difficulty?: Difficulty;
  category?: string;
  onlyKnown?: boolean;
  onlyReview?: boolean;
  order?: 'random' | 'smart' | 'createdAt';
  limit?: number;
  offset?: number;
}

export interface QuestionInput {
  prompt: string;
  answer: string;
  category: string;
  tags: string[];
  difficulty: Difficulty;
  known?: boolean;
  reviewLater?: boolean;
  score?: number;
}

export interface PaginatedQuestions {
  data: Question[];
  total: number;
}
