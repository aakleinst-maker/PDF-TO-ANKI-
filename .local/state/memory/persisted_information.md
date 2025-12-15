# Anki Text Importer - Session State

## Current Task: Remove AI Features

User requested to remove all AI/KI features so the app doesn't consume credits when others use it.

### Completed Changes:
1. ✅ server/routes.ts - Removed OpenAI imports, OCR function, analyzeTextWithAI function
2. ✅ server/routes.ts - Changed /api/pdf-to-cards to /api/pdf-to-text (just extracts text, no AI)
3. ✅ server/routes.ts - Removed /api/ai-analyze endpoint
4. ✅ CardTypeSelector.tsx - Removed KI-Assistent toggle, simplified to just Basic/Cloze

### Still Needs to be Done:
5. ⏳ Update home.tsx to:
   - Remove AI-related state (aiCards, aiEnabled, isAnalyzing, analyzedText)
   - Remove handleAiAnalyze function
   - Update handlePdfUpload to use new /api/pdf-to-text endpoint (returns only text, not cards)
   - Remove AI-specific props from CardTypeSelector
   - Remove "auto" cardType references
   - Update CardPreviewTable to not show AI cards
   - Remove AI-related imports (Sparkles icon, AIGeneratedCard type)

6. ⏳ Update shared/schema.ts to remove aiAnalyzeRequestSchema, aiAnalyzeResponseSchema, and related types

7. ⏳ Update CardPreviewTable.tsx to remove AI card display logic

8. ⏳ Restart workflow and test

## Key Files to Modify:
- client/src/pages/home.tsx - Main page with all state management
- client/src/components/CardPreviewTable.tsx - Remove aiCards prop handling
- shared/schema.ts - Remove AI schemas

## Important Notes:
- The app should still allow PDF upload, but only extract text (no card generation)
- User formats cards manually as Basic or Cloze
- Export as APKG or TXT still works
- Format check feature still works
