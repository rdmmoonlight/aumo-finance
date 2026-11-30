import tsconfigPaths from 'vite-tsconfig-paths';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import checker from 'vite-plugin-checker';

const getBackendTarget = (env: Record<string, string>): string => {
  let target =
    env.PUBLIC_WEB_API_URL ||
    env.WEB_API_URL ||
    env.PUBLIC_BACKEND_URL ||
    process.env.PUBLIC_WEB_API_URL ||
    process.env.WEB_API_URL ||
    process.env.PUBLIC_BACKEND_URL ||
    'http://localhost:5000';

  target = target.replace(/\/+$/, '');

  if (!target.includes('localhost') && target.startsWith('http://')) {
    target = target.replace('http://', 'https://');
  }

  return target;
};

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const backendTarget = getBackendTarget(env);

  return {
    base: './',
    plugins: [tsconfigPaths(), react(), checker({ typescript: true })],
    define: {
      'process.env.PUBLIC_BACKEND_URL': JSON.stringify(backendTarget),
      'import.meta.env.PUBLIC_BACKEND_URL': JSON.stringify(backendTarget),
    },
    build: {
      outDir: 'dist',
      chunkSizeWarningLimit: 1000,
      rolldownOptions: {
        checks: {
          bundlerTimings: false,
        },
        output: {
          strictExecutionOrder: true,
          codeSplitting: {
            groups: [
              {
                name: 'react-vendor',
                test: /node_modules[\\/](react|react-dom|react-router|@reduxjs|react-redux)/,
                priority: 20,
              },
              {
                name: 'vendor',
                test: /node_modules/,
                minSize: 50000,
                maxSize: 350000,
                priority: 10,
              },
            ],
          },
        },
      },
    },
    server: {
      port: 5173,
      strictPort: true,
      proxy: {
        '/api': {
          target: backendTarget,
          changeOrigin: true,
          secure: false,
        },
      },
    },
  };
});
