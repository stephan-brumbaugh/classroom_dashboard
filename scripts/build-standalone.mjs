import { build } from 'vite';
import react from '@vitejs/plugin-react';
import { readFile, writeFile, rm, readdir } from 'node:fs/promises';

// Bundle all UI code locally so file:// does not need modules, a server, or a CDN.
await build({
  configFile: false,
  base: './',
  plugins: [react()],
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  build: {
    outDir: '.standalone-build',
    emptyOutDir: true,
    copyPublicDir: false,
    target: 'es2017',
    cssTarget: 'chrome61',
    cssCodeSplit: false,
    lib: { entry: 'src/main.tsx', name: 'ClassroomDashboard', formats: ['iife'], fileName: () => 'dashboard.js' },
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
});
const files = await readdir('.standalone-build');
const js = (await readFile('.standalone-build/dashboard.js', 'utf8')).replace(/<\/script/gi, '<\\/script');
const css = (await Promise.all(files.filter(f => f.endsWith('.css')).map(f => readFile(`.standalone-build/${f}`, 'utf8')))).join('\n');
const html = `<!doctype html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Classroom Dashboard</title><style>${css}</style></head>
<body class="antialiased"><div id="root"></div><script>${js}</script></body></html>\n`;
await writeFile('Classroom_Dashboard.html', html);
await rm('.standalone-build', { recursive: true, force: true });
console.log('Created Classroom_Dashboard.html (self-contained UI)');
