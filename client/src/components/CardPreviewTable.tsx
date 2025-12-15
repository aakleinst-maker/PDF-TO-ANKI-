import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, AlertCircle, FileQuestion } from "lucide-react";

export interface FlashCard {
  id: number;
  question: string;
  answer: string;
  isValid: boolean;
  originalText?: string;
}

interface CardPreviewTableProps {
  cards: FlashCard[];
  isLoading?: boolean;
  cardType?: "basic" | "cloze";
}

function highlightCloze(text: string): string {
  return text.replace(
    /\{\{c(\d+)::([^}]+)\}\}/g,
    '<span class="bg-primary/20 text-primary font-medium px-1 rounded">$2</span>'
  );
}

export default function CardPreviewTable({ cards, isLoading, cardType = "basic" }: CardPreviewTableProps) {
  const validCards = cards.filter((c) => c.isValid);
  const invalidCards = cards.filter((c) => !c.isValid);
  const isCloze = cardType === "cloze";

  if (isLoading) {
    return (
      <Card className="h-full flex flex-col">
        <CardHeader className="pb-3">
          <CardTitle className="text-xl font-semibold flex items-center gap-2">
            Vorschau
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 flex items-center justify-center">
          <div className="text-center space-y-3">
            <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto" />
            <p className="text-muted-foreground">Karten werden erkannt...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (cards.length === 0) {
    return (
      <Card className="h-full flex flex-col">
        <CardHeader className="pb-3">
          <CardTitle className="text-xl font-semibold flex items-center gap-2">
            Vorschau
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 flex items-center justify-center">
          <div className="text-center space-y-3">
            <FileQuestion className="w-12 h-12 text-muted-foreground mx-auto" />
            <div>
              <p className="font-medium">Keine Karteikarten</p>
              <p className="text-sm text-muted-foreground">
                Geben Sie Text ein, um die Vorschau zu sehen
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <CardTitle className="text-xl font-semibold flex items-center gap-2">
            Vorschau
          </CardTitle>
          <div className="flex items-center gap-2 flex-wrap">
            {validCards.length > 0 && (
              <Badge variant="secondary" className="gap-1" data-testid="badge-valid-count">
                <CheckCircle2 className="w-3 h-3" />
                {validCards.length} {validCards.length === 1 ? "Karte" : "Karten"}
              </Badge>
            )}
            {invalidCards.length > 0 && (
              <Badge variant="outline" className="gap-1 text-destructive" data-testid="badge-invalid-count">
                <AlertCircle className="w-3 h-3" />
                {invalidCards.length} fehlerhaft
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex-1 overflow-hidden">
        <ScrollArea className="h-[calc(100vh-300px)] min-h-[200px] max-h-[600px]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">#</TableHead>
                <TableHead>{isCloze ? "Text" : "Frage"}</TableHead>
                <TableHead>{isCloze ? "Lücken" : "Antwort"}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {cards.map((card, index) => (
                <TableRow
                  key={card.id}
                  className={!card.isValid ? "bg-destructive/5" : "bg-green-50/50 dark:bg-green-950/10"}
                  data-testid={`row-card-${index}`}
                >
                  <TableCell className="font-mono text-sm">
                    <div className="flex items-center gap-1">
                      {card.isValid ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-green-600" />
                      ) : (
                        <AlertCircle className="w-3.5 h-3.5 text-destructive" />
                      )}
                      <span className="text-muted-foreground">{index + 1}</span>
                    </div>
                  </TableCell>
                  <TableCell 
                    className="max-w-xs"
                    dangerouslySetInnerHTML={{ 
                      __html: isCloze && card.originalText 
                        ? highlightCloze(card.originalText) 
                        : card.question 
                    }}
                  />
                  <TableCell 
                    className={`max-w-xs truncate ${!card.isValid ? "text-destructive italic" : ""}`}
                    dangerouslySetInnerHTML={{ __html: card.answer || (card.isValid ? "" : "(fehlt)") }}
                  />
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
