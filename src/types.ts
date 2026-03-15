/**
 * Represents a selected date range.
 *
 * `start` and `end` can be `null` when the range is empty
 * or only partially selected.
 */
export type DateRange = {
  start: Date | null;
  end: Date | null;
};

/**
 * Context passed to a shortcut resolver.
 *
 * Use this object to generate date ranges relative to the
 * current date, locale, and configured start of week.
 */
export type ShortcutContext = {
  /** Current date used as the reference point for shortcut calculations. */
  now: Date;

  /** Active locale used by the date picker, for example `en-US`. */
  locale: string;

  /** First day of the week, where `0` = Sunday and `6` = Saturday. */
  weekStartsOn: 0 | 1 | 2 | 3 | 4 | 5 | 6;
};

/**
 * Describes a predefined shortcut option shown in the picker.
 */
export type Shortcut = {
  /** Unique shortcut identifier. Used for matching, enabling, and disabling. */
  id: string;

  /** Label displayed in the UI. */
  label: string;

  /**
   * Returns the date range that should be applied when the shortcut is selected.
   */
  getValue: (ctx: ShortcutContext) => DateRange;
};

/** Supported size variants for the date picker UI. */
export type CalendarSize = "small" | "medium" | "large" | "xlarge";

/** Supported positions for rendering the shortcuts block. */
export type ShortcutPosition = "top" | "bottom" | "left" | "right";

export type DateRangePickerLabels = {
  closeButton?: string;
  selectionEmpty?: string;
  selectionStart?: string;
  previousMonth?: string;
  nextMonth?: string;
  inputAriaLabel?: string;
  openCalendarAriaLabel?: string;
  clearDateRangeAriaLabel?: string;
  dialogAriaLabel?: string;
  placeholder?: string;
};

export type ShortcutLabels = Partial<Record<string, string>>;

/**
 * Public props for the date range picker component.
 */
export type DateRangePickerProps = {
  /**
   * Controlled value.
   *
   * When provided, the component state is controlled externally.
   */
  value?: DateRange;

  /**
   * Initial value for uncontrolled usage.
   *
   * Ignored when `value` is provided.
   */
  defaultValue?: DateRange;

  /**
   * Called whenever the selected range changes.
   */
  onChange?: (next: DateRange) => void;

  /**
   * Locale used for formatting and localization.
   *
   * Example: `en-US`, `de-DE`.
   */
  locale?: string;

  /**
   * First day of the week, where `0` = Sunday and `6` = Saturday.
   */
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;

  /**
   * Number of calendar months displayed at the same time.
   */
  numberOfMonths: 1 | 2 | 3 | 4;

  /**
   * Minimum selectable date.
   *
   * Dates before this value are treated as unavailable.
   */
  minDate?: Date;

  /**
   * Maximum selectable date.
   *
   * Dates after this value are treated as unavailable.
   */
  maxDate?: Date;

  /**
   * Custom predicate for disabling individual dates.
   *
   * Return `true` to mark a date as unavailable.
   */
  isDateDisabled?: (date: Date) => boolean;

  /**
   * Custom shortcut definitions.
   */
  shortcuts?: Shortcut[];

  /**
   * Override shortcut labels by shortcut id.
   *
   * Useful for translations or custom wording without rewriting
   * the full shortcut objects.
   *
   * Example:
   * {
   *   today: "Heute",
   *   last7Days: "Letzte 7 Tage"
   * }
   */
  shortcutLabels?: ShortcutLabels;

  /**
   * Restricts visible shortcuts to the provided shortcut ids.
   */
  enabledShortcutIds?: string[];

  /**
   * Hides shortcuts matching the provided shortcut ids.
   */
  disabledShortcutIds?: string[];

  /**
   * Controls whether the shortcuts area is rendered.
   */
  showShortcuts?: boolean;

  /**
   * Position of the shortcuts area relative to the calendar.
   */
  shortcutPosition?: ShortcutPosition;

  /**
   * Visual size variant of the date picker.
   */
  size?: CalendarSize;

  /**
   * Placeholder text shown when no range is selected.
   *
   * If omitted, the placeholder from `labels.placeholder` is used.
   */
  placeholder?: string;

  /**
   * Formatting options passed to `Intl.DateTimeFormat`.
   */
  formatOptions?: Intl.DateTimeFormatOptions;

  /**
   * Whether the current selection can be cleared by the user.
   */
  clearable?: boolean;

  /**
   * Custom UI labels used throughout the picker.
   */
  labels?: DateRangePickerLabels;
};
