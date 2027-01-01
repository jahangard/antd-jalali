import dayjs, { type Dayjs } from "dayjs";
import advancedFormat from "dayjs/plugin/advancedFormat.js";
import jalaliday from "jalaliday/dayjs";
import { isValidJalaaliDate, jalaaliMonthLength, toGregorian, toJalaali } from "jalaali-js";
import { interop } from "./interop";

dayjs.extend(interop(advancedFormat));
// Only so that `value.format()` on picker values prints Jalali dates.
// All calendar arithmetic is done here, on Gregorian instances.
dayjs.extend(interop(jalaliday));

export interface JalaliParts {
  year: number;
  /** 0 = Farvardin */
  month: number;
  day: number;
}

export const gregorian = (date: Dayjs): Dayjs => date.calendar("gregory");
export const jalali = (date: Dayjs): Dayjs => date.calendar("jalali");

export const partsOf = (date: Dayjs): JalaliParts => {
  const g = gregorian(date);
  const { jy, jm, jd } = toJalaali(g.year(), g.month() + 1, g.date());
  return { year: jy, month: jm - 1, day: jd };
};

export const monthLength = (year: number, month: number) => jalaaliMonthLength(year, month + 1);

export const isValidParts = ({ year, month, day }: JalaliParts) =>
  isValidJalaaliDate(year, month + 1, day);

/** Puts a Jalali day on `base`, keeping its time. Month overflows into years; day is clamped. */
export const withParts = (base: Dayjs, { year, month, day }: JalaliParts): Dayjs => {
  const y = year + Math.floor(month / 12);
  const m = ((month % 12) + 12) % 12;
  const { gy, gm, gd } = toGregorian(y, m + 1, Math.min(day, monthLength(y, m)));
  return jalali(gregorian(base).date(1).year(gy).month(gm - 1).date(gd));
};

export const addDays = (date: Dayjs, diff: number) => jalali(gregorian(date).add(diff, "day"));

export const addMonths = (date: Dayjs, diff: number) => {
  const p = partsOf(date);
  return withParts(date, { ...p, month: p.month + diff });
};

export const addYears = (date: Dayjs, diff: number) => {
  const p = partsOf(date);
  return withParts(date, { ...p, year: p.year + diff });
};

/** Saturday */
export const startOfWeek = (date: Dayjs) => addDays(date, -((gregorian(date).day() + 1) % 7));

/** Week 1 is the week containing 1 Farvardin. A week belongs to the year its Friday is in. */
export const weekOf = (date: Dayjs) => {
  const start = startOfWeek(date);
  const year = partsOf(addDays(start, 6)).year;
  const first = startOfWeek(withParts(date, { year, month: 0, day: 1 }));
  const days = Math.round(
    (gregorian(start).startOf("day").valueOf() - gregorian(first).startOf("day").valueOf()) / 864e5
  );
  return { week: Math.round(days / 7) + 1, year };
};
