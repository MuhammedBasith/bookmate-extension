import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';
import { copyFileSync, mkdirSync, existsSync, readdirSync } from 'fs';

// Custom plugin to copy extension files after build
function copyExtensionFiles() {
  return {
    name: 'copy-extension-files',
    closeBundle() {
      const outDir = resolve(__dirname, 'dist');

      // Copy manifest.json
      copyFileSync(
        resolve(__dirname, 'src/manifest.json'),
        resolve(outDir, 'manifest.json')
      );

      // Copy icons
      const srcIconsDir = resolve(__dirname, 'public/icons');
      const destIconsDir = resolve(outDir, 'icons');

      if (!existsSync(destIconsDir)) {
        mkdirSync(destIconsDir, { recursive: true });
      }

      if (existsSync(srcIconsDir)) {
        const iconFiles = readdirSync(srcIconsDir);
        iconFiles.forEach((file) => {
          if (file.endsWith('.png')) {
            copyFileSync(
              resolve(srcIconsDir, file),
              resolve(destIconsDir, file)
            );
          }
        });
      }

      console.log('Extension files copied to dist/');
    },
  };
}

export default defineConfig({
  plugins: [react(), copyExtensionFiles()],

  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
      '@shared': resolve(__dirname, 'src/shared'),
      '@popup': resolve(__dirname, 'src/popup'),
      '@background': resolve(__dirname, 'src/background'),
      '@store': resolve(__dirname, 'src/store'),
    },
  },

  base: './',

  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: process.env.NODE_ENV === 'development',
    rollupOptions: {
      input: {
        popup: resolve(__dirname, 'src/popup/index.html'),
        background: resolve(__dirname, 'src/background/index.ts'),
      },
      output: {
        entryFileNames: (chunkInfo) => {
          if (chunkInfo.name === 'background') {
            return 'background.js';
          }
          return 'assets/[name]-[hash].js';
        },
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash][extname]',
      },
    },
  },
});
