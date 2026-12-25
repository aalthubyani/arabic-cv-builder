// Checks the CV data file and explains any problem in plain words.

const SECTION_TYPES = ['entries', 'list', 'inline'];

function validate(cv) {
  if (!cv.person || !cv.person.name) throw new Error('The data needs "person.name".');
  if (!Array.isArray(cv.sections)) throw new Error('The data needs a "sections" list.');
  cv.sections.forEach((section, i) => {
    const where = `Section ${i + 1}`;
    if (!section.title) throw new Error(`${where} is missing "title".`);
    if (!SECTION_TYPES.includes(section.type)) {
      throw new Error(`${where} ("${section.title}"): unknown type "${section.type}". Use one of: ${SECTION_TYPES.join(', ')}.`);
    }
    if (!Array.isArray(section.items)) throw new Error(`${where} ("${section.title}") needs an "items" list.`);
    if (section.type === 'entries') {
      section.items.forEach((item, j) => {
        if (!item.heading) throw new Error(`${where} ("${section.title}"), item ${j + 1} is missing "heading".`);
      });
    }
  });
  return cv;
}

module.exports = { validate };
