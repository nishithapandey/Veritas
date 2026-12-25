export default {
  server: {
    fs: {
      deny: [
        "**/.private/**",
        "**/.env*",
        "**/.git/**",
        "**/*.{pem,crt}",
        "**/backend/**",
        "**/models/**",
      ],
    },
    proxy: { "/api": "http://127.0.0.1:8010" },
  },
  build: { assetsDir: "assets-static" },
};
