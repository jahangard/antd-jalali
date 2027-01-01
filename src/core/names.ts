export const FA = {
  months: "فروردین_اردیبهشت_خرداد_تیر_مرداد_شهریور_مهر_آبان_آذر_دی_بهمن_اسفند".split("_"),
  // Sunday first, same order as Date#getDay
  weekdays: "یک‌شنبه_دوشنبه_سه‌شنبه_چهارشنبه_پنج‌شنبه_جمعه_شنبه".split("_"),
  weekdaysMin: "ی_د_س_چ_پ_ج_ش".split("_"),
  meridiem: ["ق.ظ", "ب.ظ"],
};

export const LATIN = {
  months: "Farvardin_Ordibehesht_Khordad_Tir_Mordad_Shahrivar_Mehr_Aban_Azar_Dey_Bahman_Esfand".split("_"),
  weekdays: "Sunday_Monday_Tuesday_Wednesday_Thursday_Friday_Saturday".split("_"),
  weekdaysMin: "Su_Mo_Tu_We_Th_Fr_Sa".split("_"),
  meridiem: ["AM", "PM"],
};

/** `fa_IR`, `fa-IR` and `fa` are Persian; every other locale gets Latin names. */
export const namesOf = (locale?: string) => (/^fa([_-]|$)/i.test(locale ?? "fa") ? FA : LATIN);

/** Converts Persian and Arabic-Indic digits to ASCII. */
export const toEnglishDigits = (text: string) =>
  text.replace(/[۰-۹٠-٩]/g, (d) => String(d.charCodeAt(0) & 0xf));

export const toPersianDigits = (text: string | number) =>
  String(text).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
