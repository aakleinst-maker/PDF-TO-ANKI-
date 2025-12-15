import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, XCircle, Edit2, Check, X, ArrowRight } from "lucide-react";
import { type SeparatorType, getSeparatorChar } from "@/components/FormatSelector";
import { motion, AnimatePresence } from "framer-motion";

interface ParsedCard {
  id: number;
  line: string;
  question: string;
  answer: string;
  isValid: boolean;
  originalLine: number;
}

interface FormatCheckDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  text: string;
  separator: SeparatorType;
  onConfirm: (validCards: ParsedCard[]) => void;
}

const SEPARATORS = [
  { char: "|", name: "Pipe" },
  { char: ";", name: "Semikolon" },
  { char: "\t", name: "Tab" },
  { char: " - ", name: "Bindestrich" },
];

function detectAlternativeSeparator(text: string, currentSep: string): { char: string; name: string; count: number } | null {
  const lines = text.split("\n").filter(line => line.trim());
  if (lines.length === 0) return null;

  for (const sep of SEPARATORS) {
    if (sep.char === currentSep) continue;
    
    let validCount = 0;
    for (const line of lines) {
      const parts = line.split(sep.char);
      if (parts.length >= 2 && parts[0].trim() && parts.slice(1).join(sep.char).trim()) {
        validCount++;
      }
    }
    
    if (validCount >= lines.length * 0.7) {
      return { ...sep, count: validCount };
    }
  }
  return null;
}

function parseCards(text: string, separator: SeparatorType): ParsedCard[] {
  const sepChar = getSeparatorChar(separator);
  const lines = text.split("\n").filter(line => line.trim());
  
  return lines.map((line, index) => {
    const parts = line.split(sepChar);
    const question = parts[0]?.trim() || "";
    const answer = parts.slice(1).join(sepChar).trim();
    const isValid = question.length > 0 && answer.length > 0;
    
    return {
      id: index,
      line,
      question,
      answer,
      isValid,
      originalLine: index + 1,
    };
  });
}

