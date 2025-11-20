import { startClient } from '@tanstack/start/client';

import { router } from './config';

const dehydratedStateElement = document.getElementById('__REACT_QUERY_DEHYDRATED_STATE__');
const dehydratedState = dehydratedStateElement ? JSON.parse(dehydratedStateElement.innerText) : undefined;

startClient({
  router,
  hydrate: dehydratedState
});
