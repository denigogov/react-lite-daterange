import React, { useEffect, useMemo, useRef, useState, useId } from "react";
import type {
  DateRange,
  DateRangePickerProps,
  Shortcut,
  DateRangePickerLabels,
  ShortcutLabels,
} from "../types";
import { DEFAULT_SHORTCUTS } from "../shortcuts/defaultShortcuts";
import { startOfDay, clampDate, orderRange } from "../utils/date";
import { useOutsideClick } from "../hooks/useOutsideClick";
import { Calendar } from "./Calendar";

const DEFAULT_LABELS: Required<DateRangePickerLabels> = {
  closeButton: "Close",
  selectionEmpty: "Select a start and end date",
  selectionStart: "Start:",
  previousMonth: "Previous month",
  nextMonth: "Next month",
  inputAriaLabel: "Date range",
  openCalendarAriaLabel: "Open calendar",
  clearDateRangeAriaLabel: "Clear date range",
  dialogAriaLabel: "Date range picker",
  placeholder: "MM/DD/YYYY – MM/DD/YYYY",
};

function formatRange(
  range: DateRange,
  locale: string,
  formatOptions?: Intl.DateTimeFormatOptions,
) {
  const fmt = new Intl.DateTimeFormat(
    locale,
    formatOptions ?? { year: "numeric", month: "2-digit", day: "2-digit" },
  );

  if (!range.start && !range.end) return "";
  if (range.start && !range.end) return `${fmt.format(range.start)} – `;
  if (!range.start && range.end) return ` – ${fmt.format(range.end)}`;
  return `${fmt.format(range.start!)} – ${fmt.format(range.end!)}`;
}

function applyShortcutLabels(
  shortcuts: Shortcut[],
  shortcutLabels?: ShortcutLabels,
) {
  if (!shortcutLabels) return shortcuts;

  return shortcuts.map((shortcut) => ({
    ...shortcut,
    label: shortcutLabels[shortcut.id] ?? shortcut.label,
  }));
}

function resolveShortcuts(
  custom: Shortcut[] | undefined,
  shortcutLabels?: ShortcutLabels,
  enabledIds?: string[],
  disabledIds?: string[],
) {
  let list = custom && custom.length > 0 ? [...custom] : [...DEFAULT_SHORTCUTS];

  list = applyShortcutLabels(list, shortcutLabels);

  if (enabledIds?.length) {
    const set = new Set(enabledIds);
    list = list.filter((s) => set.has(s.id));
  }

  if (disabledIds?.length) {
    const set = new Set(disabledIds);
    list = list.filter((s) => !set.has(s.id));
  }

  return list;
}

function normalizeDate(d: Date | null, minDate?: Date, maxDate?: Date) {
  if (!d) return null;
  return clampDate(startOfDay(d), minDate, maxDate);
}

function digitsToDateString(digits: string) {
  const clean = digits.replace(/\D/g, "").slice(0, 8);

  if (!clean) return "";

  const mm = clean.slice(0, 2);
  const dd = clean.slice(2, 4);
  const yyyy = clean.slice(4, 8);

  if (clean.length < 2) return mm;
  if (clean.length === 2) return `${mm}/`;
  if (clean.length < 4) return `${mm}/${dd}`;
  if (clean.length === 4) return `${mm}/${dd}/`;
  return `${mm}/${dd}/${yyyy}`;
}

function formatRangeInput(raw: string) {
  const digits = raw.replace(/\D/g, "").slice(0, 16);

  if (!digits) return "";

  const startDigits = digits.slice(0, 8);
  const endDigits = digits.slice(8, 16);

  const startPart = digitsToDateString(startDigits);
  const endPart = digitsToDateString(endDigits);

  if (digits.length <= 8) return startPart;
  return `${startPart} – ${endPart}`;
}

function parseTypedDate(text: string): Date | null {
  const trimmed = text.trim();
  if (!trimmed) return null;

  const normalized = trimmed.replace(/\./g, "/").replace(/-/g, "/");
  const parts = normalized
    .split("/")
    .map((p) => p.trim())
    .filter(Boolean);

  if (parts.length !== 3) return null;

  const [a, b, c] = parts.map(Number);
  if (!a || !b || !c) return null;

  const month = a;
  const day = b;
  const year = c;

  if (String(year).length !== 4) return null;

  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return startOfDay(date);
}

