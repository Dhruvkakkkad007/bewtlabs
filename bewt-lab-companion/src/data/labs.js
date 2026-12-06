import { parseLab } from '../lib/parseLab.js';

// Vite imports each guide as a string at build time; no server or runtime file access is needed.
const markdownFiles = import.meta.glob('../content/labs/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});

export const labs = Object.entries(markdownFiles)
  .map(([path, markdown]) => parseLab(path.split('/').at(-1).replace(/\.md$/, ''), markdown))
  .sort((a, b) => a.number - b.number);

export const findLab = (labId) => labs.find((lab) => lab.id === labId);

export const allConcepts = labs.flatMap((lab) =>
  lab.concepts.map((concept) => ({ ...concept, labId: lab.id, labNumber: lab.number, labTitle: lab.title })),
);
