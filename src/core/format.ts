import type { Dayjs } from "dayjs";
import { gregorian, partsOf, weekOf } from "./calendar";
import { namesOf } from "./names";

const TOKENS = /\[([^\]]*)\]|YYYY|YY|MMMM|MMM|MM|Mo|M|Do|DD|D|dddd|ddd|dd|d|gggg|gg|wo|Wo|ww|w|Q|A|a/g;
const pad = (n: number) => String(n).padStart(2, "0");

/** Formats a date in the Jalali calendar. Time and zone tokens are left to Day.js. */
export const format = (date: Dayjs, pattern: string, locale = "fa"): string => {
  const g = gregorian(date);
  if (!g.isValid()) return "Invalid Date";
  const names = namesOf(locale);
  const { year, month, day } = partsOf(g);

  const escaped = pattern.replace(TOKENS, (token, literal?: string) => {
    if (literal !== undefined) return token;
    const value = (() => {
      switch (token) {
        case "YYYY": return String(year);
        case "YY": return pad(year % 100);
        case "MMMM":
        case "MMM": return names.months[month];
        case "MM": return pad(month + 1);
        case "Mo":
        case "M": return String(month + 1);
        case "DD": return pad(day);
        case "Do":
        case "D": return String(day);
        case "dddd":
        case "ddd": return names.weekdays[g.day()];
        case "dd": return names.weekdaysMin[g.day()];
        case "d": return String(g.day());
        case "gggg": return String(weekOf(g).year);
        case "gg": return pad(weekOf(g).year % 100);
        case "wo":
        case "Wo":
        case "w": return String(weekOf(g).week);
        case "ww": return pad(weekOf(g).week);
        case "Q": return String(Math.floor(month / 3) + 1);
        default: return names.meridiem[g.hour() < 12 ? 0 : 1];
      }
    })();
    return `[${value}]`;
  });

  return g.format(escaped);
};
