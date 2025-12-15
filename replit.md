# Anki Text Importer

## Overview

A single-page web application that converts formatted text into Anki flashcard decks (.apkg files). The tool provides a streamlined workflow for iPad users and others who want to quickly create Anki decks from structured text input. Users can paste text with question-answer pairs, preview the parsed cards, and download a ready-to-import Anki package.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight client-side routing)
- **State Management**: React Query for server state, React useState for local UI state
- **Styling**: Tailwind CSS with shadcn/ui component library (New York style)
- **Build Tool**: Vite with React plugin

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript (ESM modules)
- **API Pattern**: RESTful endpoints under `/api` prefix
- **File Generation**: Uses `anki-apkg-export` library to create Anki deck packages
- **PDF Parsing**: Optional PDF upload support via `pdf-parse` and `multer`

### Data Flow
1. User inputs text with delimiter-separated question/answer pairs
2. Client-side parsing validates and previews cards in real-time
3. POST to `/api/generate-apkg` with card data
4. Server generates .apkg binary and returns for download

### Card Types Supported
- **Basic**: Traditional front/back flashcards (Question | Answer format)
- **Cloze**: Fill-in-the-blank cards using `{{c1::text}}` syntax
- **KI-Assistent (AI)**: Toggle addon - AI analyzes text and creates appropriate cards

### Export Options
- **APKG**: Direct Anki deck file for import
- **TXT**: Plain text file with formatted cards

### PDF Processing
- **Standard PDFs**: Text extraction via pdf-parse
- **Handwritten/Scanned PDFs**: OCR via GPT-4o Vision API (fallback when text extraction fails)

### Format Check Feature
- **Button**: "Format prüfen" button in TextInputPanel (only visible in Basic mode)
- **Dialog**: `FormatCheckDialog.tsx` shows parsed cards with validation status
  - Valid cards: Green background with checkmark
  - Invalid cards: Red background with inline editing option
  - Animation: Valid cards animate out when confirmed (using framer-motion)
- **Detection**: Identifies wrong separators, missing separators, empty answers
- **On Confirm**: Valid cards update the text input with properly formatted content
- **Implementation**: `client/src/components/FormatCheckDialog.tsx`

### Design Patterns
- Component-based architecture with reusable UI primitives
- Schema validation using Zod on both client and server
- Path aliases (`@/` for client, `@shared/` for shared code)

## External Dependencies

### Database
- **PostgreSQL**: Configured via Drizzle ORM (schema in `shared/schema.ts`)
- **Connection**: Requires `DATABASE_URL` environment variable
- **Current Usage**: User table defined but not actively used for core functionality

### Key Libraries
- **anki-apkg-export**: Generates Anki-compatible .apkg deck files
- **pdf-parse**: Extracts text from uploaded PDF files
- **drizzle-orm**: SQL query builder and schema management
- **zod**: Runtime type validation for API requests

### UI Framework
- **shadcn/ui**: Pre-built accessible components (Radix UI primitives)
- **Tailwind CSS**: Utility-first styling with custom design tokens
- **Lucide React**: Icon library

### Build & Development
- **Vite**: Development server with HMR
- **esbuild**: Production bundling for server
- **tsx**: TypeScript execution for development