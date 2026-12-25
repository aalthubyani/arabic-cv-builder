// Builds the Word (.docx) version of the CV with right-to-left paragraphs.

const fs = require('fs');
const {
  Document, Packer, Paragraph, TextRun, AlignmentType, BorderStyle, HeadingLevel, LevelFormat
} = require('docx');
const theme = require('./theme');
const { pieces, separator, RLM } = require('./bidi');

const BODY = 22; // 11 pt (Word sizes are in half-points)

// One Word run per piece: Arabic pieces are marked right-to-left, English pieces are not.
function runs(list, { size = BODY, bold = false, color = theme.text } = {}) {
  return list.map((p) => new TextRun({
    text: p.separator ? `${RLM}   ${p.text}   ${RLM}` : p.text,
    ...(p.rtl ? { rightToLeft: true } : {}),
    ...(bold ? { bold: true } : {}),
    size,
    color: p.separator ? theme.muted : color,
    language: { value: 'en-US', bidirectional: 'ar-SA' }
  }));
}

function joined(items, symbol, opts) {
  const list = [];
  items.forEach((item, i) => {
    if (i > 0) list.push(separator(symbol));
    list.push(...(Array.isArray(item) ? item : pieces(item)));
  });
  return runs(list, opts);
}

function para(children, options = {}) {
  return new Paragraph({ bidirectional: true, spacing: { after: 80, line: 300 }, ...options, children });
}

const bullet = (text) => para(runs(pieces(text)), {
  numbering: { reference: 'cv-bullets', level: 0 },
  spacing: { after: 40, line: 300 }
});

const sectionHeading = (title) => para(runs(pieces(title), { size: 26, bold: true, color: theme.primary }), {
  heading: HeadingLevel.HEADING_1,
  spacing: { before: 280, after: 120 },
  keepNext: true,
  border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: theme.rule, space: 4 } }
});

function header(person) {
  const out = [para(runs(pieces(person.name), { size: 40, bold: true, color: theme.primary }), {
    alignment: AlignmentType.CENTER, spacing: { after: 40 }
  })];
  if (person.title) {
    out.push(para(runs(pieces(person.title), { size: 25, color: theme.accent }), {
      alignment: AlignmentType.CENTER, spacing: { after: 60 }
    }));
  }
  const contact = [
    person.location && pieces(person.location),
    person.email && pieces(person.email, { ltr: true }),
    person.phone && pieces(person.phone, { ltr: true }),
    person.website && pieces(person.website, { ltr: true })
  ].filter(Boolean);
  if (contact.length) {
    out.push(para(joined(contact, '|', { size: 19, color: theme.muted }), {
      alignment: AlignmentType.CENTER, spacing: { after: 120 }
    }));
  }
  return out;
}

function section(sec) {
  const out = [sectionHeading(sec.title)];
  if (sec.type === 'entries') {
    for (const item of sec.items) {
      const line = runs(pieces(item.heading), { bold: true });
      if (item.organization) {
        line.push(...runs([separator('—')]), ...runs(pieces(item.organization), { color: theme.accent }));
      }
      out.push(para(line, { spacing: { before: 100, after: 20, line: 300 }, keepNext: true }));
      if (item.period) {
        out.push(para(runs(pieces(item.period), { size: 19, color: theme.muted }), {
          spacing: { after: 60, line: 300 }, keepNext: Boolean(item.points && item.points.length)
        }));
      }
      for (const point of item.points || []) out.push(bullet(point));
    }
  } else if (sec.type === 'list') {
    for (const item of sec.items) out.push(bullet(item));
  } else {
    out.push(para(joined(sec.items, '•')));
  }
  return out;
}

async function writeDocx(cv, file) {
  const children = [...header(cv.person)];
  if (cv.summary) {
    children.push(sectionHeading(cv.summaryTitle || 'الملخص المهني'));
    children.push(para(runs(pieces(cv.summary)), { alignment: AlignmentType.BOTH }));
  }
  for (const sec of cv.sections) children.push(...section(sec));

  const doc = new Document({
    creator: cv.person.name,
    title: `السيرة الذاتية - ${cv.person.name}`,
    styles: {
      default: {
        document: { run: { font: theme.wordFont, size: BODY, color: theme.text } },
        heading1: {
          run: { font: theme.wordFont, size: 26, bold: true, color: theme.primary },
          paragraph: { spacing: { before: 280, after: 120 }, keepNext: true }
        }
      }
    },
    numbering: {
      config: [{
        reference: 'cv-bullets',
        levels: [{
          level: 0,
          format: LevelFormat.BULLET,
          text: '•',
          alignment: AlignmentType.START,
          style: { paragraph: { indent: { start: 360, hanging: 240 } } }
        }]
      }]
    },
    sections: [{
      properties: { page: { margin: { top: 1080, bottom: 1080, left: 1080, right: 1080 } } },
      children
    }]
  });

  fs.writeFileSync(file, await Packer.toBuffer(doc));
}

module.exports = { writeDocx };
