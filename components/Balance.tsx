"use client";
import { useState } from "react";
export function Balance({ value }: { value: string }) {
  const [hidden, setHidden] = useState(false);
  return <div className="balance-line">
    <h1 aria-label={hidden ? "Total hidden" : `Balance ${value}`}>{hidden ? "••••••" : value}</h1>
    <button role="switch" aria-checked={hidden} onClick={() => setHidden(!hidden)}>Hide total<span aria-hidden="true" /></button>
  </div>;
}