function parseRangeInput(value: string): DateRange | null {
  const normalized = value.replace(/\s*-\s*/g, " – ");
  const parts = normalized.split("–");

  if (parts.length === 1) {
    const start = parseTypedDate(parts[0]);
    if (!start) return null;
    return { start, end: null };
  }

  if (parts.length !== 2) return null;

  const start = parseTypedDate(parts[0]);
  const end = parseTypedDate(parts[1]);

  if (!start && !end) return { start: null, end: null };
  if (start && end) {
    const [a, b] = orderRange(start, end);
    return { start: a, end: b };
  }

  return { start, end };
}

function CalendarIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      aria-hidden="true"
      className="rldrp-iconSvg"
    >
      <path
        d="M7 2a1 1 0 0 1 1 1v1h8V3a1 1 0 1 1 2 0v1h1a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3h1V3a1 1 0 0 1 1-1Zm12 8H5v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8ZM6 6a1 1 0 0 0-1 1v1h14V7a1 1 0 0 0-1-1H6Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function DateRangeInput(props: DateRangePickerProps) {
  const inputId = useId();

  const mergedLabels: Required<DateRangePickerLabels> = {
    ...DEFAULT_LABELS,
    ...(props.labels ?? {}),
  };

  const {
    value,
    defaultValue,
    onChange,
    locale = typeof navigator !== "undefined" ? navigator.language : "en-US",
    weekStartsOn = 1,
    numberOfMonths = 2,
    minDate,
    maxDate,
    isDateDisabled,
    shortcuts,
    shortcutLabels,
    enabledShortcutIds,
    disabledShortcutIds,
    showShortcuts = true,
    shortcutPosition = "left",
    size = "medium",
    placeholder = mergedLabels.placeholder,
    formatOptions,
    clearable = true,
  } = props;

  const isControlled = value !== undefined;
  const [internal, setInternal] = useState<DateRange>(
    defaultValue ?? { start: null, end: null },
  );
  const range = isControlled ? value! : internal;

  const [open, setOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [popoverStyle, setPopoverStyle] = useState<React.CSSProperties>({});

  const anchorRef = useRef<HTMLDivElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useOutsideClick([anchorRef, popupRef], () => setOpen(false), open);

  const shortcutList = useMemo(() => {
    if (!showShortcuts) return [];
    return resolveShortcuts(
      shortcuts,
      shortcutLabels,
      enabledShortcutIds,
      disabledShortcutIds,
    );
  }, [
    shortcuts,
    shortcutLabels,
    enabledShortcutIds,
    disabledShortcutIds,
    showShortcuts,
  ]);

  useEffect(() => {
    setInputValue(formatRange(range, locale, formatOptions));
  }, [range, locale, formatOptions]);

  function setRange(next: DateRange) {
    if (!isControlled) setInternal(next);
    onChange?.(next);
  }

  function normalizeRange(next: DateRange): DateRange {
    const start = normalizeDate(next.start, minDate, maxDate);
    const end = normalizeDate(next.end, minDate, maxDate);

    if (start && end) {
      const [a, b] = orderRange(start, end);
      return { start: a, end: b };
    }

    return { start, end };
  }

  function applyShortcut(s: Shortcut) {
    const now = new Date();
    const next = s.getValue({ now, locale, weekStartsOn });
    const final = normalizeRange(next);
    setRange(final);
    setOpen(false);
  }

  function commitTypedValue() {
    const parsed = parseRangeInput(inputValue);

    if (!parsed) {
      setInputValue(formatRange(range, locale, formatOptions));
      return;
    }

    const final = normalizeRange(parsed);
    setRange(final);
    setInputValue(formatRange(final, locale, formatOptions));
  }

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const formatted = formatRangeInput(e.target.value);
    setInputValue(formatted);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      commitTypedValue();
      setOpen(false);
      inputRef.current?.blur();
    }
  }

  function updatePopoverPosition() {
    if (!anchorRef.current || !popupRef.current) return;

    const anchorRect = anchorRef.current.getBoundingClientRect();
    const popupEl = popupRef.current;
    const popupRect = popupEl.getBoundingClientRect();

    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const gap = 8;

    let left = anchorRect.left;

    const maxLeft = Math.max(gap, viewportWidth - popupRect.width - gap);
    left = Math.max(gap, Math.min(left, maxLeft));

    const spaceBelow = viewportHeight - anchorRect.bottom - gap;
    const spaceAbove = anchorRect.top - gap;

    const shouldOpenAbove =
      spaceBelow < popupRect.height && spaceAbove > spaceBelow;

    let top: number;
    let maxHeight: number;

    if (shouldOpenAbove) {
      maxHeight = Math.max(220, spaceAbove);
      top = Math.max(
        gap,
        anchorRect.top - Math.min(popupRect.height, maxHeight) - gap,
      );
    } else {
      maxHeight = Math.max(220, spaceBelow);
      top = anchorRect.bottom + gap;
    }

    setPopoverStyle({
      position: "fixed",
      left: `${left}px`,
      top: `${top}px`,
      zIndex: 9999,
      maxHeight: `${maxHeight}px`,
    });
  }

  useEffect(() => {
    if (!open) return;

    const raf = requestAnimationFrame(() => {
      updatePopoverPosition();
    });

    const handleReposition = () => updatePopoverPosition();

    window.addEventListener("resize", handleReposition);
    window.addEventListener("scroll", handleReposition, true);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", handleReposition);
      window.removeEventListener("scroll", handleReposition, true);
    };
  }, [open, size, numberOfMonths, shortcutPosition, shortcutList.length]);

  return (
    <div className="rldrp-root" ref={anchorRef} data-size={size}>
      <div className={`rldrp-singleInputWrap ${open ? "is-open" : ""}`}>
        <input
          ref={inputRef}
          id={inputId}
          type="text"
          inputMode="numeric"
          className="rldrp-singleInput"
          value={inputValue}
          placeholder={placeholder}
          onChange={handleInputChange}
          onBlur={commitTypedValue}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          aria-label={mergedLabels.inputAriaLabel}
        />

        <button
          type="button"
          className="rldrp-iconButton"
          onClick={() => setOpen((o) => !o)}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-label={mergedLabels.openCalendarAriaLabel}
        >
          <CalendarIcon />
        </button>

        {clearable && (range.start || range.end || inputValue) && (
          <button
            type="button"
            className="rldrp-inlineClear"
            onClick={() => {
              const cleared = { start: null, end: null };
              setRange(cleared);
              setInputValue("");
            }}
            aria-label={mergedLabels.clearDateRangeAriaLabel}
          >
            ×
          </button>
        )}
      </div>

      {open && (
        <div
          className="rldrp-popover"
          ref={popupRef}
          role="dialog"
          aria-label={mergedLabels.dialogAriaLabel}
          data-size={size}
          data-months={numberOfMonths}
          style={popoverStyle}
        >
          <Calendar
            value={range}
            onChange={(next) => {
              setRange(next);
              setInputValue(formatRange(next, locale, formatOptions));
              if (next.start && next.end) setOpen(false);
            }}
            locale={locale}
            weekStartsOn={weekStartsOn}
            numberOfMonths={numberOfMonths}
            minDate={minDate}
            maxDate={maxDate}
            isDateDisabled={isDateDisabled}
            shortcuts={shortcutList}
            shortcutPosition={shortcutPosition}
            size={size}
            labels={{
              closeButton: mergedLabels.closeButton,
              selectionEmpty: mergedLabels.selectionEmpty,
              selectionStart: mergedLabels.selectionStart,
              previousMonth: mergedLabels.previousMonth,
              nextMonth: mergedLabels.nextMonth,
            }}
            onShortcut={applyShortcut}
            onClose={() => setOpen(false)}
          />
        </div>
      )}
    </div>
  );
}
