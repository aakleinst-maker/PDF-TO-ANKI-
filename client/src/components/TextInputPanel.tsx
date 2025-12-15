import { useRef } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Trash2, Lightbulb, CheckCircle2, FileUp } from "lucide-react";
import { type SeparatorType } from "@/components/FormatSelector";
import { type CardType } from "@/components/CardTypeSelector";
import { useToast } from "@/hooks/use-toast";

interface TextInputPanelProps {
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
  onLoadExample: () => void;
  onCheckFormat?: () => void;
  placeholder?: string;
  cardType: CardType;
  separator: SeparatorType;
}

export default function TextInputPanel({
  value,
  onChange,
  onClear,
  onLoadExample,
  onCheckFormat,
  placeholder = "Frage | Antwort\nWas ist die Hauptstadt von Deutschland? | Berlin\nWie viele Planeten hat unser Sonnensystem? | 8 Planeten",
  cardType,
}: TextInputPanelProps) {
  const lineCount = value ? value.split("\n").filter(line => line.trim()).length : 0;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const showFormatButton = cardType === "basic";

  const handleTxtUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.txt')) {
      toast({
        title: "Falsches Format",
        description: "Bitte nur TXT-Dateien hochladen.",
        variant: "destructive",
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      onChange(text);
      toast({
        title: "TXT-Datei geladen",
        description: `${text.split("\n").filter(l => l.trim()).length} Zeilen wurden eingefügt.`,
      });
    };
    reader.onerror = () => {
      toast({
        title: "Fehler",
        description: "Die Datei konnte nicht gelesen werden.",
        variant: "destructive",
      });
    };
    reader.readAsText(file);
    
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-4 h-full flex flex-col">
      <input
        ref={fileInputRef}
        type="file"
        accept=".txt"
        className="hidden"
        onChange={handleTxtUpload}
        data-testid="input-txt-file"
      />
      
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 flex-wrap">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            data-testid="button-upload-txt"
          >
            <FileUp className="w-4 h-4 mr-2" />
            TXT laden
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onLoadExample}
            data-testid="button-load-example"
          >
            <Lightbulb className="w-4 h-4 mr-2" />
            Beispiel
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClear}
            disabled={!value}
            data-testid="button-clear"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Leeren
          </Button>
          {showFormatButton && onCheckFormat && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onCheckFormat}
              disabled={!value.trim()}
              data-testid="button-check-format"
            >
              <CheckCircle2 className="w-4 h-4 mr-2" />
              Format prüfen
            </Button>
          )}
        </div>
        <span className="text-sm text-muted-foreground">
          {lineCount} {lineCount === 1 ? "Zeile" : "Zeilen"}
        </span>
      </div>
      
      <Textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="flex-1 min-h-80 font-mono text-sm resize-none"
        data-testid="textarea-input"
      />
    </div>
  );
}
