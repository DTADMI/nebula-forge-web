#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";

const dataPath = path.resolve("lib/data.ts");
const source = fs.readFileSync(dataPath, "utf8");
const start = source.indexOf("const BLOG_POSTS: BlogPost[] = [");
const end = source.indexOf("const BLOG_POSTS_BY_SLUG", start);

if (start < 0 || end < 0) {
  console.error("Blog content guard: BLOG_POSTS range was not found.");
  process.exit(1);
}

function collectObjects(input) {
  const objects = [];
  let depth = 0;
  let objectStart = -1;
  let inTemplate = false;
  let inString = false;
  let escaped = false;

  for (let i = start; i < end; i += 1) {
    const char = input[i];
    if (inTemplate) {
      if (escaped) escaped = false;
      else if (char === "\\") escaped = true;
      else if (char === "`") inTemplate = false;
      continue;
    }
    if (inString) {
      if (escaped) escaped = false;
      else if (char === "\\") escaped = true;
      else if (char === inString) inString = false;
      continue;
    }
    if (char === "`" ) {
      inTemplate = true;
      continue;
    }
    if (char === "\"" || char === "'") {
      inString = char;
      continue;
    }
    if (char === "{") {
      if (depth === 0) objectStart = i;
      depth += 1;
    } else if (char === "}") {
      depth -= 1;
      if (depth === 0 && objectStart >= 0) {
        objects.push(input.slice(objectStart, i + 1));
        objectStart = -1;
      }
    }
  }
  return objects;
}

function readProperty(object, property) {
  const marker = `${property}:`;
  const markerIndex = object.indexOf(marker);
  if (markerIndex < 0) return "";
  const templateStart = object.indexOf("`", markerIndex + marker.length);
  if (templateStart < 0) return "";
  let escaped = false;
  for (let i = templateStart + 1; i < object.length; i += 1) {
    const char = object[i];
    if (escaped) escaped = false;
    else if (char === "\\") escaped = true;
    else if (char === "`") return object.slice(templateStart + 1, i);
  }
  return "";
}

function readQuotedProperty(object, property) {
  const match = object.match(new RegExp(`${property}:\\s*["']([^"']*)["']`));
  return match?.[1] ?? "";
}

function wordCount(text) {
  return text.trim().split(/\s+/u).filter(Boolean).length;
}

function hasTable(text) {
  return /^\s*\|.+\|\s*\n\s*\|\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|\s*$/mu.test(text);
}

function hasHeading(text) {
  return /^#{2,3}\s+\S/mu.test(text);
}

function headingCount(text) {
  return [...text.matchAll(/^#{2,3}\s+.+$/gmu)].length;
}

function topLevelHeadingCount(text) {
  return [...text.matchAll(/^##\s+.+$/gmu)].length;
}

function sourceFooter(text) {
  const match = text.match(/\*\*Sources\*\*\s*:?\s*([\s\S]*)$/iu);
  return match?.[1]?.trim() ?? "";
}

const failures = [];
const formats = new Map();
const objects = collectObjects(source);

for (const [index, object] of objects.entries()) {
  const id = readQuotedProperty(object, "id") || `entry-${index + 1}`;
  const slug = readQuotedProperty(object, "slug");
  const title = readQuotedProperty(object, "title");
  const content = readProperty(object, "content");
  const contentEn = readProperty(object, "contentEn");
  const words = wordCount(content);
  const headings = headingCount(content);
  const comparison = /\b(?:comparaison?|élections?|elections?|partis?|programmes?|platforms?)\b/mu.test(`${slug} ${title}`.toLowerCase());
  const simulator = /simulateur|simulator/mu.test(`${slug} ${title}`.toLowerCase());
  const format = simulator ? "simulator" : comparison && hasTable(content) ? "comparison" : words >= 1800 || headings >= 6 ? "long-form" : headings >= 2 ? "structured" : "brief";
  formats.set(format, (formats.get(format) ?? 0) + 1);

  if (!content.trim()) failures.push(`${id}: missing French content`);
  if (!contentEn.trim()) failures.push(`${id}: missing English content`);
  if (!/\*\*Sources\*\*/iu.test(content)) failures.push(`${id}: missing French Sources footer`);
  if (!/\*\*Sources\*\*/iu.test(contentEn)) failures.push(`${id}: missing English Sources footer`);
  if (sourceFooter(content).length < 40) failures.push(`${id}: French Sources footer is too short to identify evidence`);
  if (sourceFooter(contentEn).length < 40) failures.push(`${id}: English Sources footer is too short to identify evidence`);
  if (Math.abs(topLevelHeadingCount(content) - topLevelHeadingCount(contentEn)) > 3) failures.push(`${id}: French and English top-level heading structures have drifted`);
  if ((words >= 1200 || headings >= 3) && !hasHeading(content)) failures.push(`${id}: structured or long content needs Markdown headings`);
  if (comparison && !hasTable(content) && !/^(?:-|\*)\s+.+$/mu.test(content)) failures.push(`${id}: comparison content needs a table or a structured list`);
  if (/!\[[^\]]*\]\([^)]*\)/u.test(content) && /!\[\]\(/u.test(content)) failures.push(`${id}: every image needs non-empty alt text`);
  if (/^\s*\|/mu.test(content) && !hasTable(content)) failures.push(`${id}: table-like content has no valid Markdown header separator`);
}

console.log(`Blog content guard: ${objects.length} entries checked.`);
console.log(`Format routing: ${[...formats.entries()].map(([format, count]) => `${format}=${count}`).join(", ")}`);
if (failures.length > 0) {
  console.error(`Blog content guard failed with ${failures.length} issue(s):`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}
console.log("Blog content guard passed.");
