import { addDays, startOfDay } from "./date";

export type MonthCell = {
  date: Date;
  inCurrentMonth: boolean;
};

export function getMonthMatrix(year: number, month: number, weekStartsOn: number) {
  const first = new Date(year, month, 1);
  const firstDay = (first.getDay() - weekStartsOn + 7) % 7; // 0..6 offset
  const gridStart = addDays(first, -firstDay);

  const cells: MonthCell[] = [];
  for (let i = 0; i < 42; i++) {
    const date = startOfDay(addDays(gridStart, i));
    cells.push({ date, inCurrentMonth: date.getMonth() === month });
  }

  // 6 rows x 7 cols
  const rows: MonthCell[][] = [];
  for (let r = 0; r < 6; r++) rows.push(cells.slice(r * 7, r * 7 + 7));
  return rows;
}