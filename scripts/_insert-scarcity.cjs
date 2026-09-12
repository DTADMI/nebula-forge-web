// Insert blog post #10 (scarcity) into data.ts
const fs = require('fs');

const frContent = fs.readFileSync('lib/scarcity-blog-fr.md', 'utf8');
const enContent = fs.readFileSync('lib/scarcity-blog-en.md', 'utf8');

function esc(s) {
  return s.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${');
}

const entry = `  {
    id: "mythe-raretescarcity-capitalisme",
    slug: "mythe-raretescarcity-penurie-artificielle-capitalisme",
    title: "Le mythe de la rareté — Comment le capitalisme fabrique la pénurie",
    titleEn: "The Scarcity Myth — How Capitalism Manufactures Shortages",
    date: "2026-09-11",
    category: "Économie politique",
    excerpt: "Y'en a pas assez pour tout le monde est le mensonge le plus rentable du capitalisme. La rareté n'est pas une loi naturelle — c'est fabriqué, entretenu et exploité. Kropotkine, Mullainathan-Shafir, et la tragédie des anticommuns.",
    excerptEn: "There's not enough to go around is capitalism's most profitable lie. Scarcity isn't a natural law — it's manufactured, maintained, and exploited. Kropotkin, Mullainathan-Shafir, and the tragedy of the anticommons.",
    content: \`${esc(frContent)}\`,
    contentEn: \`${esc(enContent)}\`,
  },`;

let data = fs.readFileSync('lib/data.ts', 'utf8');

const marker = '];\r\n\r\nconst BLOG_POSTS_BY_SLUG';
const pos = data.indexOf(marker);
if (pos === -1) {
  const lfMarker = '];\n\nconst BLOG_POSTS_BY_SLUG';
  const lfPos = data.indexOf(lfMarker);
  if (lfPos === -1) { console.error('Marker not found'); process.exit(1); }
  data = data.substring(0, lfPos) + entry + '\n' + data.substring(lfPos);
} else {
  data = data.substring(0, pos) + entry + '\r\n' + data.substring(pos);
}

fs.writeFileSync('lib/data.ts', data, 'utf8');
console.log('Inserted. Size:', data.length, 'chars');