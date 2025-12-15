import { useState, useMemo, useCallback, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { FileText, Upload, Loader2 } from "lucide-react";
import Header from "@/components/Header";
import TextInputPanel from "@/components/TextInputPanel";
import FormatSelector, { type SeparatorType, getSeparatorChar } from "@/components/FormatSelector";
import CardTypeSelector, { type CardType } from "@/components/CardTypeSelector";
import FormatHelpAccordion from "@/components/FormatHelpAccordion";
import CardPreviewTable, { type FlashCard } from "@/components/CardPreviewTable";
import DownloadButton, { type ExportFormat } from "@/components/DownloadButton";
import FormatCheckDialog from "@/components/FormatCheckDialog";

const EXAMPLE_TEXT_BASIC = `Was passiert bei Osteoporose mit dem Knochen? | Die gesamte Knochenmasse wird geringer und Knochensubstanz geht verloren.
Was ist die Menopause? | Der Wegfall der Monatsregel als Folge von Östrogenmangel in den Wechseljahren.
Fachbegriff: Knochenbruch | Fraktur
Fachbegriff: Verstauchung | Distorsion
Wirkung: Analgetika | Schmerzmittel (einige auch entzündungshemmend und fiebersenkend).`;

const EXAMPLE_TEXT_CLOZE = `Die gesamte {{c1::Knochenmasse}} wird bei Osteoporose geringer.
Die Menopause ist der Wegfall der {{c1::Monatsregel}} als Folge von {{c2::Östrogenmangel}}.
Der Fachbegriff für Knochenbruch ist {{c1::Fraktur}}.
Der Fachbegriff für Verstauchung ist {{c1::Distorsion}}.
{{c1::Analgetika}} sind Schmerzmittel.`;

const PLACEHOLDER_BASIC = `Frage | Antwort
Was ist die Hauptstadt von Deutschland? | Berlin
Wie viele Planeten hat unser Sonnensystem? | 8 Planeten`;

const PLACEHOLDER_CLOZE = `Text mit {{c1::Lücken}} eingeben
Die Hauptstadt von Deutschland ist {{c1::Berlin}}.
Unser Sonnensystem hat {{c1::8}} Planeten.`;

export default function Home() {
  const [inputText, setInputText] = useState("");
  const [separator, setSeparator] = useState<SeparatorType>("pipe");
  const [cardType, setCardType] = useState<CardType>("basic");
  const [activeTab, setActiveTab] = useState("text");
  const [isDownloading, setIsDownloading] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [showFormatDialog, setShowFormatDialog] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleTextChange = useCallback((text: string) => {
    setInputText(text);
  }, []);

  const handleCardTypeChange = useCallback((type: CardType) => {
    setCardType(type);
  }, []);

  const parseCards = useCallback((text: string, sep: SeparatorType, type: CardType): FlashCard[] => {
    if (!text.trim()) return [];

    const lines = text.split("\n").filter(line => line.trim());

    if (type === "cloze") {
      const clozeRegex = /\{\{c\d+::([^}]+)\}\}/g;
      return lines.map((line, index) => {
        const matches = Array.from(line.matchAll(clozeRegex));
        if (matches.length > 0) {
          const answers = matches.map(m => m[1]).join(", ");
          return {
            id: index + 1,
            question: line.trim(),
            answer: answers,
            isValid: true,
            originalText: line.trim(),
          };
        }
        return {
          id: index + 1,
          question: line.trim(),
          answer: "",
          isValid: false,
        };
      });
    }

    const separatorChar = getSeparatorChar(sep);
    return lines.map((line, index) => {
      const parts = line.split(separatorChar);
      if (parts.length >= 2) {
        return {
          id: index + 1,
          question: parts[0].trim(),
          answer: parts.slice(1).join(separatorChar).trim(),
          isValid: true,
        };
      }
      return {
        id: index + 1,
        question: line.trim(),
        answer: "",
        isValid: false,
      };
    });
  }, []);

  const cards = useMemo(() => parseCards(inputText, separator, cardType), [inputText, separator, cardType, parseCards]);
  const validCards = cards.filter(c => c.isValid);

  const handleLoadExample = () => {
    let exampleText: string;
    let description: string;

    if (cardType === "cloze") {
      exampleText = EXAMPLE_TEXT_CLOZE;
      description = "5 Cloze-Karteikarten wurden eingefügt.";
    } else {
      exampleText = EXAMPLE_TEXT_BASIC;
      description = "5 Basic-Karteikarten wurden eingefügt.";
    }

    setInputText(exampleText);
    toast({
      title: "Beispiel geladen",
      description,
    });
  };

  const getPlaceholder = () => {
    if (cardType === "cloze") return PLACEHOLDER_CLOZE;
    return PLACEHOLDER_BASIC;
  };

  const handleClear = () => {
    setInputText("");
    toast({
      title: "Eingabe geleert",
      description: "Alle Eingaben wurden entfernt.",
    });
  };

  const getOriginalTexts = useCallback((): string[] => {
    if (cardType !== "cloze") return [];
    return validCards.map(c => c.originalText || c.question);
  }, [cardType, validCards]);

  const handleDownload = async (format: ExportFormat = "apkg") => {
    if (validCards.length === 0) return;

    setIsDownloading(true);

    try {
      if (format === "txt") {
        const cardsData = validCards.map(c => ({ question: c.question, answer: c.answer }));

        const response = await fetch("/api/export-txt", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            cards: cardsData,
            cardType,
            separator: getSeparatorChar(separator),
          }),
        });

        if (!response.ok) {
          throw new Error("Failed to export TXT");
        }

        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "anki_export.txt";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        toast({
          title: "Download erfolgreich",
          description: `${validCards.length} Karteikarten wurden als .txt-Datei heruntergeladen.`,
        });
      } else {
        const requestBody = {
          deckName: "Anki Import",
          cardType,
          cards: validCards.map(c => ({ question: c.question, answer: c.answer })),
          originalTexts: getOriginalTexts(),
        };

        const response = await fetch("/api/generate-apkg", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(requestBody),
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.error || "Failed to generate APKG");
        }

        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "anki_import.apkg";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        toast({
          title: "Download erfolgreich",
          description: `${validCards.length} Karteikarten wurden als .apkg-Datei heruntergeladen.`,
        });
      }
    } catch (error: any) {
      console.error("Download error:", error);
      toast({
        title: "Fehler beim Export",
        description: error.message || "Die Datei konnte nicht erstellt werden.",
        variant: "destructive",
      });
    } finally {
      setIsDownloading(false);
    }
  };

  const handlePdfUpload = async (file: File) => {
    setIsParsing(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/pdf-to-text", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to process PDF");
      }

      const data = await response.json();

      setInputText(data.text || "");
      setActiveTab("text");

      toast({
        title: "PDF importiert",
        description: "Der Text wurde extrahiert. Formatieren Sie ihn als Karteikarten.",
      });
    } catch (error: any) {
      toast({
        title: "Fehler",
        description: error.message || "PDF konnte nicht verarbeitet werden.",
        variant: "destructive",
      });
    } finally {
      setIsParsing(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file?.type === "application/pdf") {
      handlePdfUpload(file);
    } else {
      toast({
        title: "Falsches Format",
        description: "Bitte nur PDF-Dateien hochladen.",
        variant: "destructive",
      });
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handlePdfUpload(file);
    }
  };

  const handleFormatConfirm = (confirmedCards: { question: string; answer: string }[]) => {
    const sepChar = getSeparatorChar(separator);
    const newText = confirmedCards.map(c => `${c.question} ${sepChar} ${c.answer}`).join("\n");
    setInputText(newText);
    toast({
      title: "Format geprüft",
      description: `${confirmedCards.length} ${confirmedCards.length === 1 ? "Karte wurde" : "Karten wurden"} übernommen.`,
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <Card>
              <CardContent className="p-6 space-y-6">
                <CardTypeSelector
                  value={cardType}
                  onChange={handleCardTypeChange}
                />
                {cardType === "basic" && (
                  <FormatSelector value={separator} onChange={setSeparator} />
                )}

                <Tabs value={activeTab} onValueChange={setActiveTab}>
                  <TabsList className="grid w-full grid-cols-2 mb-6">
                    <TabsTrigger value="text" data-testid="tab-text">
                      <FileText className="w-4 h-4 mr-2" />
                      Text einfügen
                    </TabsTrigger>
                    <TabsTrigger value="pdf" data-testid="tab-pdf">
                      <Upload className="w-4 h-4 mr-2" />
                      PDF hochladen
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="text" className="mt-0 space-y-6">
                    <TextInputPanel
                      value={inputText}
                      onChange={handleTextChange}
                      onClear={handleClear}
                      onLoadExample={handleLoadExample}
                      onCheckFormat={() => setShowFormatDialog(true)}
                      placeholder={getPlaceholder()}
                      cardType={cardType}
                      separator={separator}
                    />
                  </TabsContent>

                  <TabsContent value="pdf" className="mt-0">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="application/pdf"
                      className="hidden"
                      onChange={handleFileSelect}
                      data-testid="input-pdf-file"
                    />
                    <div
                      className={`border-2 border-dashed rounded-md p-12 text-center space-y-4 cursor-pointer transition-colors ${isDragging ? "border-primary bg-primary/5" : "border-muted-foreground/25"
                        }`}
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      onClick={() => fileInputRef.current?.click()}
                      data-testid="dropzone-pdf"
                    >
                      {isParsing ? (
                        <>
                          <Loader2 className="w-12 h-12 mx-auto text-primary animate-spin" />
                          <div>
                            <p className="font-medium">PDF wird verarbeitet...</p>
                            <p className="text-sm text-muted-foreground">
                              Text wird extrahiert
                            </p>
                          </div>
                        </>
                      ) : (
                        <>
                          <Upload className="w-12 h-12 mx-auto text-muted-foreground" />
                          <div>
                            <p className="font-medium">PDF-Datei hierher ziehen</p>
                            <p className="text-sm text-muted-foreground">
                              oder klicken zum Auswählen
                            </p>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            Der Text wird extrahiert und ins Eingabefeld übertragen
                          </p>
                        </>
                      )}
                    </div>
                  </TabsContent>
                </Tabs>

                <div className="mt-4 pt-4 border-t">
                  <FormatHelpAccordion cardType={cardType} />
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="lg:sticky lg:top-8 lg:self-start">
            <CardPreviewTable
              cards={cards}
              cardType={cardType}
            />
          </div>
        </div>
      </main>

      <footer className="sticky bottom-0 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-center">
          <DownloadButton
            cardCount={validCards.length}
            isLoading={isDownloading}
            onClick={handleDownload}
            showFormatOptions={true}
          />
        </div>
      </footer>

      <FormatCheckDialog
        open={showFormatDialog}
        onOpenChange={setShowFormatDialog}
        text={inputText}
        separator={separator}
        onConfirm={handleFormatConfirm}
      />
    </div>
  );
}
