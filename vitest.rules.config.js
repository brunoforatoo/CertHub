import { defineConfig } from 'vitest/config';

// Testes das regras de segurança. Executar via `npm run test:rules` (sobe os emuladores).
export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/rules/**/*.test.js'],
    testTimeout: 20000,
    fileParallelism: false,
  },
});
