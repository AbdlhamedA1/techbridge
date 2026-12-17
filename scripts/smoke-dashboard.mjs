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

  // team workspace: board, drawer, rules, backlog, standup, PRs, chat
  await page.goto(`${base}/student/workspace/team-aurora`, { waitUntil: "networkidle" });
  await page.waitForTimeout(900);
  check("team workspace names the team", (await page.locator("h1").innerText()).includes("Team Aurora"));
  check("board renders five status columns", (await page.locator(".team-board__column").count()) === 5);
  check("board renders every task", (await page.locator(".team-card").count()) === 11);

  // task drawer: detail, the Done rule, and a real move
  await page.locator(".team-board__column").first().locator(".team-card").first().click();
  await page.waitForTimeout(300);
  check(
    "card opens the task drawer",
    (await page.locator("dialog[open] .tb-drawer__title").count()) === 1,
  );
  check(
    "Done cannot be chosen by hand",
    await page.getByRole("button", { name: "Done", exact: true }).isDisabled(),
  );
  await page.getByRole("button", { name: "In progress", exact: true }).click();
  await page.waitForTimeout(1400);
  const inProgress = await page
    .locator(".team-board__column")
    .nth(1)
    .locator(".team-card")
    .count();
  check("a task moves between columns", inProgress === 3, `${inProgress} cards in progress`);
  await page.getByRole("button", { name: "Close" }).last().click();
  await page.waitForTimeout(300);

  // a blocked card refuses to move and says why
  await page.getByRole("button", { name: /Conflict detection on overlapping slots/ }).click();
  await page.waitForTimeout(300);
  await page.getByRole("button", { name: "Testing", exact: true }).click();
  await page.waitForTimeout(900);
  check(
    "a blocked card is refused with a reason",
    (await page.getByText(/is blocked/).count()) >= 1,
  );

  // report a blocker from the drawer
  await page.getByRole("button", { name: "Report a blocker" }).click();
  await page.waitForTimeout(200);
  await page.fill("#blocker-description", "Waiting on the staging database to be rebuilt.");
  await page.getByRole("button", { name: "Send blocker report" }).click();
  await page.waitForTimeout(1400);
  check(
    "a blocker report is accepted",
    (await page.getByText(/Blocker reported/).count()) === 1,
  );
  await page.getByRole("button", { name: "Close" }).last().click();
  await page.waitForTimeout(300);

  // add a task from the foot of a column
  await page.locator(".team-board__add").first().click();
  await page.waitForTimeout(200);
  await page.fill("#new-task-title", "Smoke test task from the board");
  await page.getByRole("button", { name: "Add task" }).click();
  await page.waitForTimeout(1400);
  check("a new task lands on the board", (await page.locator(".team-card").count()) === 12);

  // backlog and client brief
  await page.getByRole("tab", { name: "Backlog & client" }).click();
  await page.waitForTimeout(400);
  check("backlog shows the epic tree", (await page.locator(".team-epic").count()) === 3);
  check("the client brief is on screen", (await page.getByText("Nile Clinic Group").count()) >= 1);

  // standup feed and form
  await page.getByRole("tab", { name: "Standup, review & retro" }).click();
  await page.waitForTimeout(400);
  check("standup feed lists the team", (await page.locator(".team-feed__item").count()) === 4);
  await page.fill("#standup-yesterday", "Reviewed the slot picker comments.");
  await page.fill("#standup-today", "Fix the focus ring, then the accessibility pass.");
  await page.getByRole("button", { name: /standup$/ }).click();
  await page.waitForTimeout(1400);
  check(
    "a posted standup replaces today's entry",
    (await page.getByText("Fix the focus ring, then the accessibility pass.").count()) === 1 &&
      (await page.locator(".team-feed__item").count()) === 4,
  );

  // pull requests and the on-demand AI review
  await page.getByRole("tab", { name: "Pull requests" }).click();
  await page.waitForTimeout(400);
  check("pull requests render as review cards", (await page.locator(".team-pr").count()) === 4);
  check(
    "the mentor review thread is shown",
    (await page.getByText(/Mentor review/).count()) >= 1,
  );
  const aiPanelsBefore = await page.locator(".team-ai").count();
  await page.getByRole("button", { name: "Run AI code review" }).first().click();
  await page.waitForTimeout(2000);
  check(
    "AI review runs on demand",
    (await page.locator(".team-ai").count()) === aiPanelsBefore + 1,
  );

  // chat and meetings
  await page.getByRole("tab", { name: "Chat & meetings" }).click();
  await page.waitForTimeout(400);
  check("team chat shows the history", (await page.locator(".team-chat__msg").count()) === 6);
  await page.fill("#chat-message", "Standup posted, starting on the review comments.");
  await page.getByRole("button", { name: "Send" }).click();
  await page.waitForTimeout(1200);
  check("a sent message appears in the thread", (await page.locator(".team-chat__msg").count()) === 7);

  // empty and error states
  await page.goto(`${base}/student/workspace/team-aurora?state=empty`, { waitUntil: "networkidle" });
  await page.waitForTimeout(900);
  check(
    "team workspace empty state explains itself",
    (await page.getByText("Waiting for sprint setup").count()) === 1,
  );
  await page.goto(`${base}/student/workspace/team-aurora?state=error`, { waitUntil: "networkidle" });
  await page.waitForTimeout(900);
  check(
    "team workspace error state is recoverable",
    (await page.getByRole("button", { name: "Try again" }).count()) === 1,
  );

  check("no failed requests", badResponses.length === 0, badResponses.slice(0, 3).join(" | "));
  check("no console errors", consoleErrors.length === 0, consoleErrors.slice(0, 2).join(" | "));
} finally {
  await browser.close();
}

const failed = results.filter((result) => !result.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length === 0 ? 0 : 1);
