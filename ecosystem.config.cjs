const path = require("node:path");

/** @type {import('pm2').StartOptions} */
module.exports = {
  apps: [
    {
      name: "jobdispatch",
      cwd: process.env.APP_DIR ? path.join(process.env.APP_DIR, "current") : __dirname,
      script: "server.js",
      node_args: "--env-file=.env",
      instances: 1,
      exec_mode: "fork",
      autorestart: true,
      max_memory_restart: "512M",
      env: {
        NODE_ENV: "production",
        PORT: "3000",
        HOSTNAME: "127.0.0.1",
      },
    },
  ],
};
