/**
 * Browser smoke test for the student workspace.
 *
 *   pnpm build && (cd apps/dashboard && npx vite preview --bypass-lock --port 4174 &)
 *   node scripts/smoke-dashboard.mjs http://localhost:4174
 */
import { chromium } from "playwright-core";

const base = process.argv[2] ?? "http://localhost:4174";
const chromePath = process.env.CHROME_PATH ?? "/usr/bin/google-chrome";

const results = [];
const check = (name, ok, detail = "") => {
  results.push({ name, ok });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
};

const browser = await chromium.launch({ executablePath: chromePath, headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const badResponses = [];
const consoleErrors = [];
page.on("response", (response) => {
  if (response.status() >= 400) badResponses.push(`${response.status()} ${response.url()}`);
});
page.on("console", (message) => {
  if (message.type() === "error") consoleErrors.push(message.text());
});
page.on("pageerror", (error) => consoleErrors.push(String(error)));

try {
  // root redirects into the workspace
  await page.goto(`${base}/`, { waitUntil: "networkidle" });
  check("root redirects to the dashboard", page.url().endsWith("/student/dashboard"));
  await page.waitForTimeout(600);

  check("dashboard greets the student", (await page.locator("h1").innerText()).includes("Welcome back"));
  check("dashboard shows four stat cards", (await page.locator(".tb-card__value").count()) === 4);
  check("dashboard lists sprint tasks", (await page.locator(".tb-table tbody tr").count()) === 5);
  check("one h1 per screen", (await page.locator("h1").count()) === 1);

  // empty state
  await page.goto(`${base}/student/dashboard?state=empty`, { waitUntil: "networkidle" });
  await page.waitForTimeout(600);
  check(
    "dashboard empty state explains what is missing",
    (await page.getByText("No tasks in this sprint yet").count()) === 1,
  );

  // error state with retry
  await page.goto(`${base}/student/dashboard?state=error`, { waitUntil: "networkidle" });
  await page.waitForTimeout(600);
  check("error state is recoverable", (await page.getByText("We could not load this").count()) === 1);
  check("error state offers retry", (await page.getByRole("button", { name: "Try again" }).count()) === 1);

  // programs: filter, apply, applications tab
  await page.goto(`${base}/student/programs`, { waitUntil: "networkidle" });
  await page.waitForTimeout(700);
  check("programs list renders cards", (await page.locator(".dash-program").count()) === 6);

  await page.getByRole("button", { name: "Backend" }).click();
  await page.waitForTimeout(600);
  check("track filter narrows the list", (await page.locator(".dash-program").count()) === 2);

  await page.getByRole("button", { name: "All tracks" }).click();
  await page.waitForTimeout(600);
  await page.getByRole("button", { name: "Apply", exact: true }).first().click();
  check("apply dialog opens", (await page.locator("dialog[open]").count()) === 1);
  await page.getByRole("button", { name: "Send application" }).click();
  await page.waitForTimeout(1600);
  check(
    "application lands in my applications",
    (await page.getByRole("tab", { name: "My applications" }).getAttribute("aria-selected")) === "true",
  );
  const rows = await page.locator(".tb-table tbody tr").count();
  check("application row is added", rows === 3, `${rows} rows`);

  // settings: validation and save
  await page.goto(`${base}/student/settings`, { waitUntil: "networkidle" });
  await page.waitForTimeout(600);
  await page.fill("#profile-phone", "abc");
  await page.getByRole("button", { name: "Save profile" }).click();
  await page.waitForTimeout(200);
  check("profile rejects a bad phone", (await page.locator(".tb-field__error").count()) >= 1);

  await page.fill("#profile-phone", "+201000000001");
  await page.getByRole("button", { name: "Save profile" }).click();
  await page.waitForTimeout(600);
  check("profile saves", (await page.getByText("Profile saved.").count()) === 1);

  // roadmap
  await page.goto(`${base}/student/programs/P-FE-01/roadmap`, { waitUntil: "networkidle" });
  await page.waitForTimeout(700);
  check("roadmap renders every step", (await page.locator(".dash-step").count()) === 8);
  check("roadmap marks the current step", (await page.locator('[aria-current="step"]').count()) === 1);

  // portfolio tabs
  await page.goto(`${base}/student/portfolio`, { waitUntil: "networkidle" });
  await page.waitForTimeout(700);
  check("portfolio lists shipped work", (await page.locator(".tb-grid--2 .tb-card").count()) === 2);
  await page.getByRole("tab", { name: "Certificates" }).click();
  await page.waitForTimeout(200);
  check("certificates tab shows the verification id", (await page.locator(".tb-table tbody tr").count()) === 1);
  await page.getByRole("tab", { name: "Evaluations" }).click();
  await page.waitForTimeout(200);
  check("evaluations tab shows the criteria", (await page.locator(".dash-scores").count()) === 1);

  // roadmap and portfolio empty states
  await page.goto(`${base}/student/portfolio?state=empty`, { waitUntil: "networkidle" });
  await page.waitForTimeout(700);
  check(
    "portfolio empty state is informative",
    (await page.getByText("Nothing in your portfolio yet").count()) === 1,
  );

  check("no failed requests", badResponses.length === 0, badResponses.slice(0, 3).join(" | "));
  check("no console errors", consoleErrors.length === 0, consoleErrors.slice(0, 2).join(" | "));
} finally {
  await browser.close();
}

const failed = results.filter((result) => !result.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length === 0 ? 0 : 1);
