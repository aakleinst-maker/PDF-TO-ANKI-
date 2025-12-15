import CardPreviewTable, { type FlashCard } from "../CardPreviewTable";

const mockCards: FlashCard[] = [
  { id: 1, question: "Was ist die Hauptstadt von Deutschland?", answer: "Berlin", isValid: true },
  { id: 2, question: "Wie viele Planeten hat unser Sonnensystem?", answer: "8 Planeten", isValid: true },
  { id: 3, question: "Was ist H2O?", answer: "Wasser", isValid: true },
  { id: 4, question: "Ungültige Zeile ohne Trennzeichen", answer: "", isValid: false },
];

export default function CardPreviewTableExample() {
  return (
    <div className="w-full max-w-2xl h-96">
      <CardPreviewTable cards={mockCards} />
    </div>
  );
}
