import { expect, it } from "vitest";
import { formatJalali, parseJalali, toJalali } from "../src";

it("README examples", () => {
  expect(toJalali("2026-03-21").format("YYYY/MM/DD")).toBe("1405/01/01");
  expect(formatJalali("2027-01-01T12:00", "dddd D MMMM YYYY")).toBe("جمعه 11 دی 1405");
  expect(parseJalali("۱۴۰۵/۱/۵")?.calendar("gregory").format("YYYY-MM-DD")).toBe("2026-03-25");
});
