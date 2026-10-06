#!/usr/bin/env node
/**
 * Turnout by age, gender and province (Elections Canada open data).
 *
 * NF-DATA-001: a missing figure is an acquisition task. This script fetches the
 * official CSV and prints the 2025 (GE45) turnout table used in the election
 * comparatives, so the numbers are reproducible instead of transcribed.
 *
 * Usage:
 *   node scripts/political-data/turnout-by-age.mjs            # Canada, all years summary
 *   node scripts/political-data/turnout-by-age.mjs --year 2025
 *
 * Source: https://open.canada.ca/data/en/dataset/b545fe25-5cf5-4488-9923-b5c2ebeeb8cc
 * Licence: Open Government Licence - Canada.
 */

const CSV_URL =
  'https://open.canada.ca/data/dataset/b545fe25-5cf5-4488-9923-b5c2ebeeb8cc/resource/73586e35-290d-431c-94ba-5cf8a97c4ae5/download/turnout_by_age_gender_and_province_ge38_ge45.csv';

const yearArgIndex = process.argv.indexOf('--year');
const YEAR = yearArgIndex >= 0 ? String(process.argv[yearArgIndex + 1]) : '2025';

/** Minimal CSV parser (quoted fields, commas). */
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  const clean = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < clean.length; i += 1) {
    const char = clean[i];
    if (quoted) {
      if (char === '"' && clean[i + 1] === '"') {
        field += '"';
        i += 1;
      } else if (char === '"') {
        quoted = false;
      } else {
        field += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === ',') {
      row.push(field);
      field = '';
    } else if (char === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (char !== '\r') {
      field += char;
    }
  }
  if (field || row.length) {
    row.push(field);
    rows.push(row);
  }
  const header = rows.shift();
  return rows.map((values) => Object.fromEntries(header.map((key, index) => [key, values[index] ?? ''])));
}

const response = await fetch(CSV_URL);
if (!response.ok) {
  console.error(`Failed to fetch the CSV: HTTP ${response.status}`);
  process.exit(1);
}
const rows = parseCsv(await response.text()).filter((row) => row.YEAR?.trim() === YEAR);

if (!rows.length) {
  console.error(`No rows for year ${YEAR}.`);
  process.exit(1);
}

const pct = (row) => `${(Number(row.TURNOUT_ELIGIBLE_ELECTOR) * 100).toFixed(1)}%`;
const canada = rows.filter((row) => row.PROVINCE_E === 'Canada');

console.log(`Elections Canada - turnout ${YEAR} (eligibility denominator)`);
console.log('\nCanada, all genders, by age group:');
for (const row of canada) {
  if (row.GENDER_E === 'All genders' && !row.AGE_GROUP_E.startsWith('All ages')) {
    console.log(`  ${row.AGE_GROUP_E.padEnd(20)} ${pct(row)}`);
  }
}

console.log('\nCanada, all ages, by gender:');
for (const row of canada) {
  if (row.AGE_GROUP_E === 'All ages') {
    console.log(`  ${row.GENDER_E.padEnd(14)} ${pct(row)}`);
  }
}

console.log('\nProvinces, all ages, all genders:');
for (const row of rows) {
  if (row.AGE_GROUP_E === 'All ages' && row.GENDER_E === 'All genders') {
    console.log(`  ${row.PROVINCE_E.padEnd(30)} ${pct(row)}`);
  }
}
