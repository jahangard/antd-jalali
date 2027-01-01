"use client";
import * as React from "react";
import type { Dayjs } from "dayjs";
import { ConfigProvider, type ConfigProviderProps } from "antd";
import generatePickerModule, { type PickerProps } from "antd/es/date-picker/generatePicker/index.js";
import generateCalendarModule from "antd/es/calendar/generateCalendar.js";
import faModule from "antd/es/locale/fa_IR.js";
import generateJalaliConfig from "./core/generateJalaliConfig";
import { interop } from "./core/interop";

const generatePicker = interop(generatePickerModule);
const generateCalendar = interop(generateCalendarModule);
const fa_IR = interop(faModule);

export const DatePicker = generatePicker<Dayjs>(generateJalaliConfig);
export const RangePicker = DatePicker.RangePicker;
export const Calendar = generateCalendar<Dayjs>(generateJalaliConfig);

export type TimePickerProps = Omit<PickerProps<Dayjs>, "picker">;

const SingleTimePicker = React.forwardRef<React.ComponentRef<typeof DatePicker.TimePicker>, TimePickerProps>(
  (props, ref) => <DatePicker.TimePicker {...(props as object)} ref={ref} />
);
SingleTimePicker.displayName = "TimePicker";

const TimeRangePicker = (props: Omit<React.ComponentProps<typeof RangePicker>, "picker">) => (
  <RangePicker {...props} picker="time" />
);

export const TimePicker = Object.assign(SingleTimePicker, { RangePicker: TimeRangePicker });

/** Persian antd locale with the usual Iranian `1405/01/31` date style. */
export const jalaliLocale: NonNullable<ConfigProviderProps["locale"]> = {
  ...fa_IR,
  DatePicker: {
    ...fa_IR.DatePicker!,
    lang: {
      ...fa_IR.DatePicker!.lang,
      fieldDateFormat: "YYYY/MM/DD",
      fieldDateTimeFormat: "YYYY/MM/DD HH:mm:ss",
      fieldMonthFormat: "YYYY/MM",
      fieldWeekFormat: "gggg-ww",
      fieldQuarterFormat: "YYYY-[فصل] Q",
      monthBeforeYear: true,
    },
  },
};

/** One wrapper for a Persian app: locale and RTL. Any `ConfigProvider` prop can override. */
export const JalaliProvider = ({ children, ...props }: ConfigProviderProps) => (
  <ConfigProvider locale={jalaliLocale} direction="rtl" {...props}>
    {children}
  </ConfigProvider>
);
