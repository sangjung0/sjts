/// <reference types="node" />

import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "tsup";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  tsconfig: "tsconfig.json",
  entry: [
    "src/error.ts",
    "src/http.ts",
    "src/logger.ts",
    "src/socketManager.ts",
    "src/util.ts",
  ],
  format: ["esm"],
  dts: true,
  sourcemap: true,
  clean: true,
  target: "es2022",
  esbuildOptions(options) {
    options.alias = {
      ...(options.alias ?? {}),
      "@sj/sjts": path.join(__dirname, "src"),
    };
  },
});
