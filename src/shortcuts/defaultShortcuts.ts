import type { Shortcut } from "../types";
import { addDays, startOfMonth, endOfMonth, addMonths, startOfDay } from "../utils/date";

export const DEFAULT_SHORTCUTS: Shortcut[] = [
  {
    id: "today",
    label: "Today",
    getValue: ({ now }) => {
      const d = startOfDay(now);
      return { start: d, end: d };
    }
  },
  {
    id: "yesterday",
    label: "Yesterday",
    getValue: ({ now }) => {
      const d = addDays(now, -1);
      return { start: d, end: d };
    }
  },
  {
    id: "last7",
    label: "Last 7 days",
    getValue: ({ now }) => ({ start: addDays(now, -6), end: startOfDay(now) })
  },
  {
    id: "last30",
    label: "Last 30 days",
    getValue: ({ now }) => ({ start: addDays(now, -29), end: startOfDay(now) })
  },
  {
    id: "thisMonth",
    label: "This month",
    getValue: ({ now }) => ({ start: startOfMonth(now), end: startOfDay(now) })
  },
  {
    id: "lastMonth",
    label: "Last month",
    getValue: ({ now }) => {
      const prev = addMonths(now, -1);
      return { start: startOfMonth(prev), end: endOfMonth(prev) };
    }
  },
  {
    id: "ytd",
    label: "Year to date",
    getValue: ({ now }) => ({ start: new Date(now.getFullYear(), 0, 1), end: startOfDay(now) })
  }
];