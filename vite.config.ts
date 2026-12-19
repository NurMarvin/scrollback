import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

import react from "@vitejs/plugin-react";
import type { HtmlTagDescriptor, Plugin } from "vite";
import { defineConfig } from "vitest/config";

const requireFromEmoji = createRequire(
  createRequire(import.meta.url).resolve("@discord-mana/emoji/package.json"),
);

// The dev server pre-bundles @discord-mana/emoji, which breaks its relative sprite sheet URLs.
function emojiSpriteUrls(): Plugin {
  return {
    name: "emoji-sprite-urls",
    apply: "serve",
    transform(code) {
      if (!code.includes("emoji-sprites/sprites/")) return null;
      return code.replaceAll(
        /"[^"]*?(emoji-sprites\/sprites\/[^"]+)"/g,
        (_match, specifier: string) => {
          const file = requireFromEmoji.resolve(specifier).replaceAll("\\", "/");
          return JSON.stringify(`/@fs/${file}`);
        },
      );
    },
  };
}

// The answer bank and the fonts are only requested once the main script has run. Listing them in
// the page lets the browser fetch them alongside it instead of one round trip later.
function preloadStartupFiles(): Plugin {
  return {
    name: "preload-startup-files",
    apply: "build",
    transformIndexHtml: {
      order: "post",
      handler(_html, { bundle }) {
        return Object.values(bundle ?? {}).flatMap((file): HtmlTagDescriptor[] => {
          const href = `/${file.fileName}`;
          if (
            file.type === "chunk" &&
            /[\\/]shared[\\/]bank[\\/].*\.json$/.test(file.facadeModuleId ?? "")
          ) {
            return [
              {
                tag: "link",
                attrs: { rel: "modulepreload", crossorigin: "", href },
                injectTo: "head",
              },
            ];
          }
          if (
            file.type === "asset" &&
            /gg-(sans-[4-7]00|mono-400)-(?!italic)[^/]+\.woff2$/.test(file.fileName)
          ) {
            const attrs = { rel: "preload", as: "font", type: "font/woff2", crossorigin: "", href };
            return [{ tag: "link", attrs, injectTo: "head" }];
          }
          return [];
        });
      },
    },
  };
}

export default defineConfig({
  plugins: [react(), emojiSpriteUrls(), preloadStartupFiles()],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  // Ship every image as a file: discord-mana puts image URLs in an unquoted CSS url().
  build: { assetsInlineLimit: 0 },
  test: { include: ["src/**/*.test.{ts,tsx}"] },
});
