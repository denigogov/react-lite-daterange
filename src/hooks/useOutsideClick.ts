import { useEffect } from "react";

export function useOutsideClick(
  refs: Array<React.RefObject<HTMLElement>>,
  onOutside: () => void,
  enabled: boolean
) {
  useEffect(() => {
    if (!enabled) return;

    function onDown(e: MouseEvent) {
      const target = e.target as Node | null;
      const inside = refs.some(r => r.current && target && r.current.contains(target));
      if (!inside) onOutside();
    }

    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [refs, onOutside, enabled]);
}