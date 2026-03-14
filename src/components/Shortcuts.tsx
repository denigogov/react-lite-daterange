import React from "react";
import type { Shortcut } from "../types";

export function Shortcuts(props: {
  shortcuts: Shortcut[];
  onSelect: (s: Shortcut) => void;
}) {
  return (
    <div className="rldrp-shortcuts">
      {props.shortcuts.map((s) => (
        <button
          key={s.id}
          type="button"
          className="rldrp-shortcut"
          onClick={() => props.onSelect(s)}
        >
          {s.label}
        </button>
      ))}
    </div>
  );
}
