import { QueryClient } from '@tanstack/react-query';
import { createRouter } from '@tanstack/start/router';

import { routeTree } from './routeTree.gen';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      retry: 1
    }
  }
});

export const router = createRouter({
  routeTree,
  context: {
    queryClient
  }
});

declare module '@tanstack/router' {
  interface Register {
    router: typeof router;
  }
}
