import React from "react";
import { Card, ConfigProvider, Flex, Form, Segmented, Typography } from "antd";
import en_US from "antd/locale/en_US";
import {
  Calendar, DatePicker, JalaliProvider, RangePicker, TimePicker, jalaliLocale, jalaliPresets, toJalali,
} from "./index";

const App = () => {
  const [lang, setLang] = React.useState<"fa" | "en">("fa");
  const [value, setValue] = React.useState(() => toJalali());
  const fa = lang === "fa";

  return (
    <Flex vertical gap={16} style={{ maxWidth: 760, margin: "24px auto", padding: 16 }}>
      <Typography.Title level={3}>Ant Design 6 Jalali</Typography.Title>
      <Segmented value={lang} onChange={setLang} options={["fa", "en"]} />
      <JalaliProvider locale={fa ? jalaliLocale : en_US} direction={fa ? "rtl" : "ltr"}>
        <Card>
          <Form layout="vertical">
            <Form.Item label="DatePicker"><DatePicker id="date" value={value} onChange={(v) => v && setValue(v)} /></Form.Item>
            <Form.Item label="DateTime"><DatePicker id="datetime" showTime /></Form.Item>
            <Form.Item label="RangePicker"><RangePicker id={{ start: "from", end: "to" }} presets={jalaliPresets(lang)} /></Form.Item>
            <Form.Item label="Week / Month / Quarter / Year">
              <Flex gap={8} wrap>
                <DatePicker id="week" picker="week" />
                <DatePicker id="month" picker="month" />
                <DatePicker id="quarter" picker="quarter" />
                <DatePicker id="year" picker="year" />
              </Flex>
            </Form.Item>
            <Form.Item label="TimePicker"><TimePicker id="time" /></Form.Item>
          </Form>
          <Calendar value={value} onChange={setValue} />
        </Card>
      </JalaliProvider>
      <ConfigProvider locale={en_US}>
        <Typography.Text>{value.calendar("gregory").format("YYYY-MM-DD")}</Typography.Text>
      </ConfigProvider>
    </Flex>
  );
};

export default App;
