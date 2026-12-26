/**
 * Browser smoke test for the assistant page (the shared chat surface).
 *
 *   pnpm build && (cd apps/dashboard && npx vite preview --bypass-lock --port 4176 &)
 *   node scripts/smoke-chat.mjs http://localhost:4176
 */
import { chromium } from "playwright-core";

const base = process.argv[2] ?? "http://localhost:4176";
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
  // ------------------------------------------------------------ load failure
  await page.goto(`${base}/chat?state=error`, { waitUntil: "networkidle" });
  await page.waitForTimeout(700);
  check(
    "a failed load explains itself",
    (await page.getByText("We could not load this").count()) === 1,
  );
  check(
    "the failed load offers a retry",
    (await page.getByRole("button", { name: "Try again" }).count()) === 1,
  );

  // ------------------------------------------------------------ empty state
  await page.goto(`${base}/chat`, { waitUntil: "networkidle" });
  await page.waitForTimeout(700);

  check("the assistant page titles itself", (await page.locator("h1").innerText()) === "Bridge");
  check(
    "the empty state offers starter prompts",
    (await page.locator(".chat-suggestion").count()) === 4,
  );
  check(
    "the history rail lists past conversations",
    (await page.locator(".chat-rail__item").count()) === 3,
  );
  check(
    "sending is disabled while the input is empty",
    await page.getByRole("button", { name: "Send" }).isDisabled(),
  );

  // ------------------------------------------------------- a first exchange
  await page.locator(".chat-suggestion").first().click();
  await page.waitForTimeout(350);
  check(
    "a pending reply shows the typing indicator",
    (await page.locator(".chat-typing").count()) === 1,
  );
  check(
    "the person's turn appears immediately",
    (await page.locator(".chat-msg--user").count()) === 1,
  );
  check(
    "sending is disabled while a reply is pending",
    await page.getByRole("button", { name: "Send" }).isDisabled(),
  );

  await page.locator(".chat-msg--assistant .chat-msg__sources").first().waitFor({ timeout: 12000 });
  check(
    "the reply lands in the thread",
    (await page.locator(".chat-msg--assistant").count()) === 1,
  );
  check("the reply cites its sources", (await page.locator(".chat-msg__sources").count()) >= 1);
  check("the typing indicator clears", (await page.locator(".chat-typing").count()) === 0);
  check(
    "the new conversation joins the history",
    (await page.locator(".chat-rail__item").count()) === 4,
  );
  check("the URL follows the new conversation", /\/chat\/CV-/.test(page.url()), page.url());

  // ------------------------------------------------- continue the same thread
  await page.fill("#chat-input", "And what about the reschedule task?");
  await page.getByRole("button", { name: "Send" }).click();
  await page.waitForTimeout(3400);
  check("a typed message continues the thread", (await page.locator(".chat-msg").count()) === 4);
  check("the input is usable again", !(await page.locator("#chat-input").isDisabled()));

  // A stored conversation survives a reload (the demo's new ones live in memory).
  await page.goto(`${base}/chat/CV-3`, { waitUntil: "networkidle" });
  await page.waitForTimeout(900);
  check("reopening a conversation restores it", (await page.locator(".chat-msg").count()) === 4);
  check(
    "the conversation rail marks the open thread",
    (await page.locator(".chat-rail__item--active").count()) === 1,
  );

  // ------------------------------------------------------ failed reply state
  await page.goto(`${base}/chat?state=reply`, { waitUntil: "networkidle" });
  await page.waitForTimeout(700);
  await page.fill("#chat-input", "Does the assistant answer when the service is down?");
  await page.getByRole("button", { name: "Send" }).click();
  await page.waitForTimeout(1200);
  check("a failed reply says so", (await page.locator(".tb-notice--danger").count()) === 1);
  check(
    "the failed message is kept and marked",
    (await page.locator(".chat-msg--failed").count()) === 1,
  );
  check(
    "the failure offers a retry",
    (await page.getByRole("button", { name: "Try again" }).count()) === 1,
  );

  // ------------------------------------------------------------ load failure
  await page.goto(`${base}/chat?state=error`, { waitUntil: "networkidle" });
  await page.waitForTimeout(700);
  check(
    "a failed load explains itself",
    (await page.getByText("We could not load this").count()) === 1,
  );
  check(
    "the failed load offers a retry",
    (await page.getByRole("button", { name: "Try again" }).count()) === 1,
  );

  // ------------------------------------------------------------ empty state
  await page.goto(`${base}/chat?state=empty`, { waitUntil: "networkidle" });
  await page.waitForTimeout(700);
  check(
    "an empty history explains itself",
    (await page.getByText("No conversations yet").count()) === 1,
  );

  // ------------------------------------------------------------------- RTL
  await page.evaluate(() => window.localStorage.setItem("techbridge.locale", "ar"));
  await page.goto(`${base}/chat`, { waitUntil: "networkidle" });
  await page.waitForTimeout(700);
  check("Arabic switches the page to RTL", (await page.getAttribute("html", "dir")) === "rtl");
  check(
    "the composer is labelled in Arabic",
    (await page.getAttribute("#chat-input", "aria-label")) ===
      "اسأل عن السبرنت أو المراجعات أو البرنامج",
  );
  await page.evaluate(() => window.localStorage.setItem("techbridge.locale", "en"));

  check("no failed requests", badResponses.length === 0, badResponses.slice(0, 3).join(" | "));
  check("no console errors", consoleErrors.length === 0, consoleErrors.slice(0, 2).join(" | "));
} finally {
  await browser.close();
}

const failed = results.filter((result) => !result.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length === 0 ? 0 : 1);
