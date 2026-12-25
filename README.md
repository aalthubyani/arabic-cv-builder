# Arabic CV Builder

A Node.js tool that builds an Arabic (right-to-left) CV as a **Word file** and a **PDF** from one JSON data file. Edit the text in one place and both versions update together.

![Preview of the generated CV](docs/preview.png)

## Features

- Proper right-to-left layout in both Word and PDF
- Mixed Arabic and English text kept in the right order: emails, phone numbers, links and terms such as "(Pharm.D)" or "Microsoft Excel" never get scrambled
- Real Word bullet lists and headings, so the `.docx` is easy to keep editing
- A4 PDF printed with headless Chrome
- Clear error messages when the data file is missing something

## How to run

Requires [Node.js](https://nodejs.org) 22.12 or newer.

```bash
npm install
npm run build
```

The files are written to `output/` (`sample-cv.docx` and `sample-cv.pdf`).

- Use your own data file: `node build.js path/to/my-cv.json`
- Word file only (no Chrome needed): `npm run build:word`

`npm install` also downloads a headless Chrome for the PDF step (about 150–200 MB).

## Data format

```json
{
  "fileName": "sample-cv",
  "person": {
    "name": "...", "title": "...", "location": "...",
    "email": "...", "phone": "...", "website": "..."
  },
  "summaryTitle": "الملخص المهني",
  "summary": "...",
  "sections": [
    { "type": "entries", "title": "الخبرات العملية", "items": [
      { "heading": "...", "organization": "...", "period": "...", "points": ["..."] }
    ] },
    { "type": "list", "title": "الشهادات والدورات", "items": ["..."] },
    { "type": "inline", "title": "المهارات", "items": ["...", "..."] }
  ]
}
```

| Section type | Shows | Good for |
|---|---|---|
| `entries` | Heading, organization, period and bullet points | Experience, education |
| `list` | A bullet list | Certificates, courses |
| `inline` | Items on one line separated by dots | Skills, languages |

Only `person.name` and the `sections` list are required. See [`data/sample-cv.json`](data/sample-cv.json) for a complete example.

## Project structure

```
build.js            command-line entry point
lib/validate.js     checks the data file
lib/bidi.js         keeps mixed Arabic/English text in order
lib/docx.js         Word output (docx library)
lib/html.js         HTML layout used for the PDF
lib/pdf.js          PDF printing (Puppeteer)
lib/theme.js        colours and fonts
data/               sample data
examples/           sample output
```

All names and contact details in the sample are fictional.
