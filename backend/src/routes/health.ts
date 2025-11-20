import type { Router } from 'express';

export const registerHealthRoute = (router: Router) => {
  router.get('/health', (_req, res) => {
    res.json({ ok: true });
  });
};
