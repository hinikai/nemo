import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: "/nemo/",
  plugins: [react()],
  preview: {
    allowedHosts: ["szjc.org.cn"]
  }
});
