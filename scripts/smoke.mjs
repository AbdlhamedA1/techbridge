/**
 * Browser smoke test for the public surfaces.
 *
 *   pnpm build && pnpm --filter @techbridge/landing start &
 *   node scripts/smoke.mjs http://localhost:3000
 *
 * Uses the Chrome already on the machine through playwright-core, so nothing
 * downloads a browser. Exits non-zero if any check fails.
 */
import { chromium } from "playwright-core";

const base = process.argv[2] ?? "http://localhost:3000";
const chromePath = process.env.CHROME_PATH ?? "/usr/bin/google-chrome";

const results = [];
const check = (name, ok, detail = "") => {
  results.push({ name, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
};

const browser = await chromium.launch({ executablePath: chromePath, headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });

const consoleErrors = [];
const badResponses = [];
page.on("console", (message) => {
  if (message.type() === "error") consoleErrors.push(message.text());
});
page.on("pageerror", (error) => consoleErrors.push(String(error)));
page.on("response", (response) => {
  if (response.status() >= 400) badResponses.push(`${response.status()} ${response.url()}`);
});

try {
  // ---------------------------------------------------------------- landing
  await page.goto(`${base}/`, { waitUntil: "networkidle" });
  check("landing renders the hero", (await page.locator("h1").first().innerText()).includes("Student teams"));
  check("landing shows three tracks", (await page.locator(".track-card").count()) === 3);
  check("landing shows six features", (await page.locator(".feature").count()) === 6);
  check("landing has a single h1", (await page.locator("h1").count()) === 1);

  await page.locator(".video-card").first().click();
  const opened = (await page.locator("dialog[open]").count()) === 1;
  check("intro video dialog opens", opened);
  if (opened) {
    await page.getByRole("button", { name: "Close" }).click();
    check("intro video dialog closes", (await page.locator("dialog[open]").count()) === 0);
  }

  // --------------------------------------------------------------- register
  await page.goto(`${base}/register`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Create account" }).click();
  await page.waitForTimeout(200);
  const fieldErrors = await page.locator(".tb-field__error").count();
  check("empty submit surfaces field errors", fieldErrors >= 4, `${fieldErrors} errors`);

  await page.getByRole("tab", { name: "Mentor" }).click();
  check(
    "mentor role asks for a CV",
    (await page.getByText("Choose a file or drop it here").count()) === 1,
  );

  await page.getByRole("tab", { name: "Student" }).click();
  await page.fill("#firstName", "Nour");
  await page.fill("#lastName", "Hassan");
  await page.fill("#email", "nour@example.com");
  await page.fill("#phone", "+201000000000");
  await page.fill("#password", "sprint2026");
  await page.fill("#confirmPassword", "sprint2026");
  await page.locator('input[name="track"][value="frontend"]').check();
  await page.getByRole("button", { name: "Create account" }).click();
  await page.waitForTimeout(300);
  const submitNotice = await page.locator(".notice").first().innerText();
  check(
    "valid student submit reaches the API seam",
    submitNotice.includes("not connected yet"),
    submitNotice.slice(0, 48),
  );

  const unlabelled = await page.evaluate(() => {
    const fields = Array.from(document.querySelectorAll("input:not([type=hidden]):not([type=radio])"));
    return fields.filter((field) => {
      const id = field.getAttribute("id");
      return !id || document.querySelectorAll(`label[for="${id}"]`).length === 0;
    }).length;
  });
  check("every text field has a label", unlabelled === 0, `${unlabelled} unlabelled`);

  // ------------------------------------------------------------------ login
  await page.goto(`${base}/login?notice=verified`, { waitUntil: "networkidle" });
  check("login shows the verification notice", (await page.locator(".notice--success").count()) === 1);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForTimeout(200);
  check("empty login shows errors", (await page.locator(".tb-field__error").count()) === 2);
  await page.fill("#identifier", "nour@example.com");
  await page.fill("#password", "sprint2026");
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForTimeout(300);
  check(
    "login reaches the API seam",
    (await page.locator(".notice--info").count()) === 1,
  );

  // ----------------------------------------------------------- verify email
  check("auth pages have a single h1", (await page.locator("h1").count()) === 1);
  await page.goto(`${base}/verify-email`, { waitUntil: "networkidle" });
  check(
    "verify-email explains the next step",
    (await page.locator(".auth-card__title").innerText()).includes("Check your email"),
  );

  check("no failed requests", badResponses.length === 0, badResponses.slice(0, 3).join(" | "));
  check("no console errors", consoleErrors.length === 0, consoleErrors.slice(0, 2).join(" | "));
} finally {
  await browser.close();
}

const failed = results.filter((result) => !result.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length === 0 ? 0 : 1);
