import { defineConfig } from '@playwright/test';
export default defineConfig({ testDir: '.', use: { channel: 'chrome', baseURL: process.env.QA_URL ?? 'http://localhost:8765/' } });
