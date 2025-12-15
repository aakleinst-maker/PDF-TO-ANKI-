import { useState } from "react";
import TextInputPanel from "../TextInputPanel";

export default function TextInputPanelExample() {
  const [text, setText] = useState("");
  
  const handleLoadExample = () => {
    setText(`Was ist die Hauptstadt von Deutschland? | Berlin
Wie viele Planeten hat unser Sonnensystem? | 8 Planeten
Was ist H2O? | Wasser`);
  };
  
  return (
    <div className="w-full max-w-xl">
      <TextInputPanel
        value={text}
        onChange={setText}
        onClear={() => setText("")}
        onLoadExample={handleLoadExample}
      />
    </div>
  );
}
