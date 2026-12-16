module.exports = {
  cacheDir: ".tmp/vitest",
  test: {
    include: ["tests/**/*.test.{ts,tsx}"],
    environment: "jsdom",
  },
} satisfies import("vitest/config").ViteUserConfig;
