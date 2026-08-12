import { defineWorkspace } from 'vitest/config';

export default defineWorkspace([
  './vite.config.ts', // Frontend tests
  './server/vitest.config.ts' // Backend tests
]);
