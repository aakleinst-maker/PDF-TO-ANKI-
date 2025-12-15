import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card } from "@/components/ui/card";
import { HelpCircle } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export type CardType = "basic" | "cloze";

interface CardTypeSelectorProps {
  value: CardType;
  onChange: (value: CardType) => void;
}

export default function CardTypeSelector({ 
  value, 
  onChange
}: CardTypeSelectorProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Label className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
          Kartentyp
        </Label>
        <Tooltip>
          <TooltipTrigger asChild>
            <HelpCircle className="w-4 h-4 text-muted-foreground cursor-help" />
          </TooltipTrigger>
          <TooltipContent className="max-w-xs">
            <p><strong>Basic:</strong> Frage auf der Vorderseite, Antwort auf der Rückseite.</p>
            <p className="mt-1"><strong>Cloze:</strong> Text mit Lücken, die ausgefüllt werden müssen.</p>
          </TooltipContent>
        </Tooltip>
      </div>
      
      <RadioGroup
        value={value}
        onValueChange={(val) => onChange(val as CardType)}
        className="grid grid-cols-2 gap-3"
      >
        <Label htmlFor="basic" className="cursor-pointer">
          <Card className={`p-4 transition-colors ${value === "basic" ? "border-primary bg-primary/5" : ""}`}>
            <div className="flex items-start gap-3">
              <RadioGroupItem value="basic" id="basic" className="mt-0.5" data-testid="radio-basic" />
              <div className="space-y-1">
                <p className="font-medium text-sm">Basic</p>
                <p className="text-xs text-muted-foreground">Frage → Antwort</p>
              </div>
            </div>
          </Card>
        </Label>
        
        <Label htmlFor="cloze" className="cursor-pointer">
          <Card className={`p-4 transition-colors ${value === "cloze" ? "border-primary bg-primary/5" : ""}`}>
            <div className="flex items-start gap-3">
              <RadioGroupItem value="cloze" id="cloze" className="mt-0.5" data-testid="radio-cloze" />
              <div className="space-y-1">
                <p className="font-medium text-sm">Cloze</p>
                <p className="text-xs text-muted-foreground">Lückentext</p>
              </div>
            </div>
          </Card>
        </Label>
      </RadioGroup>
    </div>
  );
}
