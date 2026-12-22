import { defineConfig } from 'vite';
import path from 'node:path';
import { pruneData } from './scripts/published-data.mjs';

// The published site carries only the releases the interface reaches (decision 166): Vite copies all of public/data into dist,
// then this prunes the copy. public/data keeps every release for the local tests.
const publishedData = () => {
  let outDir;
  return {
    name: 'published-data', apply: 'build',
    configResolved(c) { outDir = path.resolve(c.root, c.build.outDir); },
    closeBundle() {
      const { removed, kept } = pruneData(path.join(outDir, 'data'));
      console.log(`published data: kept ${kept.join(', ')}; removed ${removed.length} other release folders and files`);
    },
  };
};

// Relative base so the same build works under github.io/<repo>/ and on a custom domain.
// Each publish asks for the data files under a new query, so a browser never reuses a copy or a forward it
// remembered from an earlier publish (decision 181: phones kept a forward to the old address).
export default defineConfig({
  base: './',
  define: { __BUILD_ID__: JSON.stringify(Date.now().toString(36)) },
  worker: { format: 'es' },
  plugins: [publishedData()],
  build: {
    outDir: 'dist',
    rollupOptions: { input: { main: 'index.html', methods: 'methods.html' } },   // changes.html and about.html are static forwards in public/
  },
});
