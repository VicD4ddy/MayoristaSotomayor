import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return;
          if (id.includes('/react/') || id.includes('/react-dom/') || id.includes('/scheduler/')) {
            return 'vendor-react';
          }
          if (id.includes('@supabase/')) {
            return 'vendor-supabase';
          }
          if (id.includes('@tanstack/react-virtual') || id.includes('@tanstack/virtual-core')) {
            return 'vendor-virtual';
          }
          if (id.includes('lucide-react') || id.includes('react-useanimations') || id.includes('lottie-web')) {
            return 'vendor-icons';
          }
        },
      },
    },
  },
  server: {
    port: 5173,
    host: true,
  },
});
