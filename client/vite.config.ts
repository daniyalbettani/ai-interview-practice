import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

// Configure Vite with React and Tailwind CSS v4 support
export default defineConfig({
  plugins: [react(), tailwindcss()],
});
