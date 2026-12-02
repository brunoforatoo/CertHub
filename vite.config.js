import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const projectId = env.VITE_FIREBASE_PROJECT_ID || 'demo-certhub';
  const useEmulators = env.VITE_USE_EMULATORS === 'true' || process.env.VITE_USE_EMULATORS === 'true';

  return {
    plugins: [react()],
    server: {
      // Em desenvolvimento, /api/shared-file aponta para o emulador de Functions.
      proxy: useEmulators
        ? {
            '/api/shared-file': {
              target: 'http://127.0.0.1:5001',
              changeOrigin: true,
              rewrite: (path) => path.replace(/^\/api\/shared-file/, `/${projectId}/us-central1/sharedFile`),
            },
          }
        : undefined,
    },
    build: {
      // O SDK do Firebase fica em um chunk próprio (~180 kB gzip), carregado uma única vez.
      chunkSizeWarningLimit: 700,
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              { name: 'firebase', test: /node_modules[\\/](@firebase|firebase)[\\/]/ },
              { name: 'react', test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/ },
            ],
          },
        },
      },
    },
    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: ['./src/test/setup.js'],
      include: ['src/**/*.test.{js,jsx}', 'functions/src/**/*.test.js'],
    },
  };
});
