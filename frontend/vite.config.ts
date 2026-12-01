import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import checker from 'vite-plugin-checker';

const getBackendTarget = (env: Record<string, string>): string => {
  let target =
    env.VITE_API_BASE_URL ||
    env.VITE_WEB_API_URL ||
    env.VITE_BACKEND_URL ||
    env.PUBLIC_WEB_API_URL ||
    env.WEB_API_URL ||
    env.PUBLIC_BACKEND_URL ||
    process.env.VITE_API_BASE_URL ||
    process.env.VITE_WEB_API_URL ||
    process.env.VITE_BACKEND_URL ||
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
    plugins: [react(), checker({ typescript: true })],
    resolve: {
      tsconfigPaths: true,
    },
    define: {
      'process.env.VITE_BACKEND_URL': JSON.stringify(backendTarget),
      'import.meta.env.VITE_BACKEND_URL': JSON.stringify(backendTarget),
    },
    build: {
      outDir: 'dist',
      chunkSizeWarningLimit: 5000,
      rolldownOptions: {
        checks: {
          bundlerTimings: false,
        },
        output: {},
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
