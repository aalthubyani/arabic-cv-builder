// Prints the HTML version of the CV to an A4 PDF with headless Chrome.

const puppeteer = require('puppeteer');

async function writePdf(html, file) {
  // Chrome will not start as the root user without --no-sandbox (for example in Docker).
  const runningAsRoot = typeof process.getuid === 'function' && process.getuid() === 0;
  const browser = await puppeteer.launch({ args: runningAsRoot ? ['--no-sandbox'] : [] });
  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'load' });
    await page.pdf({
      path: file,
      format: 'A4',
      printBackground: true,
      margin: { top: '19mm', bottom: '19mm', left: '19mm', right: '19mm' }
    });
  } finally {
    await browser.close();
  }
}

module.exports = { writePdf };
