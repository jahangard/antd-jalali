import dayjs, { type Dayjs } from "dayjs";
import weekday from "dayjs/plugin/weekday.js";
import localeData from "dayjs/plugin/localeData.js";
import type { GenerateConfig } from "@rc-component/picker/generate";
import {
  addDays, addMonths, addYears, gregorian, jalali, monthLength, partsOf, startOfWeek, weekOf, withParts,
} from "./calendar";
import { format } from "./format";
import { namesOf } from "./names";
import { parse } from "./parse";

// antd itself expects these to be available on values.
dayjs.extend(weekday);
dayjs.extend(localeData);

const generateJalaliConfig: GenerateConfig<Dayjs> = {
  getNow: () => {
    const now = dayjs() as Dayjs & { tz?: () => Dayjs };
    return jalali(typeof now.tz === "function" ? now.tz() : now);
  },
  // The input is a Gregorian `YYYY-MM-DD` string used internally by the picker.
  getFixedDate: (text) => {
    const [y, m, d] = text.split("-").map(Number);
    return jalali(gregorian(dayjs()).startOf("day").date(1).year(y).month(m - 1).date(d));
  },
  getEndDate: (date) => {
    const p = partsOf(date);
    return withParts(date, { ...p, day: monthLength(p.year, p.month) });
  },
  getWeekDay: (date) => gregorian(date).day(),

  getYear: (date) => partsOf(date).year,
  getMonth: (date) => partsOf(date).month,
  getDate: (date) => partsOf(date).day,
  getHour: (date) => date.hour(),
  getMinute: (date) => date.minute(),
  getSecond: (date) => date.second(),
  getMillisecond: (date) => date.millisecond(),

  addYear: addYears,
  addMonth: addMonths,
  addDate: addDays,
  setYear: (date, year) => withParts(date, { ...partsOf(date), year }),
  setMonth: (date, month) => withParts(date, { ...partsOf(date), month }),
  setDate: (date, day) => {
    const p = partsOf(date);
    return addDays(date, day - p.day);
  },
  setHour: (date, hour) => jalali(gregorian(date).hour(hour)),
  setMinute: (date, minute) => jalali(gregorian(date).minute(minute)),
  setSecond: (date, second) => jalali(gregorian(date).second(second)),
  setMillisecond: (date, ms) => jalali(gregorian(date).millisecond(ms)),

  isAfter: (a, b) => a.valueOf() > b.valueOf(),
  isValidate: (date) => date.isValid(),

  locale: {
    getWeekFirstDay: () => 6,
    getWeekFirstDate: (_, date) => startOfWeek(date),
    getWeek: (_, date) => weekOf(date).week,
    getShortWeekDays: (locale) => namesOf(locale).weekdaysMin,
    getShortMonths: (locale) => namesOf(locale).months,
    format: (locale, date, pattern) => format(date, pattern, locale),
    parse: (_, text, patterns) => {
      for (const pattern of patterns) {
        const date = parse(text, pattern);
        if (date) return date;
      }
      return null;
    },
  },
};

export default generateJalaliConfig;
