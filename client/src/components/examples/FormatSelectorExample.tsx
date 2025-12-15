import { useState } from "react";
import FormatSelector, { type SeparatorType } from "../FormatSelector";

export default function FormatSelectorExample() {
  const [separator, setSeparator] = useState<SeparatorType>("pipe");
  
  return (
    <div className="w-64">
      <FormatSelector value={separator} onChange={setSeparator} />
    </div>
  );
}
