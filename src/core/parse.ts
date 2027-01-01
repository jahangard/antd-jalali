import dayjs, { type Dayjs } from "dayjs";
import { addDays, isValidParts, jalali, partsOf, startOfWeek, weekOf, withParts } from "./calendar";
import { FA, LATIN, toEnglishDigits } from "./names";

const TOKENS = /\[([^\]]*)\]|YYYY|YY|MMMM|MMM|MM|M|DD|D|HH|H|hh|h|mm|m|ss|s|SSS|gggg|wo|Wo|ww|w|Q|A|a/g;
const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const oneOf = (list: string[]) => `(${[...list].sort((a, b) => b.length - a.length).map(escapeRegExp).join("|")})`;

const MONTHS = [...FA.months, ...LATIN.months];
const MERIDIEM = [...FA.meridiem, ...LATIN.meridiem, "am", "pm"];

/**
 * Parses Jalali text. Accepts Persian digits, one- or two-digit month/day, and `/`, `-` or `.`
 * interchangeably. Returns null for anything that is not a real date.
 */
export const parse = (text: string, pattern: string): Dayjs | null => {
  const input = toEnglishDigits(text).trim();
  const keys: string[] = [];
  let source = "";
  let last = 0;
  const addLiteral = (literal: string) => {
    source += literal.split(/[/\-.]/).map(escapeRegExp).join("[/\\-.]");
  };

  for (const match of pattern.matchAll(TOKENS)) {
    const [token, literal] = match;
    addLiteral(pattern.slice(last, match.index));
    last = match.index! + token.length;
    if (literal !== undefined) {
      source += escapeRegExp(literal);
      continue;
    }
    keys.push(token);
    if (token === "YYYY" || token === "gggg") source += "(\\d{4})";
    else if (token === "SSS") source += "(\\d{3})";
    else if (token === "YY") source += "(\\d{2})";
    else if (token === "MMMM" || token === "MMM") source += oneOf(MONTHS);
    else if (token === "A" || token === "a") source += oneOf(MERIDIEM);
    else if (token === "Q") source += "([1-4])";
    else source += "(\\d{1,2})";
  }
  addLiteral(pattern.slice(last));

  const result = new RegExp(`^${source}$`, "i").exec(input);
  if (!result || !keys.length) return null;

  const now = dayjs().calendar("gregory");
  let year: number | undefined;
  let month: number | undefined;
  let day: number | undefined;
  let week: number | undefined;
  let hour = 0, minute = 0, second = 0, ms = 0;
  let pm: boolean | undefined;

  keys.forEach((key, i) => {
    const raw = result[i + 1];
    const n = Number(raw);
    switch (key) {
      case "YYYY":
      case "gggg": year = n; break;
      case "YY": year = (n < 70 ? 1400 : 1300) + n; break;
      case "MMMM":
      case "MMM": month = MONTHS.findIndex((m) => m.toLowerCase() === raw.toLowerCase()) % 12; break;
      case "MM":
      case "M": month = n - 1; break;
      case "DD":
      case "D": day = n; break;
      case "Q": month = (n - 1) * 3; break;
      case "wo":
      case "Wo":
      case "ww":
      case "w": week = n; break;
      case "HH": case "H": case "hh": case "h": hour = n; break;
      case "mm": case "m": minute = n; break;
      case "ss": case "s": second = n; break;
      case "SSS": ms = n; break;
      default: pm = raw === FA.meridiem[1] || raw.toLowerCase() === "pm";
    }
  });

  if (pm !== undefined) {
    if (hour < 1 || hour > 12) return null;
    hour = (hour % 12) + (pm ? 12 : 0);
  }
  if (hour > 23 || minute > 59 || second > 59) return null;

  const base = now.hour(hour).minute(minute).second(second).millisecond(ms);
  const timeOnly = year === undefined && month === undefined && day === undefined && week === undefined;
  if (timeOnly) return jalali(base);

  if (week !== undefined) {
    if (year === undefined) return null;
    const first = startOfWeek(withParts(base, { year, month: 0, day: 1 }));
    const date = addDays(first, (week - 1) * 7);
    const found = weekOf(date);
    return found.week === week && found.year === year ? date : null;
  }

  const current = partsOf(now);
  const parts = { year: year ?? current.year, month: month ?? 0, day: day ?? 1 };
  if (year === undefined && month === undefined) parts.month = current.month;
  return isValidParts(parts) ? withParts(base, parts) : null;
};
