// Prints /cv and /en/cv to public/. Run `npm run build` first, then `npm run cv`.
import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { promisify } from "node:util";
import { preview } from "astro";

const run = promisify(execFile);
const chrome = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
].find((path) => path && existsSync(path));
if (!chrome) throw new Error("No encontré Chrome. Indica su ruta en CHROME_PATH.");

const server = await preview({ root: ".", server: { host: "127.0.0.1", port: 4391 } });
try {
  await Promise.all(
    [
      ["cv", "cv-marcos-velasquez-es.pdf"],
      ["en/cv", "cv-marcos-velasquez-en.pdf"],
    ].map(async ([page, file]) => {
      const profile = await mkdtemp(join(tmpdir(), "cv-"));
      await run(chrome, [
        "--headless=new",
        "--no-pdf-header-footer",
        "--virtual-time-budget=4000",
        `--user-data-dir=${profile}`,
        `--print-to-pdf=${resolve("public", file)}`,
        `http://${server.host}:${server.port}/${page}`,
      ]);
      await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
      console.log(`public/${file}`);
    }),
  );
} finally {
  await server.stop();
}
