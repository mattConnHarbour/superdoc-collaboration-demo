# SuperDoc Collaboration Demo

A real-time collaborative document editing demo showcasing SuperDoc with Y.js and multiple storage backends.

## Features

- Real-time collaborative DOCX editing
- Multiple users with presence awareness
- Choice of editor implementations (SuperDoc or Super-Editor)
- Flexible storage options (PostgreSQL, Tiptap Cloud, or disk)
- Automatic DOCX conversion and storage

## Quick Start

1. Install dependencies:
   In server and client:
   ```bash
   npm install
   ```

2. Configure environment:
Copy and modify the .env examples.

3. Run the demo:
   In server and client:
   ```bash
   npm run dev
   ```

## Editor Options

Toggle between editors in `client/src/DocumentEditor.vue` via code commenting:
- **SuperDoc** (default): Full-featured editor with built-in collaboration
- **Super-Editor**: Lower-level editor with custom Y.js integration

## Storage Backends

Set `STORAGE_TYPE` in `.env`:
- `postgres`: PostgreSQL with DOCX conversion
- `tiptap-cloud`: Tiptap's hosted collaboration
- `disk`: Local file storage