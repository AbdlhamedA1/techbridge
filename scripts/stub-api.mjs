/**
 * A stand-in for the deployed back end, for checking the front end in http mode
 * without one.
 *
 *   node scripts/stub-api.mjs --port 4400 [--cold 12] [--fixtures <file>]
 *
 * It serves the routes the dashboard calls, with the shapes the contracts
 * declare, taken from the demo fixtures (regenerate with
 * `npx esbuild scripts/dump-demo-fixtures.ts --bundle --platform=node --format=esm
 *  --define:import.meta.env='{}' --outfile=/tmp/dump.mjs && node /tmp/dump.mjs > scripts/stub-fixtures.json`).
 *
 * CORS is the interesting part: the app is served from another origin, so every
 * response carries the caller's origin, allows credentials, and the preflight is
 * answered. `--cold <seconds>` closes the socket for the first few seconds,
 * which is what a sleeping free-tier service looks like from the browser, so the
 * cold-start retry can be seen rather than imagined.
 */
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const index = args.indexOf(`--${name}`);
  return index === -1 ? fallback : args[index + 1];
};

const port = Number(flag("port", 4400));
const coldSeconds = Number(flag("cold", 0));
const fixturesPath = flag(
  "fixtures",
  join(dirname(fileURLToPath(import.meta.url)), "stub-fixtures.json"),
);
const fixtures = JSON.parse(readFileSync(fixturesPath, "utf8"));
const startedAt = Date.now();

/** The session the stub is holding. Logging in replaces it. */
let current = null;

const users = fixtures.__users ?? {};
function userFor(identifier = "") {
  const value = String(identifier).toLowerCase();
  if (value.includes("mentor")) return users.mentor;
  if (value.includes("monitor")) return users.monitor;
  if (value.includes("admin")) return users.admin;
  return users.student;
}

function send(response, status, body, origin) {
  const headers = {
    "Access-Control-Allow-Origin": origin ?? "*",
    "Access-Control-Allow-Credentials": "true",
    "Access-Control-Allow-Methods": "GET,POST,PATCH,PUT,DELETE,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Accept, Accept-Language",
    Vary: "Origin",
  };
  if (body === undefined) {
    response.writeHead(status, headers);
    response.end();
    return;
  }
  const payload = JSON.stringify(body);
  response.writeHead(status, {
    ...headers,
    "Content-Type": "application/json",
    "Content-Length": Buffer.byteLength(payload),
  });
  response.end(payload);
}

function readBody(request) {
  return new Promise((resolve) => {
    let raw = "";
    request.on("data", (chunk) => {
      raw += chunk;
    });
    request.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        resolve({});
      }
    });
  });
}

const server = createServer(async (request, response) => {
  const origin = request.headers.origin;
  const url = new URL(request.url ?? "/", `http://localhost:${port}`);

  if (request.method === "OPTIONS") {
    send(response, 204, undefined, origin);
    return;
  }

  // A sleeping service: the browser gets a dead connection, not an HTTP error.
  if ((Date.now() - startedAt) / 1000 < coldSeconds) {
    request.socket.destroy();
    return;
  }

  const path = url.pathname.replace(/^\/api\/v1/, "");

  if (path === "/auth/login" && request.method === "POST") {
    const body = await readBody(request);
    current = userFor(body.identifier);
    send(response, 200, { user: current }, origin);
    return;
  }
  if (path === "/auth/me") {
    if (!current) {
      send(response, 401, { errorCode: "UNAUTHORIZED", message: "No session" }, origin);
      return;
    }
    send(response, 200, { user: current }, origin);
    return;
  }
  if (path === "/auth/refresh") {
    if (!current) {
      send(response, 401, { errorCode: "UNAUTHORIZED", message: "No session" }, origin);
      return;
    }
    send(response, 200, { user: current }, origin);
    return;
  }
  if (path === "/auth/logout") {
    current = null;
    send(response, 204, undefined, origin);
    return;
  }

  if (!current) {
    send(response, 401, { errorCode: "UNAUTHORIZED", message: "No session" }, origin);
    return;
  }

  const key = path;
  if (request.method === "GET" && key in fixtures && key.startsWith("/")) {
    send(response, 200, fixtures[key], origin);
    return;
  }
  if (request.method === "POST" && key === "/enrollments") {
    const body = await readBody(request);
    send(
      response,
      201,
      {
        id: `APP-${Date.now()}`,
        programId: body.programId,
        status: "pending",
        submittedAt: new Date().toISOString(),
      },
      origin,
    );
    return;
  }
  if (request.method === "GET" && /^\/programs\/[^/]+\/roadmap$/.test(key)) {
    const roadmap = Object.entries(fixtures).find(([k]) => k.endsWith("/roadmap"))?.[1];
    send(response, roadmap ? 200 : 404, roadmap, origin);
    return;
  }
  if (request.method === "GET" && /^\/teams\/[^/]+\/workspace$/.test(key)) {
    send(response, 200, fixtures["/teams/team-aurora/workspace"], origin);
    return;
  }

  send(
    response,
    404,
    { errorCode: "NOT_FOUND", message: `No stub for ${request.method} ${path}` },
    origin,
  );
});

server.listen(port, () => {
  console.log(
    `stub api on http://localhost:${port} (cold ${coldSeconds}s, fixtures ${fixturesPath})`,
  );
});
