// Insert blog post #9 (piliers-irrationalite) into data.ts
const fs = require('fs');

const frContent = fs.readFileSync('lib/piliers-blog-fr.md', 'utf8');
const enContent = fs.readFileSync('lib/piliers-blog-en.md', 'utf8');

function esc(s) {
  return s.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${');
}

const entry = `  {
    id: "piliers-irrationalite",
    slug: "piliers-irrationalite-humaine-magie-dualisme-simplification",
    title: "Les trois piliers de l'irrationalité humaine",
    titleEn: "The Three Pillars of Human Irrationality",
    date: "2026-09-10",
    category: "Philosophie politique",
    excerpt: "Magie, dualisme, simplification : pourquoi notre cerveau est câblé pour l'irrationalité — et comment le capitalisme exploite ces trois piliers 24h/24.",
    excerptEn: "Magic, dualism, simplification: why our brains are wired for irrationality — and how capitalism exploits all three pillars around the clock.",
    content: \`${esc(frContent)}\`,
    contentEn: \`${esc(enContent)}\`,
  },`;

let data = fs.readFileSync('lib/data.ts', 'utf8');

const marker = '];\r\n\r\nconst BLOG_POSTS_BY_SLUG';
const pos = data.indexOf(marker);
if (pos === -1) {
  // Try LF variant
  const lfMarker = '];\n\nconst BLOG_POSTS_BY_SLUG';
  const lfPos = data.indexOf(lfMarker);
  if (lfPos === -1) { console.error('Marker not found'); process.exit(1); }
  data = data.substring(0, lfPos) + entry + '\n' + data.substring(lfPos);
} else {
  data = data.substring(0, pos) + entry + '\r\n' + data.substring(pos);
}

fs.writeFileSync('lib/data.ts', data, 'utf8');
console.log('Inserted. Size:', data.length, 'chars');