#!/usr/bin/env node
// Builds an Arabic CV as Word and PDF from one JSON data file.
// Usage: node build.js [path/to/cv.json] [--no-pdf]

const fs = require('fs');
const path = require('path');
const { validate } = require('./lib/validate');
const { writeDocx } = require('./lib/docx');
const { renderHtml } = require('./lib/html');

async function main() {
  const args = process.argv.slice(2);
  const input = args.find((a) => !a.startsWith('--')) || path.join(__dirname, 'data', 'sample-cv.json');
  const cv = validate(JSON.parse(fs.readFileSync(input, 'utf8')));

  const outDir = path.join(__dirname, 'output');
  fs.mkdirSync(outDir, { recursive: true });
  const base = path.join(outDir, cv.fileName || 'cv');

  await writeDocx(cv, `${base}.docx`);
  console.log(`Word: ${path.relative(process.cwd(), `${base}.docx`)}`);

  if (args.includes('--no-pdf')) return;
  try {
    const { writePdf } = require('./lib/pdf');
    await writePdf(renderHtml(cv), `${base}.pdf`);
    console.log(`PDF:  ${path.relative(process.cwd(), `${base}.pdf`)}`);
  } catch (err) {
    console.error(`PDF skipped: ${err.message}`);
    console.error('To build only the Word file, run: node build.js --no-pdf');
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(`Error: ${err.message}`);
  process.exit(1);
});
