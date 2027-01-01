import { readFile, writeFile } from "node:fs/promises";
import { defineConfig, type Options } from "tsup";

const shared: Options = {
  outDir: "lib",
  entry: ["src/index.ts"],
  dts: true,
  sourcemap: true,
  target: "es2020",
  banner: { js: '"use client";' },
};

export default defineConfig([
  { ...shared, format: "esm" },
  {
    ...shared,
    format: "cjs",
    // CommonJS consumers need antd's CommonJS build.
    async onSuccess() {
      const file = "lib/index.cjs";
      const code = await readFile(file, "utf8");
      await writeFile(file, code.replaceAll('"antd/es/', '"antd/lib/'));
    },
  },
]);
