import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Download, Loader2, FileText, Package, ChevronDown } from "lucide-react";

export type ExportFormat = "apkg" | "txt";

interface DownloadButtonProps {
  cardCount: number;
  isLoading?: boolean;
  onClick: (format: ExportFormat) => void;
  showFormatOptions?: boolean;
}

export default function DownloadButton({ 
  cardCount, 
  isLoading, 
  onClick, 
  showFormatOptions = true 
}: DownloadButtonProps) {
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>("apkg");
  const isDisabled = cardCount === 0 || isLoading;
  
  const handleDownload = (format: ExportFormat) => {
    setSelectedFormat(format);
    onClick(format);
  };

  if (!showFormatOptions) {
    return (
      <Button
        size="lg"
        className="w-full md:w-auto md:min-w-64"
        disabled={isDisabled}
        onClick={() => onClick("apkg")}
        data-testid="button-download"
      >
        {isLoading ? (
          <>
            <Loader2 className="w-5 h-5 mr-2 animate-spin" />
            Wird erstellt...
          </>
        ) : (
          <>
            <Download className="w-5 h-5 mr-2" />
            .apkg herunterladen ({cardCount} {cardCount === 1 ? "Karte" : "Karten"})
          </>
        )}
      </Button>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            size="lg"
            className="w-full md:w-auto md:min-w-64"
            disabled={isDisabled}
            data-testid="button-download"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Wird erstellt...
              </>
            ) : (
              <>
                <Download className="w-5 h-5 mr-2" />
                Herunterladen ({cardCount} {cardCount === 1 ? "Karte" : "Karten"})
                <ChevronDown className="w-4 h-4 ml-2" />
              </>
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="center">
          <DropdownMenuItem 
            onClick={() => handleDownload("apkg")}
            data-testid="menu-download-apkg"
          >
            <Package className="w-4 h-4 mr-2" />
            Als .apkg (Anki-Datei)
          </DropdownMenuItem>
          <DropdownMenuItem 
            onClick={() => handleDownload("txt")}
            data-testid="menu-download-txt"
          >
            <FileText className="w-4 h-4 mr-2" />
            Als .txt (Textdatei)
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
