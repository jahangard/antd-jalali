import dayjs, { type ConfigType, type Dayjs } from "dayjs";
import { addDays, addMonths, gregorian, jalali, partsOf, startOfWeek, withParts } from "./core/calendar";
import { format } from "./core/format";
import { parse } from "./core/parse";
import { namesOf } from "./core/names";

/** Anything Day.js understands, read as a Gregorian date (ISO string, Date, timestamp, Dayjs). */
export const toJalali = (date?: ConfigType): Dayjs => jalali(dayjs(date));

/** `formatJalali("2026-03-21")` → `"1405/01/01"` */
export const formatJalali = (date: ConfigType, pattern = "YYYY/MM/DD", locale = "fa") =>
  format(dayjs(date), pattern, locale);

/** `parseJalali("۱۴۰۵/۱/۱")` → Dayjs, or null when the text is not a real Jalali date. */
export const parseJalali = (text: string, pattern?: string): Dayjs | null => {
  if (pattern) return parse(text, pattern);
  return parse(text, "YYYY/MM/DD") ?? parse(text, "YYYY/MM/DD HH:mm") ?? parse(text, "YYYY/MM/DD HH:mm:ss");
};

export interface RangePreset {
  label: string;
  value: [Dayjs, Dayjs];
}

/** Ready-made `presets` for `DatePicker.RangePicker`, computed from today on each call. */
export const jalaliPresets = (locale = "fa", now: ConfigType = undefined): RangePreset[] => {
  const today = jalali(gregorian(dayjs(now)).startOf("day"));
  const end = (d: Dayjs) => jalali(gregorian(d).endOf("day"));
  const p = partsOf(today);
  const month = withParts(today, { ...p, day: 1 });
  const quarter = withParts(today, { ...p, month: p.month - (p.month % 3), day: 1 });
  const year = withParts(today, { year: p.year, month: 0, day: 1 });
  const week = startOfWeek(today);
  const fa = namesOf(locale) === namesOf("fa");
  const preset = (faLabel: string, enLabel: string, from: Dayjs, to: Dayjs): RangePreset => ({
    label: fa ? faLabel : enLabel,
    value: [from, end(to)],
  });

  return [
    preset("امروز", "Today", today, today),
    preset("دیروز", "Yesterday", addDays(today, -1), addDays(today, -1)),
    preset("هفته جاری", "This week", week, addDays(week, 6)),
    preset("۷ روز گذشته", "Last 7 days", addDays(today, -6), today),
    preset("۳۰ روز گذشته", "Last 30 days", addDays(today, -29), today),
    preset("ماه جاری", "This month", month, addDays(addMonths(month, 1), -1)),
    preset("ماه قبل", "Last month", addMonths(month, -1), addDays(month, -1)),
    preset("فصل جاری", "This quarter", quarter, addDays(addMonths(quarter, 3), -1)),
    preset("سال جاری", "This year", year, addDays(addMonths(year, 12), -1)),
  ];
};
