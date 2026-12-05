// Daftar proses untuk pm2 di VPS. Jalankan dari folder server:
//   pm2 start ecosystem.config.cjs
// Struktur yang diharapkan: ~/CegahScam dan ~/ai-service bersebelahan.
const path = require("node:path");

const aiDir = path.resolve(__dirname, "../../ai-service");

module.exports = {
  apps: [
    {
      name: "rotibuaya-api",
      cwd: __dirname,
      script: "dist/server.js",
      env: { NODE_ENV: "production" },
    },
    {
      name: "rotibuaya-ai",
      cwd: aiDir,
      script: path.join(aiDir, "venv/bin/uvicorn"),
      args: "app.main:app --host 127.0.0.1 --port 8020",
      interpreter: "none",
    },
  ],
};
