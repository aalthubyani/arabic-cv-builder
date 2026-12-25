// Keeps mixed Arabic and English text in the right order.
//
// Text is split into pieces: English words (with their digits) are left-to-right
// pieces, everything else is right-to-left. Invisible direction marks anchor each
// piece, so an English phrase or a phone number never swaps places with the
// Arabic around it, in Word or in the browser.

const LRM = '\u200E'; // left-to-right mark
const RLM = '\u200F'; // right-to-left mark

const RTL_LETTER = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFC]/;
const LATIN_LETTER = /[A-Za-z\u00C0-\u024F]/;
// An English word or phrase: starts with a letter, may hold digits and the joiners
// space . _ @ / : + # & ' - and ends on a letter, a digit, + or # (so "C++" stays whole).
const LATIN_RUN = /[A-Za-z\u00C0-\u024F](?:[A-Za-z\u00C0-\u024F0-9 ._@/:+#&'-]*[A-Za-z\u00C0-\u024F0-9+#])?/g;

// Returns [{ text, rtl }]. Pass { ltr: true } for emails, phone numbers and links.
function pieces(value, { ltr = false } = {}) {
  const text = String(value);
  if (ltr || (!RTL_LETTER.test(text) && LATIN_LETTER.test(text))) {
    return [{ text: LRM + text + LRM, rtl: false }];
  }
  const out = [];
  let last = 0;
  for (const match of text.matchAll(LATIN_RUN)) {
    if (match.index > last) out.push({ text: text.slice(last, match.index), rtl: true });
    out.push({ text: match[0] + LRM, rtl: false });
    last = match.index + match[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last), rtl: true });
  return out;
}

// A separator such as | or • that always sits between pieces, right to left.
const separator = (symbol) => ({ text: symbol, rtl: true, separator: true });

module.exports = { pieces, separator, LRM, RLM };
