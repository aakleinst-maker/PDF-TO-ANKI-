import { type SeparatorType, getSeparatorChar } from "@/components/FormatSelector";
import { type CardType } from "@/components/CardTypeSelector";

export interface FormatIssue {
  type: 'wrong_separator' | 'missing_separator' | 'empty_answer' | 'invalid_cloze';
  message: string;
  line: number;
}

export interface FormatAnalysis {
  isValid: boolean;
  issues: FormatIssue[];
  detectedSeparator?: SeparatorType;
  suggestedCorrection?: string;
}

const separatorTypes: SeparatorType[] = ["pipe", "tab", "semicolon", "comma", "colon"];

function isValidCardSplit(line: string, separatorChar: string): boolean {
  const parts = line.split(separatorChar);
  if (parts.length < 2) return false;
  const question = parts[0].trim();
  const answer = parts.slice(1).join(separatorChar).trim();
  return question.length > 0 && answer.length > 0;
}

function detectAlternativeSeparator(
  text: string,
  selectedSeparator: SeparatorType
): SeparatorType | null {
  const lines = text.split("\n").filter(line => line.trim());
  if (lines.length === 0) return null;

  const selectedChar = getSeparatorChar(selectedSeparator);
  
  const linesWithValidSelectedSplit = lines.filter(line => 
    isValidCardSplit(line, selectedChar)
  ).length;
  
  if (linesWithValidSelectedSplit >= lines.length * 0.5) {
    return null;
  }

  for (const sepType of separatorTypes) {
    if (sepType === selectedSeparator) continue;
    
    const sepChar = getSeparatorChar(sepType);
    const linesWithValidSplit = lines.filter(line => 
      isValidCardSplit(line, sepChar)
    ).length;
    
    if (linesWithValidSplit >= lines.length * 0.8) {
      return sepType;
    }
  }

  return null;
}

function getSeparatorName(sep: SeparatorType): string {
  switch (sep) {
    case "pipe": return "Pipe (|)";
    case "tab": return "Tab";
    case "semicolon": return "Semikolon (;)";
    case "comma": return "Komma (,)";
    case "colon": return "Doppelpunkt (:)";
  }
}

export function analyzeFormat(
  text: string,
  cardType: CardType,
  separator: SeparatorType
): FormatAnalysis {
  const issues: FormatIssue[] = [];
  const lines = text.split("\n").filter(line => line.trim());

  if (lines.length === 0) {
    return { isValid: true, issues: [] };
  }

  if (cardType === "cloze") {
    const clozeRegex = /\{\{c\d+::([^}]+)\}\}/;
    
    lines.forEach((line, index) => {
      if (!clozeRegex.test(line)) {
        issues.push({
          type: 'invalid_cloze',
          message: `Zeile ${index + 1}: Keine Cloze-Syntax gefunden ({{c1::...}})`,
          line: index + 1,
        });
      }
    });

    return {
      isValid: issues.length === 0,
      issues,
    };
  }

  if (cardType === "basic") {
    const selectedChar = getSeparatorChar(separator);
    const detectedSep = detectAlternativeSeparator(text, separator);
    
    lines.forEach((line, index) => {
      if (!isValidCardSplit(line, selectedChar)) {
        if (!line.includes(selectedChar)) {
          issues.push({
            type: 'missing_separator',
            message: `Zeile ${index + 1}: Kein Trennzeichen (${getSeparatorName(separator)}) gefunden`,
            line: index + 1,
          });
        } else {
          issues.push({
            type: 'empty_answer',
            message: `Zeile ${index + 1}: Frage oder Antwort ist leer`,
            line: index + 1,
          });
        }
      }
    });
    
    if (detectedSep) {
      const detectedChar = getSeparatorChar(detectedSep);
      
      const correctedText = lines.map(line => {
        if (isValidCardSplit(line, detectedChar) && !isValidCardSplit(line, selectedChar)) {
          const parts = line.split(detectedChar);
          return parts[0].trim() + " " + selectedChar + " " + parts.slice(1).join(detectedChar).trim();
        }
        return line;
      }).join("\n");

      issues.unshift({
        type: 'wrong_separator',
        message: `Es scheint, dass ${getSeparatorName(detectedSep)} als Trennzeichen verwendet wird, aber ${getSeparatorName(separator)} ausgewählt ist.`,
        line: 0,
      });

      return {
        isValid: false,
        issues,
        detectedSeparator: detectedSep,
        suggestedCorrection: correctedText,
      };
    }

    return {
      isValid: issues.length === 0,
      issues,
    };
  }

  return { isValid: true, issues: [] };
}
