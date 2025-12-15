import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";

export type SeparatorType = "pipe" | "tab" | "semicolon" | "comma" | "colon";

interface FormatSelectorProps {
  value: SeparatorType;
  onChange: (value: SeparatorType) => void;
}

const separatorOptions: { value: SeparatorType; label: string; symbol: string }[] = [
  { value: "pipe", label: "Pipe", symbol: "|" },
  { value: "tab", label: "Tab", symbol: "→" },
  { value: "semicolon", label: "Semikolon", symbol: ";" },
  { value: "comma", label: "Komma", symbol: "," },
  { value: "colon", label: "Doppelpunkt", symbol: ":" },
];

export function getSeparatorChar(type: SeparatorType): string {
  switch (type) {
    case "pipe": return "|";
    case "tab": return "\t";
    case "semicolon": return ";";
    case "comma": return ",";
    case "colon": return ":";
  }
}

export default function FormatSelector({ value, onChange }: FormatSelectorProps) {
  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
        Trennzeichen
      </Label>
      <Select value={value} onValueChange={(v) => onChange(v as SeparatorType)}>
        <SelectTrigger className="w-full" data-testid="select-separator">
          <SelectValue placeholder="Trennzeichen wählen" />
        </SelectTrigger>
        <SelectContent>
          {separatorOptions.map((option) => (
            <SelectItem key={option.value} value={option.value} data-testid={`option-separator-${option.value}`}>
              <span className="flex items-center gap-3">
                <span className="font-mono bg-muted px-2 py-0.5 rounded text-sm">{option.symbol}</span>
                <span>{option.label}</span>
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
