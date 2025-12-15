import { useState } from "react";
import CardTypeSelector, { type CardType } from "../CardTypeSelector";

export default function CardTypeSelectorExample() {
  const [cardType, setCardType] = useState<CardType>("basic");
  
  return (
    <div className="w-full max-w-md">
      <CardTypeSelector value={cardType} onChange={setCardType} />
    </div>
  );
}
