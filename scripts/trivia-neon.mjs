// Isolated integration fixture. Never read or write the wedding database.
import { randomUUID, randomInt } from "node:crypto";
import { spawn } from "node:child_process";
import { setTimeout as wait } from "node:timers/promises";
import { run } from "./trivia-api.test.mjs";

const base = "https://claimable.neon.tech";
async function call(path, options) {
  const res = await fetch(base + path, { ...options, signal: AbortSignal.timeout(60000) });
  if (!res.ok) throw Error("Neon fixture " + path.split("/")[2] + " returned HTTP " + res.status);
  return res.status === 204 ? null : res.json();
}
async function provision() {
  const registration = await call("/v1/agent/identity", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type: "anonymous", source: "wedding-trivia-ci", capabilities: ["postgres"] }),
  });
  const { access_token } = await call("/v1/oauth2/token", {
    method: "POST", body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: registration.identity_assertion, resource: base + "/",
    }),
  });
  const headers = { authorization: "Bearer " + access_token };
  const project = "/v1/projects/" + registration.project.id;
  const { database_url } = await call(project + "/credentials", { headers });
  if (!database_url || !new URL(database_url).hostname.endsWith(".neon.tech")) throw Error("Invalid test database");
  return { uri: database_url, cleanup: async () => {
    const res = await fetch(base + project, { method: "DELETE", headers, signal: AbortSignal.timeout(20000) });
    if (!res.ok) console.warn("Fixture will expire automatically.");
  } };
}

const fixture = await provision();
const event = "load-" + randomUUID();
const password = String(randomInt(100000)).padStart(5, "0");
const ports = [4181, 4182];
const urls = ports.map(p => "http://127.0.0.1:" + p);
const children = [];
try {
  for (const port of ports) {
    const child = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", String(port)], {
      stdio: ["ignore","ignore","ignore"],
      env: { PATH: process.env.PATH, HOME: process.env.HOME, NODE_ENV: "production",
        TRIVIA_EVENT: event, TRIVIA_DATABASE_URL: fixture.uri, TRIVIA_HOST_PASSWORD: password,
        NEXT_TELEMETRY_DISABLED: "1" },
    });
    children.push(child);
  }
  for (const url of urls) {
    for (let i=0; i<60; i++) {
      if (children.some(c => c.exitCode != null)) throw Error("Test server stopped during startup");
      if (await fetch(url + "/trivia").then(r=>r.ok).catch(()=>false)) break;
      await wait(300);
    }
  }
  await run(urls, password, fixture.uri);
} finally {
  for (const child of children) child.kill();
  await fixture.cleanup().catch(()=>console.warn("Fixture will expire automatically."));
}
