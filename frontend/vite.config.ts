import { TanStackStart } from '@tanstack/start/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import tsconfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
  plugins: [react(), tsconfigPaths(), TanStackStart()],
  server: {
    port: 3000
  }
});
