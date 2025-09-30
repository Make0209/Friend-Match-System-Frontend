import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { resolve } from 'path';

export default defineConfig({
    plugins: [vue()],
    resolve: {
        alias: {
            '@': resolve(__dirname, 'src')
        }
    },
    build: {
        cssCodeSplit: false, // 关键：禁用 CSS 代码分割
        rollupOptions: {
            output: {
                manualChunks: {
                    'vant-base': ['vant'],
                }
            }
        }
    }
});