# antd-jalali

Jalali (Persian / Shamsi) `DatePicker`, `RangePicker`, `TimePicker` and `Calendar` for **Ant Design 6**.

## Install

This is an independently maintained fork of [saeedrahimi/antd-jalali](https://github.com/saeedrahimi/antd-jalali), based on v2.0.1 and updated to Ant Design 6 by **[Mehdi Jahangard](https://github.com/jahangard)**.

Version 3.0.0 is distributed as source on GitHub. To build the package locally:

```bash
git clone https://github.com/jahangard/antd-jalali.git
cd antd-jalali
npm ci
npm run build:lib
npm pack
```

In your application, install the resulting tarball (adjust the path):

```bash
npm install /path/to/jahangard-antd-jalali-3.0.0.tgz antd dayjs
```

| antd | compatible release |
| ---- | ----------- |
| 6.x  | This fork (3.x) |
| 5.x  | Upstream 2.x |
| 4.x  | Upstream 1.4.x |

## Quick start

```tsx
import { JalaliProvider, DatePicker, RangePicker, TimePicker, Calendar, jalaliPresets } from "@jahangard/antd-jalali";

export default () => (
  <JalaliProvider>
    <DatePicker onChange={(date) => console.log(date?.format("YYYY/MM/DD"), date?.toISOString())} />
    <RangePicker presets={jalaliPresets()} />
    <TimePicker />
    <TimePicker.RangePicker />
    <Calendar />
  </JalaliProvider>
);
```

`JalaliProvider` is antd's `ConfigProvider` with the Persian locale and RTL; it accepts all the same props
(`theme`, `direction`, …). It is optional. With your own `ConfigProvider`, pass `locale={jalaliLocale}`.
Without a Persian locale the calendar is still Jalali, with Latin month names.

No global setup is needed, and antd's own Gregorian `DatePicker` is not affected.

## Values

Values are ordinary Day.js objects. `format()` prints Jalali; `valueOf()`, `toISOString()` and `toDate()`
are the usual instant, so send those to your server.

```ts
import { toJalali, formatJalali, parseJalali } from "@jahangard/antd-jalali";

<DatePicker defaultValue={toJalali("2026-03-21")} />;  // shows 1405/01/01
formatJalali(new Date(), "dddd D MMMM YYYY");          // "جمعه 11 دی 1405"
parseJalali("۱۴۰۵/۱/۵")?.toISOString();                // null if not a real date
value.calendar("gregory").format("YYYY-MM-DD");        // Gregorian string
```

For date arithmetic on a picked value, switch to Gregorian first (`value.calendar("gregory")`).
Jalali month and year arithmetic in `jalaliday` has known edge-case errors.

## Also included

- `jalaliPresets(locale?, now?)`: today, yesterday, this week, last 7 / 30 days, this and last month, quarter, year.
- Typing accepts Persian or Arabic digits, `1405/1/5`, and `/ - .` as separators.
- `toPersianDigits`, `toEnglishDigits`, `jalaliLocale`, `generateJalaliConfig` (to build your own picker).
- Weeks start on Saturday; week 1 contains 1 Farvardin.

Persian digits in the calendar itself come from your font (for example a `FaNum` build of Vazirmatn).

## Migrating from 2.x

- `import { DatePicker, Calendar, TimePicker } from "@jahangard/antd-jalali"` uses the new scoped package name.
- Remove `<JalaliLocaleListener />` and `dayjs.calendar("jalali")`. The listener still exists, but is deprecated.
- The default Persian display format with `jalaliLocale` is `YYYY/MM/DD`.
- `dayjs` is now a peer dependency. `jalaliday` is upgraded to 3.x (`jalaliday/dayjs`).

## Notes

- CommonJS use (SSR, Jest) needs Node 20.19+ or 22.12+, because `jalaliday` 3 is ESM only.
- `value.format()` on a picked value does not preserve a custom zone set with the Day.js `timezone` plugin.

## Development

```bash
npm run dev        # demo
npm test
npm run build:lib
```

## Credits and contributors

- **Saeed Rahimi** — original author of antd-jalali.
- **Mehdi Jahangard** — Ant Design 6 compatibility, fixes, and maintainer of this fork.

<a href="https://github.com/jahangard"><img src="https://github.com/jahangard.png" width="60" alt="Mehdi Jahangard"/></a>

Original project contributors:


<a href="https://github.com/saeedrahimi"><img src="https://github.com/saeedrahimi.png" width="60" alt="saeedrahimi"/></a>
<a href="https://github.com/masoudit"><img src="https://github.com/masoudit.png" width="60" alt="masoudit"/></a>
<a href="https://github.com/hamidrezaghanbari"><img src="https://github.com/hamidrezaghanbari.png" width="60" alt="hamidrezaghanbari"/></a>
<a href="https://github.com/mohas"><img src="https://github.com/mohas.png" width="60" alt="mohas"/></a>

## License

[MIT](LICENSE). Original authorship and contributor credit are retained.
