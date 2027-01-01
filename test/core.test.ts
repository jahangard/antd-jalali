import dayjs from "dayjs";
import { describe, expect, it } from "vitest";
import config from "../src/core/generateJalaliConfig";
import { formatJalali, jalaliPresets, parseJalali, toJalali } from "../src";

const intl = new Intl.DateTimeFormat("en-US-u-ca-persian", { year: "numeric", month: "2-digit", day: "2-digit", timeZone: "UTC" });
const viaIntl = (d: Date) => {
  const p = Object.fromEntries(intl.formatToParts(d).map((x) => [x.type, x.value]));
  return `${p.year}/${p.month}/${p.day}`;
};
const j = (s: string) => parseJalali(s)!;
const f = (d: dayjs.Dayjs, p = "YYYY/MM/DD") => formatJalali(d, p);
const L = config.locale;

describe("calendar", () => {
  it("matches the platform Persian calendar for every day 1370-1440, both directions", () => {
    const bad: string[] = [];
    for (let t = Date.UTC(1991, 2, 21, 12); t < Date.UTC(2062, 2, 20); t += 864e5) {
      const iso = new Date(t).toISOString().slice(0, 10);
      const expected = viaIntl(new Date(t));
      if (f(dayjs(iso)) !== expected || j(expected)?.calendar("gregory").format("YYYY-MM-DD") !== iso) bad.push(iso);
    }
    expect(bad).toEqual([]);
  });

  it("clamps the day when month or year changes", () => {
    expect(f(config.addMonth(j("1403/06/31"), 1))).toBe("1403/07/30");
    expect(f(config.setMonth(j("1403/06/31"), 11))).toBe("1403/12/30");
    expect(f(config.addYear(j("1403/12/30"), 1))).toBe("1404/12/29");
    expect(f(config.addMonth(j("1405/01/15"), -2))).toBe("1404/11/15");
  });

  it("keeps the time and gives correct month ends", () => {
    const d = j("1405/10/11 23:45");
    expect(f(config.getEndDate(d), "YYYY/MM/DD HH:mm")).toBe("1405/10/30 23:45");
    expect(f(config.addMonth(d, 1), "HH:mm")).toBe("23:45");
  });

  it("numbers weeks from Saturday, across years", () => {
    for (let d = j("1398/01/01"); f(d) < "1410"; d = config.addDate(d, 1)) {
      const text = f(d, "gggg-ww");
      const first = L.parse("fa_IR", text, ["gggg-ww"])!;
      expect(f(first, "gggg-ww dddd")).toBe(`${text} شنبه`);
    }
  });
});

describe("format and parse", () => {
  it("formats the tokens antd uses", () => {
    const d = dayjs("2027-01-01T13:05:09");
    expect(f(d, "dddd D MMMM YYYY HH:mm:ss A")).toBe("جمعه 11 دی 1405 13:05:09 ب.ظ");
    expect(f(d, "YYYY-[Q]Q hh:mm")).toBe("1405-Q4 01:05");
    expect(formatJalali(d, "D MMMM", "en_US")).toBe("11 Dey");
  });

  it("round-trips picker formats", () => {
    for (const [text, pattern] of [["1405/10/11 13:05:09", "YYYY/MM/DD HH:mm:ss"], ["1405-فصل 4", "YYYY-[فصل] Q"],
      ["1405/10", "YYYY/MM"], ["11 دی 1405", "D MMMM YYYY"], ["01:05 ب.ظ", "hh:mm A"]]) {
      expect(f(L.parse("fa_IR", text, [pattern])!, pattern)).toBe(text);
    }
  });

  it("is forgiving about digits and separators, strict about dates", () => {
    expect(f(j("۱۴۰۵-۱-۵"))).toBe("1405/01/05");
    for (const bad of ["1404/12/30", "1405/13/01", "1405/07/31", "1405/1", "2026/01", "abc", ""]) expect(parseJalali(bad)).toBeNull();
  });
});

describe("helpers", () => {
  it("value.format() prints Jalali and valueOf() is unchanged", () => {
    const d = toJalali("2026-03-21T10:00:00");
    expect(d.format("YYYY/MM/DD")).toBe("1405/01/01");
    expect(d.valueOf()).toBe(dayjs("2026-03-21T10:00:00").valueOf());
  });

  it("does not change plain dayjs values", () => {
    expect(dayjs("2026-03-21").format("YYYY-MM-DD")).toBe("2026-03-21");
  });

  it("stays correct when the legacy global calendar is on", () => {
    dayjs.calendar("jalali");
    try {
      expect(f(config.addMonth(j("1405/01/31"), 6))).toBe("1405/07/30");
      expect(f(config.getFixedDate("2026-03-21"))).toBe("1405/01/01");
    } finally {
      dayjs.calendar("gregory");
    }
  });

  it("builds presets", () => {
    const presets = jalaliPresets("fa", "2027-01-01T15:00:00");
    expect(presets.map((p) => `${p.label} ${f(p.value[0])} ${f(p.value[1])}`)).toMatchSnapshot();
  });
});
