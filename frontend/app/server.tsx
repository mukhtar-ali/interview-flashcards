import { dehydrate } from '@tanstack/react-query';
import { startServer } from '@tanstack/start/server';

import { queryClient, router } from './config';

startServer({
  router,
  createHydrationScript() {
    const dehydrated = dehydrate(queryClient);
    return `<script id="__REACT_QUERY_DEHYDRATED_STATE__" type="application/json">${JSON.stringify(dehydrated)}</script>`;
  }
});
