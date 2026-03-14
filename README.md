# react-lite-daterange

A lightweight React date range picker for dashboards, forms, and admin panels.

[![npm version](https://img.shields.io/npm/v/react-lite-daterange.svg)](https://www.npmjs.com/package/react-lite-daterange)
[![npm downloads](https://img.shields.io/npm/dm/react-lite-daterange.svg)](https://www.npmjs.com/package/react-lite-daterange)
[![license: MIT](https://img.shields.io/badge/license-MIT-green.svg)](./LICENSE)

- Zero runtime dependencies
- Controlled and uncontrolled usage
- Built-in shortcuts
- Min/max date support
- Custom disabled dates
- Locale-aware display formatting
- TypeScript support
- Easy to style

## Why choose react-lite-daterange?

`react-lite-daterange` is built for apps that need a simple, lightweight, customizable date range picker without pulling in a large dependency tree.

It works well for:

- admin dashboards
- order filters
- booking forms
- reporting interfaces
- analytics date ranges

## Best for

- Admin dashboard filters
- Order and invoice date ranges
- Booking and reservation forms
- Internal tools
- Lightweight React apps

## Features

- Date range selection
- 1 to 4 month calendar views
- Built-in shortcuts
- Custom shortcuts
- Enable or disable shortcut groups
- Controlled and uncontrolled usage
- Min/max date support
- Custom disabled dates
- Locale-aware display formatting
- Custom week start
- Clearable input
- TypeScript types included
- Bundled styles
- Zero runtime dependencies

## Common use cases

- Filter orders by date range
- Search invoices by billing period
- Select booking or reservation dates
- Power analytics dashboards
- Build internal admin panels

## When this package may not be the best fit

This package is optimized for lightweight date range selection in React apps.

You may want a different solution if you need:

- time picking
- highly complex scheduling
- mobile-native date pickers
- full booking calendar workflows

## Why use this instead of a heavier picker?

Choose `react-lite-daterange` when you want:

- a small API surface
- zero runtime dependencies
- easy styling
- a date range picker focused on filters, forms, and dashboards

## Installation

```bash
npm install react-lite-daterange
```

## Basic usage

```tsx
import { useState } from "react";
import { DateRangeInput, type DateRange } from "react-lite-daterange";

export default function App() {
  const [range, setRange] = useState<DateRange>({
    start: null,
    end: null,
  });

  return (
    <DateRangeInput
      value={range}
      onChange={setRange}
      locale="en-US"
      weekStartsOn={1}
      numberOfMonths={2}
      placeholder="Select date range"
      clearable
    />
  );
}
```

## Controlled usage

```tsx
import { useState } from "react";
import { DateRangeInput, type DateRange } from "react-lite-daterange";

export default function ControlledExample() {
  const [range, setRange] = useState<DateRange>({
    start: new Date(),
    end: null,
  });

  return (
    <DateRangeInput
      value={range}
      onChange={setRange}
      numberOfMonths={2}
      clearable
    />
  );
}
```

## Uncontrolled usage

```tsx
import { DateRangeInput } from "react-lite-daterange";

export default function UncontrolledExample() {
  return (
    <DateRangeInput
      defaultValue={{
        start: new Date(),
        end: null,
      }}
      numberOfMonths={2}
      clearable
    />
  );
}
```

## With shortcuts

```tsx
import { DateRangeInput } from "react-lite-daterange";

export default function ShortcutsExample() {
  return (
    <DateRangeInput
      numberOfMonths={2}
      showShortcuts
      shortcutPosition="left"
      enabledShortcutIds={["today", "last7Days", "last30Days", "thisMonth"]}
    />
  );
}
```

## With custom disabled dates

```tsx
import { DateRangeInput } from "react-lite-daterange";

export default function DisabledDatesExample() {
  return (
    <DateRangeInput
      isDateDisabled={(date) => {
        const day = date.getDay();
        return day === 0 || day === 6;
      }}
      numberOfMonths={2}
    />
  );
}
```

## With min and max dates

```tsx
import { DateRangeInput } from "react-lite-daterange";

export default function MinMaxExample() {
  return (
    <DateRangeInput
      minDate={new Date(2025, 0, 1)}
      maxDate={new Date(2025, 11, 31)}
      numberOfMonths={2}
    />
  );
}
```

## Props

| Prop                  | Type                              | Description                                |
| --------------------- | --------------------------------- | ------------------------------------------ |
| `value`               | `DateRange`                       | Controlled value                           |
| `defaultValue`        | `DateRange`                       | Initial uncontrolled value                 |
| `onChange`            | `(range: DateRange) => void`      | Called when the selected range changes     |
| `locale`              | `string`                          | Locale used for display formatting         |
| `weekStartsOn`        | `0 \| 1 \| 2 \| 3 \| 4 \| 5 \| 6` | First day of the week                      |
| `numberOfMonths`      | `1 \| 2 \| 3 \| 4`                | Number of visible calendar months          |
| `minDate`             | `Date`                            | Minimum selectable date                    |
| `maxDate`             | `Date`                            | Maximum selectable date                    |
| `isDateDisabled`      | `(date: Date) => boolean`         | Disable specific dates                     |
| `shortcuts`           | `DateRangeShortcut[]`             | Custom shortcuts                           |
| `enabledShortcutIds`  | `string[]`                        | Restrict visible shortcuts to selected ids |
| `disabledShortcutIds` | `string[]`                        | Hide specific shortcut ids                 |
| `showShortcuts`       | `boolean`                         | Show or hide shortcuts panel               |
| `shortcutPosition`    | `"left" \| "bottom"`              | Shortcuts layout position                  |
| `size`                | `"sm" \| "md" \| "lg"`            | Input size                                 |
| `placeholder`         | `string`                          | Custom placeholder text                    |
| `formatOptions`       | `Intl.DateTimeFormatOptions`      | Formatting options for displayed dates     |
| `clearable`           | `boolean`                         | Show clear action                          |

## Typed input format

By default, typed input follows the `MM/DD/YYYY – MM/DD/YYYY` pattern.

Displayed dates are formatted using the provided locale and `Intl.DateTimeFormat`.

## Styling

You can also override the default styles in your own CSS to match your app or design system.

## Accessibility

`react-lite-daterange` is designed to be simple and easy to integrate into desktop-first business apps, dashboards, and internal tools.

If accessibility is a priority for your project, document your supported keyboard interactions and test with screen readers before production use.

## Links

- Website: https://your-website.com
- Documentation: https://your-website.com/docs
- Playground: https://your-website.com/playground
- npm: https://www.npmjs.com/package/react-lite-daterange
- GitHub: https://github.com/yourname/react-lite-daterange

## License

MIT
