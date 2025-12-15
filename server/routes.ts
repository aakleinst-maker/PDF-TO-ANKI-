import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import multer from "multer";
import { generateApkgRequestSchema, exportTxtRequestSchema } from "@shared/schema";
import { fromZodError } from "zod-validation-error";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "application/pdf") {
      cb(null, true);
    } else {
      cb(new Error("Only PDF files are allowed"));
    }
  },
});

async function extractTextFromPDF(buffer: Buffer): Promise<string> {
  const pdfjsLib = await import("pdfjs-dist/legacy/build/pdf.mjs");

  const uint8Array = new Uint8Array(buffer);
  const pdf = await pdfjsLib.getDocument({ data: uint8Array }).promise;

  let fullText = "";
  let needsOCR = false;

  // First pass: Try standard text extraction
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();
    const pageText = textContent.items
      .map((item: any) => item.str)
      .join(" ");

    if (pageText.trim().length === 0) {
      needsOCR = true;
    }

    fullText += pageText + "\n";
  }

  fullText = fullText.replace(/-- \d+ of \d+ --/g, "").trim();

  // If text is very short or empty, try OCR
  if (fullText.length < 50 || needsOCR) {
    console.log("Text content sparse or empty, attempting OCR...");
    try {
      const { createWorker } = await import("tesseract.js");
      const { createCanvas } = await import("canvas");

      const worker = await createWorker("eng+deu"); // Load English and German

      fullText = ""; // Reset for OCR result

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 2.0 }); // Higher scale for better OCR

        const canvas = createCanvas(viewport.width, viewport.height);
        const context = canvas.getContext("2d");

        await page.render({
          canvasContext: context as any, // Cast to any because node-canvas types mismatch slightly with pdfjs
          viewport: viewport,
        }).promise;

        const imageBuffer = canvas.toBuffer("image/png");
        const { data: { text } } = await worker.recognize(imageBuffer);

        fullText += text + "\n";
        console.log(`OCR processed page ${i}`);
      }

      await worker.terminate();
    } catch (e) {
      console.error("OCR Failed:", e);
      // Fallback to whatever we had (which might be empty, but we tried)
    }
  }

  return fullText.trim();
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.post("/api/generate-apkg", async (req, res) => {
    console.log("Received request to generate APKG");
    try {
      const parseResult = generateApkgRequestSchema.safeParse(req.body);
      if (!parseResult.success) {
        console.error("Schema validation failed:", parseResult.error);
        const error = fromZodError(parseResult.error);
        return res.status(400).json({ error: error.message });
      }

      const { deckName, cardType, cards, originalTexts } = parseResult.data;
      console.log(`Generating deck '${deckName}' with ${cards.length} cards (type: ${cardType})`);

      let AnkiExport;
      try {
        const ankiModule = await import("anki-apkg-export");
        AnkiExport = (ankiModule as any).default;
        console.log("Successfully imported anki-apkg-export");
      } catch (importError: any) {
        console.error("Failed to import anki-apkg-export:", importError);
        return res.status(500).json({
          error: `Server Configuration Error: Failed to load export library. Details: ${importError.message}`
        });
      }

      const apkg = new AnkiExport(deckName);

      if (cardType === "cloze") {
        for (let i = 0; i < cards.length; i++) {
          const originalText = originalTexts?.[i] || cards[i].question;
          apkg.addCard(originalText, "", { tags: ["cloze"] });
        }
      } else {
        for (const card of cards) {
          apkg.addCard(card.question, card.answer);
        }
      }

      console.log("Cards added to deck, saving...");
      const zipBuffer = await apkg.save();
      console.log(`APKG generated successfully, size: ${zipBuffer.length} bytes`);

      const safeFileName = deckName.replace(/[^a-zA-Z0-9-_]/g, "_");

      res.setHeader("Content-Type", "application/octet-stream");
      res.setHeader("Content-Disposition", `attachment; filename="${safeFileName}.apkg"`);
      res.send(Buffer.from(zipBuffer));
    } catch (error: any) {
      console.error("Critical error generating APKG:", error);
      // Send the specific error message to the client
      res.status(500).json({
        error: `Export Failed: ${error.message || "Unknown error"}`
      });
    }
  });

  app.post("/api/pdf-to-text", upload.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No PDF file provided" });
      }

      console.log("PDF received, extracting text...");
      let extractedText = "";

      try {
        extractedText = await extractTextFromPDF(req.file.buffer);
      } catch (pdfError) {
        console.error("pdf-parse failed:", pdfError);
        return res.status(400).json({ error: "Text konnte nicht aus PDF extrahiert werden." });
      }

      if (!extractedText.trim()) {
        return res.status(400).json({ error: "Kein Text im PDF gefunden. Handgeschriebene PDFs werden nicht unterstützt." });
      }

      console.log(`Extracted ${extractedText.length} characters from PDF`);

      res.json({
        text: extractedText.trim(),
        totalCharacters: extractedText.length
      });
    } catch (error) {
      console.error("Error processing PDF:", error);
      res.status(500).json({ error: "PDF konnte nicht verarbeitet werden" });
    }
  });

  app.post("/api/export-txt", async (req, res) => {
    try {
      const parseResult = exportTxtRequestSchema.safeParse(req.body);
      if (!parseResult.success) {
        const error = fromZodError(parseResult.error);
        return res.status(400).json({ error: error.message });
      }

      const { cards, cardType, separator } = parseResult.data;
      let txtContent: string;

      if (cardType === "cloze") {
        txtContent = cards.map((card) => card.question).join("\n");
      } else {
        txtContent = cards.map((card) =>
          `${card.question} ${separator} ${card.answer}`
        ).join("\n");
      }

      res.setHeader("Content-Type", "text/plain; charset=utf-8");
      res.setHeader("Content-Disposition", "attachment; filename=\"anki_export.txt\"");
      res.send(txtContent);
    } catch (error) {
      console.error("Error exporting TXT:", error);
      res.status(500).json({ error: "Failed to export TXT file" });
    }
  });

  return httpServer;
}
