import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { HelpCircle } from "lucide-react";
import { type CardType } from "./CardTypeSelector";

interface FormatHelpAccordionProps {
  cardType?: CardType;
}

export default function FormatHelpAccordion({ cardType = "basic" }: FormatHelpAccordionProps) {
  return (
    <Accordion type="single" collapsible className="w-full">
      <AccordionItem value="format-help" className="border-none">
        <AccordionTrigger className="text-sm text-muted-foreground py-2" data-testid="button-format-help">
          <span className="flex items-center gap-2">
            <HelpCircle className="w-4 h-4" />
            Format-Hilfe
          </span>
        </AccordionTrigger>
        <AccordionContent>
          {cardType === "basic" ? (
            <div className="space-y-4 text-sm">
              <div>
                <p className="font-medium mb-2">Unterstützte Formate:</p>
                <div className="space-y-2 font-mono text-xs bg-muted p-3 rounded-md">
                  <p className="text-muted-foreground"># Pipe-Format (|)</p>
                  <p>Frage | Antwort</p>
                  <p className="mt-3 text-muted-foreground"># Tab-Format</p>
                  <p>Frage{"\t"}Antwort</p>
                  <p className="mt-3 text-muted-foreground"># Semikolon-Format (;)</p>
                  <p>Frage ; Antwort</p>
                </div>
              </div>
              <div>
                <p className="font-medium mb-2">Tipps:</p>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                  <li>Jede Zeile = eine Karteikarte</li>
                  <li>Leere Zeilen werden ignoriert</li>
                  <li>HTML-Tags wie {"<br>"} werden unterstützt</li>
                </ul>
              </div>
            </div>
          ) : (
            <div className="space-y-4 text-sm">
              <div>
                <p className="font-medium mb-2">Cloze-Format (Lückentext):</p>
                <div className="space-y-2 font-mono text-xs bg-muted p-3 rounded-md">
                  <p className="text-muted-foreground"># Eine Lücke</p>
                  <p>{"Die Hauptstadt ist {{c1::Berlin}}."}</p>
                  <p className="mt-3 text-muted-foreground"># Mehrere Lücken</p>
                  <p>{"{{c1::H2O}} ist die Formel für {{c2::Wasser}}."}</p>
                </div>
              </div>
              <div>
                <p className="font-medium mb-2">Syntax:</p>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                  <li>{"{{c1::Antwort}}"} - Erste Lücke</li>
                  <li>{"{{c2::Antwort}}"} - Zweite Lücke (separate Karte)</li>
                  <li>Mehrere c1-Lücken werden zusammen abgefragt</li>
                </ul>
              </div>
            </div>
          )}
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
