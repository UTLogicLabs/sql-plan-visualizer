import { cloudflare } from "@cloudflare/vite-plugin";
import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import { resolve } from "path";
import { iconsSpritesheet } from "vite-plugin-icons-spritesheet";

export default defineConfig({
  resolve: {
    alias: {
      "~": resolve(__dirname, "app"),
    },
  },
  plugins: [
    cloudflare({ configPath: "./wrangler.dev.toml" }),
    reactRouter(),
    tailwindcss(),
    iconsSpritesheet({
      inputDir: "icons/svg-icons",
      outputDir: "public/icons",
      fileName: "sprite.svg",
      withTypes: true,
    }),
  ],
});
