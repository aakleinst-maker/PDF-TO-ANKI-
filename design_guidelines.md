# Design Guidelines: Anki Text Importer

## Design Approach
**Design System:** Modern productivity tool aesthetic inspired by Linear, Notion, and Stripe - clean, functional, with purposeful visual hierarchy. Focus on clarity and workflow efficiency over decorative elements.

## Core Design Principles
1. **Workflow-First:** Guide users through Input → Preview → Download seamlessly
2. **Clear Hierarchy:** Distinguish between primary actions (convert, download) and secondary controls (format selection)
3. **Immediate Feedback:** Show live previews and validation states instantly
4. **Minimal Friction:** Single-page tool with all controls accessible without scrolling

---

## Typography System

**Font Stack:**
- Primary: Inter or IBM Plex Sans (Google Fonts)
- Monospace: JetBrains Mono or Fira Code (for format examples)

**Hierarchy:**
- Page Title: text-3xl font-bold
- Section Headers: text-xl font-semibold
- Labels: text-sm font-medium uppercase tracking-wide
- Body/Input: text-base
- Helper Text: text-sm
- Code/Examples: text-sm font-mono

---

## Layout System

**Spacing Primitives:** Use Tailwind units of 2, 4, 8, 12, 16, 24
- Common padding: p-8, p-12
- Section gaps: gap-8, gap-12
- Component spacing: space-y-4, space-y-6
- Tight spacing: space-y-2 (form labels)

**Container Strategy:**
- Max width: max-w-6xl centered
- Main content: Two-column split on desktop (lg:grid-cols-2), single column mobile
- Left: Input controls | Right: Live preview
- Full-width footer for download action

---

## Component Library

### Primary Layout
- **Header:** Simple centered or left-aligned with app name, optional tagline
- **Main Workspace:** Grid layout with input panel and preview panel
- **Sticky Footer:** Contains primary "Download .apkg" button (always visible)

### Input Panel Components

**Tab Switcher:**
- Two tabs: "Paste Text" and "Upload PDF"
- Segmented control design with clear active state
- Equal width segments, rounded corners

**Textarea (Text Mode):**
- Large: min-h-96
- Monospace font
- Border with subtle focus ring
- Placeholder with format example
- Character/line count indicator (bottom-right corner)

**File Upload (PDF Mode):**
- Drag-and-drop zone: border-2 border-dashed with hover state
- Center-aligned icon, instruction text, and browse button
- Show uploaded file name with remove option
- Progress indicator during OCR processing

**Format Selector:**
- Label: "Separator Character"
- Dropdown/select with icons showing each separator visually
- Options: Pipe (|), Tab (→), Semicolon (;), Comma (,), Colon (:)

**Helper Elements:**
- Expandable "Format Examples" section (accordion)
- Shows 3-4 sample lines in monospace
- Link to detailed format documentation

### Preview Panel Components

**Preview Table:**
- Two-column table: "Question" | "Answer"
- Alternating row styling for readability
- Fixed header that scrolls with content
- Empty state: Illustration + "Enter text to see preview"
- Card counter: "X cards recognized" above table

**Status Indicators:**
- Success: Green checkmark + "X cards ready"
- Warning: Yellow icon + "Some lines couldn't be parsed"
- Error: Red icon + specific error message
- Processing (PDF): Animated spinner + "Extracting text from PDF..."

### Action Buttons

**Primary (Download):**
- Large, prominent button in sticky footer
- Full width on mobile, max-w-md centered on desktop
- Disabled state when no cards recognized
- Icon: download arrow

**Secondary:**
- "Clear All" - text button with icon
- "Try Example" - loads sample data
- "Copy to Clipboard" (from preview)

---

## Interactions & States

**Input Validation:**
- Real-time parsing as user types (debounced)
- Highlight invalid lines in textarea with subtle background
- Show error tooltip on hover

**Loading States:**
- PDF processing: Full-screen overlay with progress
- Skeleton loaders for preview table during parsing
- Disabled state for all controls during processing

**Empty States:**
- Preview panel: Centered illustration (upload icon or flashcard graphic)
- Text: "Your flashcards will appear here"
- CTA: "Start by pasting text or uploading a PDF"

---

## Accessibility & Polish

- Focus indicators on all interactive elements
- Keyboard shortcuts: Cmd/Ctrl+Enter to download
- ARIA labels for icon-only buttons
- Sufficient contrast for all text
- Error messages programmatically linked to inputs
- Success feedback after download (toast notification)

---

## Images

**No hero image needed** - This is a utility tool, not a marketing page. 

**Optional micro-illustrations:**
- Empty state graphic in preview panel (simple line art of flashcards or document)
- Icon set for file types and separators (can use Heroicons)
- Success state: checkmark animation after download

---

## Responsive Behavior

**Desktop (lg:):**
- Two-column grid: Input (40%) | Preview (60%)
- Sticky footer with centered download button

**Tablet (md:):**
- Stack vertically: Input → Preview
- Download button remains sticky

**Mobile:**
- Single column, full width
- Collapsible preview (accordion, default closed)
- Download button fixed at bottom (z-index layered)