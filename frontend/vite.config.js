import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    // for local `npm run dev` only — proxies API calls to a locally
    // running backend on port 8000 so you don't hit CORS issues.
    proxy: {
      '/api': 'http://localhost:8000'
    }
  }
});
