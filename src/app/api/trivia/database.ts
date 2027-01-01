import "server-only";
import postgres from "postgres";
import { edition } from "../../../content/trivia";

export function hostPassword() {
  const value = process.env.TRIVIA_HOST_PASSWORD;
  if (!value || (value.length < 16 && !/^[0-9]{5}$/.test(value))) {
    throw new Error("Missing MC password or five-digit PIN");
  }
  return value;
}

export function scope() {
  const stage = process.env.VERCEL_ENV || "development";
  return [stage, process.env.TRIVIA_EVENT || "wedding", edition].join(":");
}

let connection: ReturnType<typeof postgres> | undefined;
let ready: Promise<void> | undefined;

// One connection pool per warm instance. Use the Neon pooled URL in all environments.
export async function database() {
  const uri = process.env.TRIVIA_DATABASE_URL || process.env.DATABASE_URL;
  if (!uri || !new URL(uri).hostname.endsWith(".neon.tech")) {
    throw new Error("Missing trivia configuration");
  }
  hostPassword();
  const sql = connection ??= postgres(uri, {
    ssl: "verify-full", prepare: false, max: 8, idle_timeout: 15, connect_timeout: 10,
    connection: { application_name: "wedding-trivia", statement_timeout: 10000 },
  });
  // Serialise first use even if multiple functions cold-start simultaneously.
  ready ??= sql.begin(async tx => {
    await tx`select pg_advisory_xact_lock(724036218)`;
    await tx`create table if not exists wedding_rounds (
      event text primary key,
      round uuid not null default gen_random_uuid(),
      open boolean not null default true,
      slide integer not null default -1,
      revealed boolean not null default false,
      revision integer not null default 0
    )`;
    await tx`create table if not exists wedding_scores (
      round uuid not null,
      submission uuid not null,
      id uuid primary key default gen_random_uuid(),
      nickname text not null,
      normalized text not null,
      points integer not null check (points between 0 and 24),
      fingerprint text not null,
      removed boolean not null default false,
      unique (round, submission),
      unique (round, normalized)
    )`;
    // Separate from public game rows. Shared across cold starts and server instances.
    await tx`create table if not exists wedding_mc_auth (
      event text primary key,
      signing_key text not null default (gen_random_uuid()::text || gen_random_uuid()::text),
      failures integer not null default 0,
      window_start timestamptz not null default now()
    )`;
    await tx`insert into wedding_mc_auth (event) values (${scope()}) on conflict do nothing`;
    await tx`insert into wedding_rounds (event) values (${scope()}) on conflict do nothing`;
  }).then(() => undefined).catch(err => { ready = undefined; throw err; });
  await ready;
  return sql;
}
