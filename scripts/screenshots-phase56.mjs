/**
 * Capture a screenshot of every screen added in phases 5 and 6.
 *
 *   pnpm build && (cd apps/dashboard && npx vite preview --port 4175 --bypass-lock &)
 *   node scripts/screenshots-phase56.mjs http://localhost:4175 /downloads/out
 */
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright-core";

const base = process.argv[2] ?? "http://localhost:4175";
const outDir = process.argv[3] ?? "/downloads/techbridge-phase56";
const chromePath = process.env.CHROME_PATH ?? "/usr/bin/google-chrome";

const pages = [
  ["admin-overview", "/admin/overview"],
  ["admin-staff", "/admin/staff"],
  ["admin-programs", "/admin/programs"],
  ["admin-trust", "/admin/trust"],
  ["admin-users", "/admin/users"],
  ["monitor-dashboard", "/monitor/dashboard"],
  ["monitor-listing", "/monitor/listing"],
  ["monitor-sessions", "/monitor/sessions"],
  ["monitor-wallet", "/monitor/wallet"],
  ["login", "/login"],
];

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch({ executablePath: chromePath, headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });

try {
  for (const [name, path] of pages) {
    await page.goto(`${base}${path}`, { waitUntil: "networkidle" });
    await page.waitForTimeout(900);
    if (name === "login") {
      // A signed-in session redirects away from /login; sign out first.
      await page.goto(`${base}/admin/overview`, { waitUntil: "networkidle" });
      await page.waitForTimeout(600);
      await page.getByRole("button", { name: "Sign out" }).click();
      await page.waitForTimeout(900);
    }
    await page.screenshot({ path: `${outDir}/${name}.png` });
    console.log(`saved ${name}.png`);
  }
} finally {
  await browser.close();
}