export default function FormatCheckDialog({
  open,
  onOpenChange,
  text,
  separator,
  onConfirm,
}: FormatCheckDialogProps) {
  const [cards, setCards] = useState<ParsedCard[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editQuestion, setEditQuestion] = useState("");
  const [editAnswer, setEditAnswer] = useState("");
  const [confirmedCards, setConfirmedCards] = useState<number[]>([]);
  const [animatingOut, setAnimatingOut] = useState<number[]>([]);
  const [detectedSep, setDetectedSep] = useState<{ char: string; name: string; count: number } | null>(null);
  const [useDetectedSep, setUseDetectedSep] = useState(false);

  useEffect(() => {
    if (open && text) {
      const sepChar = getSeparatorChar(separator);
      const detected = detectAlternativeSeparator(text, sepChar);
      setDetectedSep(detected);
      setUseDetectedSep(false);
      setCards(parseCards(text, separator));
      setConfirmedCards([]);
      setAnimatingOut([]);
      setEditingId(null);
    }
  }, [open, text, separator]);

  const handleUseDetectedSeparator = () => {
    if (!detectedSep) return;
    setUseDetectedSep(true);
    const lines = text.split("\n").filter(line => line.trim());
    const newCards = lines.map((line, index) => {
      const parts = line.split(detectedSep.char);
      const question = parts[0]?.trim() || "";
      const answer = parts.slice(1).join(detectedSep.char).trim();
      return {
        id: index,
        line,
        question,
        answer,
        isValid: question.length > 0 && answer.length > 0,
        originalLine: index + 1,
      };
    });
    setCards(newCards);
  };

  const validCards = cards.filter(c => c.isValid);
  const invalidCards = cards.filter(c => !c.isValid);
  const allValid = invalidCards.length === 0;

  const handleStartEdit = (card: ParsedCard) => {
    setEditingId(card.id);
    setEditQuestion(card.question);
    setEditAnswer(card.answer);
  };

  const handleSaveEdit = (cardId: number) => {
    if (editQuestion.trim() && editAnswer.trim()) {
      setCards(prev => prev.map(c => 
        c.id === cardId 
          ? { ...c, question: editQuestion.trim(), answer: editAnswer.trim(), isValid: true }
          : c
      ));
    }
    setEditingId(null);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditQuestion("");
    setEditAnswer("");
  };

  const handleConfirmAll = () => {
    const validOnes = cards.filter(c => c.isValid);
    setAnimatingOut(validOnes.map(c => c.id));
    
    setTimeout(() => {
      onConfirm(validOnes);
      onOpenChange(false);
    }, 500);
  };

  const sepChar = getSeparatorChar(separator);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            Format prüfen
          </DialogTitle>
          <DialogDescription asChild>
            <div className="flex items-center gap-3 mt-2">
              <Badge variant="secondary" className="gap-1">
                <CheckCircle2 className="w-3 h-3 text-green-600" />
                {validCards.length} gültig
              </Badge>
              {invalidCards.length > 0 && (
                <Badge variant="outline" className="gap-1 text-destructive">
                  <XCircle className="w-3 h-3" />
                  {invalidCards.length} fehlerhaft
                </Badge>
              )}
            </div>
          </DialogDescription>
        </DialogHeader>

        {detectedSep && !useDetectedSep && invalidCards.length > 0 && (
          <div 
            className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-md p-3 flex items-center justify-between gap-2"
            data-testid="banner-separator-detected"
          >
            <div className="text-sm">
              <strong>Anderes Trennzeichen erkannt:</strong> "{detectedSep.name}" wurde in {detectedSep.count} Zeilen gefunden.
            </div>
            <Button size="sm" onClick={handleUseDetectedSeparator} data-testid="button-auto-correct">
              Automatisch korrigieren
            </Button>
          </div>
        )}

        <div className="flex-1 min-h-[200px] max-h-[50vh] overflow-y-auto pr-2">
          <div className="space-y-2">
            <AnimatePresence>
              {cards.map((card) => (
                <motion.div
                  key={card.id}
                  initial={{ opacity: 1, x: 0 }}
                  animate={{ 
                    opacity: animatingOut.includes(card.id) ? 0 : 1,
                    x: animatingOut.includes(card.id) ? 100 : 0,
                  }}
                  exit={{ opacity: 0, x: 100 }}
                  transition={{ duration: 0.3 }}
                  className={`p-3 rounded-md border ${
                    card.isValid 
                      ? "bg-green-50 border-green-200 dark:bg-green-950/20 dark:border-green-800" 
                      : "bg-red-50 border-red-200 dark:bg-red-950/20 dark:border-red-800"
                  }`}
                  data-testid={`format-card-${card.id}`}
                >
                  <div className="flex items-start gap-2">
                    <div className="flex-shrink-0 mt-1">
                      {card.isValid ? (
                        <CheckCircle2 className="w-4 h-4 text-green-600" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-600" />
                      )}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="text-xs text-muted-foreground mb-1">
                        Zeile {card.originalLine}
                      </div>
                      
                      {editingId === card.id ? (
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <Input
                              value={editQuestion}
                              onChange={(e) => setEditQuestion(e.target.value)}
                              placeholder="Frage"
                              className="flex-1"
                              data-testid={`input-edit-question-${card.id}`}
                            />
                            <span className="text-muted-foreground">{sepChar}</span>
                            <Input
                              value={editAnswer}
                              onChange={(e) => setEditAnswer(e.target.value)}
                              placeholder="Antwort"
                              className="flex-1"
                              data-testid={`input-edit-answer-${card.id}`}
                            />
                          </div>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => handleSaveEdit(card.id)}
                              disabled={!editQuestion.trim() || !editAnswer.trim()}
                              data-testid={`button-save-edit-${card.id}`}
                            >
                              <Check className="w-3 h-3 mr-1" />
                              Speichern
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={handleCancelEdit}
                              data-testid={`button-cancel-edit-${card.id}`}
                            >
                              <X className="w-3 h-3 mr-1" />
                              Abbrechen
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 text-sm">
                              <span className="font-medium truncate">{card.question || "(leer)"}</span>
                              <ArrowRight className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                              <span className="truncate text-muted-foreground">{card.answer || "(leer)"}</span>
                            </div>
                          </div>
                          
                          {!card.isValid && (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleStartEdit(card)}
                              data-testid={`button-edit-card-${card.id}`}
                            >
                              <Edit2 className="w-3 h-3 mr-1" />
                              Bearbeiten
                            </Button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            data-testid="button-format-cancel"
          >
            Abbrechen
          </Button>
          <Button
            onClick={handleConfirmAll}
            disabled={validCards.length === 0}
            data-testid="button-format-confirm"
          >
            <CheckCircle2 className="w-4 h-4 mr-2" />
            {validCards.length} {validCards.length === 1 ? "Karte" : "Karten"} übernehmen
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
