/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import { configDefaults } from "vitest/config";
import path from "path";

export default defineConfig({
  // We are building for a Node.js environment, not a browser.
  build: {
    // Specify the target environment.
    target: "node24",
    // The output directory for the build.
    outDir: "dist",

    // Tell Vite we are building for SSR, which is a Node.js-like environment.
    // This is more appropriate for a CLI than 'lib' mode and will
    // correctly preserve the script's execution behavior.
    ssr: path.resolve(`${__dirname}/src`, "VMtranslator.ts"),
    // Disable building a client manifest
    manifest: false,
    // Don't build a client bundle
    ssrManifest: false,
    // Keep source maps for easier debugging if needed
    sourcemap: true,
    // You can set this to false to make the built file easier to read
    minify: false,
    rollupOptions: {
      // Do not bundle Node.js built-in modules like 'fs' and 'path'.
      // They will be available in the Node.js runtime.
      external: (id) => id.startsWith("node:"),
      output: {
        // This forces the output filename to be exactly "VMTranslator.js".
        entryFileNames: "VMTranslator.js",
        // We explicitly set the format again here for Rollup's benefit.
        format: "cjs",
      },
    },
  },
  test: {
    exclude: [
      ...configDefaults.exclude,
      "./tests/playwright-e2e"
    ],
    chaiConfig: {
      showDiff: true, // Disables the large diff output
      truncateThreshold: 100, // Truncates long strings at 100 characters
    },
  },
  // Ensure the app runs in a Node.js environment.
  resolve: {
    conditions: ["node"],
  },
});
