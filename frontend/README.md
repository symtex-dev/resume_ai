# Frontend

Frontend application for resume_ai.

The upload button opens a file picker and displays the selected file's name and details.
The upload area is centered until a file is selected, then moves beside the document preview.
Only Word documents in DOCX format are accepted and previewed. Save older `.doc` files as `.docx` first.
Files are not sent to a server.
DOCX pages retain their document dimensions, with a light border per page and normal browser-page scrolling.

## Structure

- `src/` — application source code
- `public/` — static assets
- `tests/` — unit and component tests

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Docker

```bash
docker build -t resume-ai-frontend .
```
