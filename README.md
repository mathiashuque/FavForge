# FavForge

FavForge is a developer-focused favicon workspace for turning one source image into a polished, framework-ready favicon package. This repository currently contains the first product slice: upload an image, adjust its presentation, and inspect it in useful live previews.

## Current features

- Keyboard-accessible drag-and-drop upload for PNG, JPEG, and SVG files
- Local-only image handling with file validation and safe object URL cleanup
- Live scale, padding, background color, and transparency controls
- Browser tab, search result, and mobile icon previews
- Rounded, circular, and square mobile mask visualization
- Responsive editor layout with accessible form controls

## Planned features

### Phase 1

- Image upload
- Editor
- Live previews

### Phase 2

- Server-side image generation
- Next.js favicon export
- ZIP downloads
- Manifest generation

### Phase 3

- Favicon health score
- Existing-site favicon checker
- Additional framework exports

## Tech stack

- Next.js (App Router)
- React and React Server Components by default
- TypeScript in strict mode
- Tailwind CSS
- ESLint
- npm

## Run locally

You need a recent Node.js release and npm.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

For a production verification:

```bash
npm run lint
npm run build
npm start
```

## Project structure

```text
src/
├── app/                 # App Router entry points and global styles
├── components/
│   ├── editor/          # Shared editor state and controls
│   ├── layout/          # Header and page container
│   ├── previews/        # Reusable live preview components
│   └── upload/          # File selection and drag-and-drop UI
├── lib/
│   └── image/           # Image file validation (processing comes later)
└── types/               # Shared favicon domain types
```

## Status

Phase 1 foundation is implemented. FavForge does not upload files, generate favicon assets, or create downloads yet; all current editing and preview work stays in the browser.
