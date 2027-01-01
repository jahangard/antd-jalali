import { useContext, useEffect } from "react";
import { ConfigProvider } from "antd";
import dayjs from "dayjs";
import "./core/calendar";

/**
 * @deprecated The components no longer need this. It is kept for apps that relied on every
 * `dayjs()` switching to the Jalali calendar under a Persian locale (a global side effect).
 */
export const useJalaliLocaleListener = () => {
  const { locale } = useContext(ConfigProvider.ConfigContext);
  useEffect(() => {
    dayjs.calendar(locale?.locale?.startsWith("fa") ? "jalali" : "gregory");
  }, [locale]);
};

/** @deprecated See `useJalaliLocaleListener`. */
export const JalaliLocaleListener = () => {
  useJalaliLocaleListener();
  return null;
};
