import dotenv from 'dotenv';

dotenv.config();

import { createApp } from './server.js';

const port = Number.parseInt(process.env.PORT ?? '4000', 10);

const app = createApp();

app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
