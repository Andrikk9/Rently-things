import { resolve } from 'path';
import { defineConfig } from 'vite';

export default defineConfig({
	build: {
		rollupOptions: {
			input: {
				main: resolve(__dirname, 'index.html'),
				catalog: resolve(__dirname, 'catalog.html'),
				prototype: resolve(__dirname, 'prototype.html'),
			},
		},
	},
});
