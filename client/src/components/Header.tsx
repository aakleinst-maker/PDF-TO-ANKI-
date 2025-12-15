import { FileText } from "lucide-react";

export default function Header() {
  return (
    <header className="border-b bg-card">
      <div className="max-w-6xl mx-auto px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary rounded-md">
            <FileText className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-xl font-bold" data-testid="text-app-title">Anki Text Importer</h1>
            <p className="text-sm text-muted-foreground">
              Text in Karteikarten umwandeln
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
