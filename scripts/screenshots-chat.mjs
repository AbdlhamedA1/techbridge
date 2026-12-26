/**
 * Capture the assistant's four reliability states, plus the Arabic frame.
 *
 *   pnpm build && (cd apps/dashboard && npx vite preview --bypass-lock --port 4176 &)
 *   node scripts/screenshots-chat.mjs http://localhost:4176 /downloads/techbridge-chat
 */
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright-core";

const base = process.argv[2] ?? "http://localhost:4176";
const outDir = process.argv[3] ?? "/downloads/techbridge-chat";
const chromePath = process.env.CHROME_PATH ?? "/usr/bin/google-chrome";

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch({ executablePath: chromePath, headless: true });
const page = await browser.newPage({
  viewport: { width: 1440, height: 1000 },
  deviceScaleFactor: 1,
});

try {
  // 1. First run: nothing asked yet, starter prompts offered.
  await page.goto(`${base}/chat`, { waitUntil: "networkidle" });
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${outDir}/chat-empty.png` });
  console.log("saved chat-empty.png");

  // 2. A reply pending: the typing indicator and the disabled send.
  await page.locator(".chat-suggestion").first().click();
  await page.waitForTimeout(450);
  await page.screenshot({ path: `${outDir}/chat-pending.png` });
  console.log("saved chat-pending.png");

  // 3. A finished conversation with its history rail.
  await page.locator(".chat-msg--assistant .chat-msg__sources").first().waitFor({ timeout: 15000 });
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${outDir}/chat-conversation.png` });
  console.log("saved chat-conversation.png");

  // 4. A reply that failed: the turn is kept, marked, and offered again.
  await page.goto(`${base}/chat?state=reply`, { waitUntil: "networkidle" });
  await page.waitForTimeout(700);
  await page.fill("#chat-input", "Summarise the feedback on my last pull request");
  await page.getByRole("button", { name: "Send" }).click();
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${outDir}/chat-error.png` });
  console.log("saved chat-error.png");

  // 5. The same screen in Arabic: the whole frame mirrors.
  await page.evaluate(() => window.localStorage.setItem("techbridge.locale", "ar"));
  await page.goto(`${base}/chat/CV-3`, { waitUntil: "networkidle" });
  await page.waitForTimeout(1800);
  await page.screenshot({ path: `${outDir}/chat-rtl.png` });
  console.log("saved chat-rtl.png");
  await page.evaluate(() => window.localStorage.setItem("techbridge.locale", "en"));
} finally {
  await browser.close();
}
