import React, { useEffect, useMemo, useState } from "react";
import type {
  DateRange,
  Shortcut,
  CalendarSize,
  ShortcutPosition,
  DateRangePickerLabels,
} from "../types";
import {
  addMonths,
  startOfMonth,
  startOfDay,
  clampDate,
  orderRange,
  isInRange,
  isSameDay,
} from "../utils/date";
import { MonthView } from "./MonthView";
import { Shortcuts } from "./Shortcuts";

type CalendarLabels = Required<
  Pick<
    DateRangePickerLabels,
    | "closeButton"
    | "selectionEmpty"
    | "selectionStart"
    | "previousMonth"
    | "nextMonth"
  >
>;

type Props = {
  value: DateRange;
  onChange: (next: DateRange) => void;
  onClose: () => void;

  locale: string;
  weekStartsOn: number;
  numberOfMonths: 1 | 2 | 3 | 4;

  minDate?: Date;
  maxDate?: Date;
  isDateDisabled?: (date: Date) => boolean;

  shortcuts?: Shortcut[];
  onShortcut: (s: Shortcut) => void;

  size?: CalendarSize;
  shortcutPosition?: ShortcutPosition;

  // to remove the button simple return empty string
  closeBtnName?: string;
  labels?: CalendarLabels;
};

function formatSelectedRange(
  value: DateRange,
  locale: string,
  labels: CalendarLabels,
) {
  const fmt = new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "short",
    day: "2-digit",
  });

  if (value.start && value.end) {
    return `${fmt.format(value.start)} → ${fmt.format(value.end)}`;
  }

  if (value.start) {
    return `${labels.selectionStart} ${fmt.format(value.start)}`;
  }

  return labels.selectionEmpty;
}

function getMonthBaseWidth(size: CalendarSize) {
  switch (size) {
    case "small":
      return 220;
    case "large":
      return 300;
    case "xlarge":
      return 320;
    case "medium":
    default:
      return 270;
  }
}

export function Calendar(p: Props) {
  const {
    value,
    onChange,
    locale,
    weekStartsOn,
    minDate,
    maxDate,
    isDateDisabled,
    numberOfMonths,
    shortcuts = [],
    shortcutPosition = "left",
    size = "medium",
    closeBtnName = "Close",
    labels = {
      closeButton: "Close",
      selectionEmpty: "Select a start and end date",
      selectionStart: "Start:",
      previousMonth: "Previous month",
      nextMonth: "Next month",
    },
  } = p;

  const initialMonth = value.start
    ? startOfMonth(value.start)
    : startOfMonth(new Date());

  const [viewMonth, setViewMonth] = useState<Date>(initialMonth);
  const [hoverDay, setHoverDay] = useState<Date | null>(null);
  const [windowWidth, setWindowWidth] = useState<number>(
    typeof window !== "undefined" ? window.innerWidth : 1440,
  );

  useEffect(() => {
    if (typeof window === "undefined") return;

    const update = () => setWindowWidth(window.innerWidth);
    update();

    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  useEffect(() => {
    if (value.start) {
      setViewMonth(startOfMonth(value.start));
    }
  }, [value.start]);

  const visibleMonths: 1 | 2 | 3 | 4 = useMemo(() => {
    if (windowWidth <= 640) return 1;

    const monthWidth = getMonthBaseWidth(size);
    const shortcutWidth =
      shortcuts.length > 0 &&
      (shortcutPosition === "left" || shortcutPosition === "right")
        ? size === "small"
          ? 132
          : size === "large"
            ? 180
            : size === "xlarge"
              ? 200
              : 160
        : 0;

    const availableWidth = Math.max(320, windowWidth - 32);
    const reserved = shortcutWidth > 0 ? shortcutWidth + 12 : 0;
    const possible = Math.floor((availableWidth - reserved) / monthWidth);

    return Math.max(1, Math.min(numberOfMonths, possible, 4)) as 1 | 2 | 3 | 4;
  }, [windowWidth, size, shortcuts.length, shortcutPosition, numberOfMonths]);

  const monthList = useMemo(() => {
    return Array.from({ length: visibleMonths }, (_, i) =>
      addMonths(viewMonth, i),
    );
  }, [viewMonth, visibleMonths]);

  const [previewStart, previewEnd] = useMemo(() => {
    if (!value.start || value.end) return [null, null] as const;
    if (!hoverDay) return [null, null] as const;
    const [a, b] = orderRange(value.start, hoverDay);
    return [a, b] as const;
  }, [value.start, value.end, hoverDay]);

  function isDisabled(d: Date) {
    const day = startOfDay(d);
    if (minDate && day.getTime() < startOfDay(minDate).getTime()) return true;
    if (maxDate && day.getTime() > startOfDay(maxDate).getTime()) return true;
    return isDateDisabled ? isDateDisabled(day) : false;
  }

  function onPick(d: Date) {
    const day = clampDate(startOfDay(d), minDate, maxDate);
    if (isDisabled(day)) return;

    if (!value.start || (value.start && value.end)) {
      onChange({ start: day, end: null });
      setHoverDay(null);
      return;
    }

    const [a, b] = orderRange(value.start, day);
    onChange({ start: a, end: b });
    setHoverDay(null);
  }

  function cellState(day: Date) {
    const start = value.start ? startOfDay(value.start) : null;
    const end = value.end ? startOfDay(value.end) : null;

    const inFinalRange = start && end ? isInRange(day, start, end) : false;
    const isStart = start ? isSameDay(day, start) : false;
    const isEnd = end ? isSameDay(day, end) : false;
    const inPreview =
      previewStart && previewEnd
        ? isInRange(day, previewStart, previewEnd)
        : false;

    return { inFinalRange, isStart, isEnd, inPreview };
  }

  const hasShortcuts = shortcuts.length > 0;

  return (
    <div className="rldrp-panel" data-size={size}>
      <div className="rldrp-top">
        <div className="rldrp-topLeft">
          <button
            type="button"
            className="rldrp-nav"
            onClick={() => setViewMonth((m) => addMonths(m, -1))}
            aria-label={labels.previousMonth}
          >
            ‹
          </button>

          <button
            type="button"
            className="rldrp-nav"
            onClick={() => setViewMonth((m) => addMonths(m, 1))}
            aria-label={labels.nextMonth}
          >
            ›
          </button>
        </div>

        <div className="rldrp-selectionSummary">
          {formatSelectedRange(value, locale, labels)}
        </div>
      </div>

      <div
        className="rldrp-body"
        data-shortcuts-position={hasShortcuts ? shortcutPosition : "none"}
      >
        {hasShortcuts && (
          <Shortcuts shortcuts={shortcuts} onSelect={p.onShortcut} />
        )}

        <div className="rldrp-months" data-months={visibleMonths}>
          {monthList.map((monthDate) => (
            <MonthView
              key={monthDate.toISOString()}
              monthDate={monthDate}
              locale={locale}
              weekStartsOn={weekStartsOn}
              isDisabled={isDisabled}
              onPick={onPick}
              onHover={setHoverDay}
              getState={cellState}
            />
          ))}
        </div>
      </div>

      <div className="rldrp-footer">
        <button type="button" className="rldrp-close" onClick={p.onClose}>
          {closeBtnName || labels.closeButton}
        </button>
      </div>
    </div>
  );
}
