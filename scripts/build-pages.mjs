import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, renameSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";

// Next discovers every route on disk. Build the public app in isolation so
// server routes, middleware and local uploads stay out of the Pages artifact.
const project = mkdtempSync(".pages-build-");
try {
  for (const file of ["next.config.ts", "tsconfig.json", "postcss.config.mjs", "package.json"]) {
    cpSync(file, join(project, file));
  }
  const excluded = ["src/app/admin", "src/app/api", "src/middleware.ts"].map(path => resolve(path));
  cpSync("src", join(project, "src"), {
    recursive: true,
    filter: path => !excluded.includes(resolve(path)),
  });
  execFileSync(process.execPath, [resolve("node_modules/next/dist/bin/next"), "build", project], {
    stdio: "inherit",
    env: {
      ...process.env,
      NEXT_PUBLIC_STATIC_EXPORT: "true",
      USE_MOCK_DATA: "true",
    },
  });
  rmSync("out", { recursive: true, force: true });
  renameSync(join(project, "out"), "out");
} finally {
  rmSync(project, { recursive: true, force: true });
}
