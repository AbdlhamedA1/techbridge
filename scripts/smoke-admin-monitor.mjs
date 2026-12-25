/**
 * Browser smoke test for the admin console and the Personal Monitor workspace
 * (phases 5 and 6), plus the sign-in screen.
 *
 *   pnpm build && (cd apps/dashboard && npx vite preview --bypass-lock --port 4174 &)
 *   node scripts/smoke-admin-monitor.mjs http://localhost:4174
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
  // ---------------------------------------------------------- admin console
  await page.goto(`${base}/admin/overview`, { waitUntil: "networkidle" });
  await page.waitForTimeout(900);
  check("admin overview shows four counters", (await page.locator(".tb-stat__value").count()) === 4);
  check("admin overview lists the payout queue", (await page.locator(".tb-table tbody tr").count()) === 1);
  await page.getByRole("button", { name: "Settle" }).click();
  await page.waitForTimeout(250);
  await page.fill("#payout-ref", "INSTA-99881");
  await page.getByRole("button", { name: "Mark settled" }).click();
  await page.waitForTimeout(1400);
  check("settling a payout is confirmed", (await page.getByText(/marked settled/).count()) === 1);
  check(
    "the settled payout leaves the queue",
    (await page.getByText("Nothing to settle").count()) === 1,
  );

  await page.goto(`${base}/admin/staff`, { waitUntil: "networkidle" });
  await page.waitForTimeout(900);
  check("staff approvals list applications", (await page.locator(".tb-table tbody tr").count()) === 2);
  await page.getByRole("button", { name: "Approve" }).first().click();
  await page.waitForTimeout(1400);
  check("approving a staff member is confirmed", (await page.getByText(/approved\./).count()) >= 1);
  check("the approved application leaves the queue", (await page.locator(".tb-table tbody tr").count()) === 1);

  await page.goto(`${base}/admin/programs`, { waitUntil: "networkidle" });
  await page.waitForTimeout(900);
  check("program review lists submissions", (await page.locator(".tb-table tbody tr").count()) === 2);
  await page.getByRole("button", { name: "Price" }).first().click();
  await page.waitForTimeout(250);
  await page.fill("#program-price", "4800");
  await page.getByRole("button", { name: "Save price" }).click();
  await page.waitForTimeout(1400);
  check("a price change is confirmed", (await page.getByText(/price updated/).count()) === 1);

  await page.goto(`${base}/admin/trust`, { waitUntil: "networkidle" });
  await page.waitForTimeout(900);
  check("trust opens on the open disputes", (await page.locator(".tb-table tbody tr").count()) === 1);
  await page.getByRole("button", { name: "Resolve" }).click();
  await page.waitForTimeout(250);
  await page.fill("#dispute-notes", "Monitor did not join; full refund recorded against the booking.");
  await page.getByRole("button", { name: "Record decision" }).click();
  await page.waitForTimeout(1400);
  check("a dispute decision is confirmed", (await page.getByText(/resolved:/).count()) === 1);

  await page.goto(`${base}/admin/users`, { waitUntil: "networkidle" });
  await page.waitForTimeout(900);
  const directory = page.locator(".tb-table").first();
  check("the user directory lists people", (await directory.locator("tbody tr").count()) === 6);
  await page.selectOption(".dash-select", { label: "Mentor" });
  await page.waitForTimeout(1200);
  check("filtering by role narrows the directory", (await directory.locator("tbody tr").count()) === 1);
  check("the audit trail is on the page", (await page.getByText("Recent admin actions").count()) === 1);

  await page.goto(`${base}/admin/users?state=empty`, { waitUntil: "networkidle" });
  await page.waitForTimeout(900);
  check(
    "an empty directory explains itself",
    (await page.getByText("No account matches these filters").count()) === 1,
  );

  // ------------------------------------------------------ personal monitor
  await page.goto(`${base}/monitor/dashboard`, { waitUntil: "networkidle" });
  await page.waitForTimeout(900);
  check("monitor dashboard titles itself", (await page.locator("h1").innerText()) === "Your practice at a glance");
  check("monitor dashboard shows four counters", (await page.locator(".tb-stat__value").count()) === 4);

  await page.goto(`${base}/monitor/listing`, { waitUntil: "networkidle" });
  await page.waitForTimeout(900);
  check("the listing form is filled from the listing", (await page.inputValue("#listing-title")).includes("Monthly follow-up"));
  await page.fill("#listing-price", "950");
  await page.getByRole("button", { name: "Save changes" }).click();
  await page.waitForTimeout(1400);
  check("saving the listing is confirmed", (await page.getByText(/Listing saved/).count()) === 1);
  check("availability windows render", (await page.locator(".dash-slot").count()) === 3);

  await page.goto(`${base}/monitor/sessions`, { waitUntil: "networkidle" });
  await page.waitForTimeout(900);
  check("upcoming sessions list the bookings", (await page.locator(".tb-table tbody tr").count()) === 2);
  await page.getByRole("button", { name: "Mark delivered" }).first().click();
  await page.waitForTimeout(1400);
  check("a delivered session is confirmed", (await page.getByText(/marked delivered/).count()) === 1);

  await page.goto(`${base}/monitor/wallet`, { waitUntil: "networkidle" });
  await page.waitForTimeout(900);
  check("the wallet shows the balance", (await page.locator(".tb-stat__value").count()) === 3);
  await page.getByRole("button", { name: "Withdraw" }).click();
  await page.waitForTimeout(250);
  await page.fill("#withdraw-amount", "1000");
  await page.getByRole("button", { name: "Request withdrawal" }).click();
  await page.waitForTimeout(1400);
  check("a withdrawal request is confirmed", (await page.getByText(/Withdrawal of/).count()) === 1);

  // ------------------------------------------------------------- sign-in
  // A signed-in visitor never sees /login; sign out from the sidebar first.
  await page.goto(`${base}/monitor/dashboard`, { waitUntil: "networkidle" });
  await page.waitForTimeout(700);
  await page.getByRole("button", { name: "Sign out" }).click();
  await page.waitForTimeout(900);
  check("signing out lands on the sign-in screen", page.url().includes("/login"));
  check("the sign-in screen has a heading", (await page.locator("h1").count()) === 1);
  await page.fill("#login-identifier", "monitor@techbridge.local");
  await page.fill("#login-password", "demo-password");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await page.waitForTimeout(1200);
  check("signing in lands on the monitor workspace", page.url().endsWith("/monitor/dashboard"));


  check("no failed requests", badResponses.length === 0, badResponses.slice(0, 3).join(" | "));
  check("no console errors", consoleErrors.length === 0, consoleErrors.slice(0, 2).join(" | "));
} finally {
  await browser.close();
}

const failed = results.filter((result) => !result.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length === 0 ? 0 : 1);
