// Builds an HTML version of the CV, used to print the PDF.

const theme = require('./theme');
const { pieces, separator, RLM } = require('./bidi');

const esc = (s) => String(s)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

// English pieces are isolated left to right; separators are anchored right to left.
const render = (list) => list.map((p) => {
  if (p.separator) return `${RLM}<span class="sep">${esc(p.text)}</span>${RLM}`;
  return p.rtl ? esc(p.text) : `<span dir="ltr">${esc(p.text)}</span>`;
}).join('');

const text = (value, opts) => render(pieces(value, opts));

function joined(items, symbol) {
  const list = [];
  items.forEach((item, i) => {
    if (i > 0) list.push(separator(symbol));
    list.push(...(Array.isArray(item) ? item : pieces(item)));
  });
  return render(list);
}

function header(person) {
  const contact = [
    person.location && pieces(person.location),
    person.email && pieces(person.email, { ltr: true }),
    person.phone && pieces(person.phone, { ltr: true }),
    person.website && pieces(person.website, { ltr: true })
  ].filter(Boolean);
  return `
    <header>
      <h1>${text(person.name)}</h1>
      ${person.title ? `<p class="role">${text(person.title)}</p>` : ''}
      ${contact.length ? `<p class="contact">${joined(contact, '|')}</p>` : ''}
    </header>`;
}

function section(sec) {
  let body = '';
  if (sec.type === 'entries') {
    body = sec.items.map((item) => `
      <div class="entry">
        <p class="entry-head"><strong>${text(item.heading)}</strong>${item.organization
          ? `${render([separator('—')])}<span class="org">${text(item.organization)}</span>` : ''}</p>
        ${item.period ? `<p class="period">${text(item.period)}</p>` : ''}
        ${item.points && item.points.length ? `<ul>${item.points.map((p) => `<li>${text(p)}</li>`).join('')}</ul>` : ''}
      </div>`).join('');
  } else if (sec.type === 'list') {
    body = `<ul>${sec.items.map((i) => `<li>${text(i)}</li>`).join('')}</ul>`;
  } else {
    body = `<p class="inline">${joined(sec.items, '•')}</p>`;
  }
  return `<section><h2>${text(sec.title)}</h2>${body}</section>`;
}

function renderHtml(cv) {
  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<title>${esc(cv.person.name)}</title>
<style>
  body { font-family: ${theme.pdfFonts}; color: #${theme.text}; font-size: 11pt; line-height: 1.55; margin: 0; }
  header { text-align: center; margin-bottom: 6mm; }
  h1 { color: #${theme.primary}; font-size: 20pt; margin: 0; }
  .role { color: #${theme.accent}; font-size: 12.5pt; margin: 1mm 0; }
  .contact { color: #${theme.muted}; font-size: 9.5pt; margin: 0; }
  .sep { color: #${theme.muted}; margin: 0 2.5mm; }
  h2 { color: #${theme.primary}; font-size: 13pt; border-bottom: 1px solid #${theme.rule}; padding-bottom: 1mm; margin: 5mm 0 2.5mm; break-after: avoid; }
  p { margin: 0 0 1.5mm; }
  .summary { text-align: justify; }
  .entry { margin-bottom: 3mm; break-inside: avoid; }
  .entry-head { margin: 0; }
  .org { color: #${theme.accent}; }
  .period { color: #${theme.muted}; font-size: 9.5pt; margin: 0 0 1mm; }
  ul { margin: 0; padding-right: 6mm; padding-left: 0; }
  li { margin-bottom: 0.8mm; }
</style>
</head>
<body>
  ${header(cv.person)}
  ${cv.summary ? `<section><h2>${text(cv.summaryTitle || 'الملخص المهني')}</h2><p class="summary">${text(cv.summary)}</p></section>` : ''}
  ${cv.sections.map(section).join('')}
</body>
</html>`;
}

module.exports = { renderHtml };
