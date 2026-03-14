import React, { useMemo } from "react";
import { getMonthMatrix } from "../utils/monthMatrix";
import { startOfDay, isSameDay } from "../utils/date";

type DayState = {
  inFinalRange: boolean;
  inPreview: boolean;
  isStart: boolean;
  isEnd: boolean;
};

export function MonthView(props: {
  monthDate: Date;
  locale: string;
  weekStartsOn: number;
  isDisabled: (d: Date) => boolean;
  onPick: (d: Date) => void;
  onHover: (d: Date | null) => void;
  getState: (d: Date) => DayState;
}) {
  const { monthDate, locale, weekStartsOn } = props;
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();

  const rows = useMemo(
    () => getMonthMatrix(year, month, weekStartsOn),
    [year, month, weekStartsOn],
  );

  const monthLabel = new Intl.DateTimeFormat(locale, {
    month: "long",
    year: "numeric",
  }).format(monthDate);

  const weekdayFmt = new Intl.DateTimeFormat(locale, { weekday: "short" });
  const dayLabelFmt = new Intl.DateTimeFormat(locale, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const today = startOfDay(new Date());

  const weekdayHeaders = useMemo(() => {
    const base = new Date(2023, 0, 1);
    return Array.from({ length: 7 }).map((_, i) => {
      const d = new Date(base);
      d.setDate(d.getDate() + ((weekStartsOn + i) % 7));
      return weekdayFmt.format(d);
    });
  }, [weekdayFmt, weekStartsOn]);

  return (
    <div className="rldrp-month">
      <div className="rldrp-monthTitle">{monthLabel}</div>

      <div className="rldrp-weekdays">
        {weekdayHeaders.map((w, i) => (
          <div key={i} className="rldrp-weekday">
            {w}
          </div>
        ))}
      </div>

      <div className="rldrp-grid" role="grid">
        {rows.map((row, r) =>
          row.map((cell, c) => {
            const d = cell.date;
            const disabled = props.isDisabled(d);
            const state = props.getState(d);

            const cls = [
              "rldrp-day",
              cell.inCurrentMonth ? "" : "is-out",
              disabled ? "is-disabled" : "",
              isSameDay(d, today) ? "is-today" : "",
              state.inFinalRange ? "is-inrange" : "",
              state.inPreview ? "is-preview" : "",
              state.isStart ? "is-start" : "",
              state.isEnd ? "is-end" : "",
            ]
              .filter(Boolean)
              .join(" ");

            return (
              <button
                key={`${r}-${c}`}
                type="button"
                className={cls}
                onClick={() => props.onPick(d)}
                onMouseEnter={() => props.onHover(d)}
                onMouseLeave={() => props.onHover(null)}
                onFocus={() => props.onHover(d)}
                onBlur={() => props.onHover(null)}
                disabled={disabled}
                aria-label={dayLabelFmt.format(d)}
                aria-pressed={
                  state.isStart || state.isEnd || state.inFinalRange
                }
              >
                {d.getDate()}
              </button>
            );
          }),
        )}
      </div>
    </div>
  );
}
